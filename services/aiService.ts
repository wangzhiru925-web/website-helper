
import { GoogleGenAI, Type } from "@google/genai";

// Define the expected structure from AI
export interface AIAnalysisResult {
  mainTitle: string;
  subTitle: string;
  features: string[];
  metrics: { label: string; value: string }[];
  imageLabels: string[];
}

/**
 * Helper: Attempt to fetch URL content using a reader proxy (r.jina.ai) to get full text.
 */
const fetchUrlContent = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(`https://r.jina.ai/${url}`, {
      method: 'GET',
      headers: { 'Accept': 'text/plain' }
    });
    if (!response.ok) return null;
    const text = await response.text();
    return text.length > 100 ? text : null; 
  } catch (e) {
    console.warn("Direct URL fetch failed, falling back to Search Tool", e);
    return null;
  }
};

interface AnalysisInput {
  type: 'text' | 'url' | 'file';
  content: string; // URL, Text, or Base64 Data
  mimeType?: string; // Only for files
}

// FIXED: Initializing GoogleGenAI globally with direct process.env.API_KEY reference as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeContentForPPT = async (input: AnalysisInput): Promise<AIAnalysisResult> => {
  let finalPrompt = "";
  let useSearchTool = false;
  const parts: any[] = [];

  // 1. Prepare Prompt & Context based on Input Type
  if (input.type === 'url') {
    // Strategy: Fetch text or use Search Tool
    const fetchedText = await fetchUrlContent(input.content.trim());
    
    if (fetchedText) {
      finalPrompt = `
        The user provided a URL. The following text is the extracted content (Markdown) from that page. 
        Analyze this text directly to extract the PPT information.
        
        [URL CONTENT START]
        ${fetchedText.slice(0, 40000)}
        [URL CONTENT END]
      `;
    } else {
      useSearchTool = true;
      finalPrompt = `
        The user provided a URL: "${input.content.trim()}".
        I was unable to read the page content directly.
        Please use the 'googleSearch' tool to find the specific content of this page.
      `;
    }
  } else if (input.type === 'file') {
    // Multimodal Input: Add the file data to the prompt
    if (!input.mimeType) throw new Error("MimeType required for file analysis");
    
    parts.push({
      inlineData: {
        mimeType: input.mimeType,
        data: input.content // Base64 string (without data prefix)
      }
    });
    
    finalPrompt = `
      Analyze the provided image or document. 
      Extract the key information relevant for a corporate presentation slide (Title, Metrics, Features).
      If the image contains charts or dashboards, extract the numbers and their labels accurately.
    `;
  } else {
    // Raw Text
    finalPrompt = `
      The text is provided below.
      [INPUT START]
      ${input.content.slice(0, 40000)} 
      [INPUT END]
    `;
  }

  // 2. Add System Instructions (Output Rules)
  finalPrompt += `
    You are an expert presentation designer. Analyze the input and extract the key information to fill a corporate presentation slide.

    Please follow these specific rules for extraction:

    1. **Main Title**: 
       - Identify the core subject (often found before a colon or as the primary topic/header).
       - The output MUST follow the format: "AI + [Subject]" (e.g., "AI + Vaccine Monitoring").
       - If the content is purely about a specific product, use the product name.

    2. **Subtitle**: 
       - Extract a subtitle directly from the text/image.
       - Do NOT rewrite it unless necessary for length. Use the exact text provided if it fits (max 20 chars).

    3. **Metrics (Data Indicators)**:
       - Extract up to 3 key numerical indicators found in the text or charts.
       - 'value': Use the EXACT number/percentage (e.g., "80%", "50%", "1.2M").
       - 'label': Use the EXACT description associated with that number.

    4. **Features**: 
       - Summarize the content into up to 3 key features or benefits.
       - Keep them short and punchy (max 8 Chinese characters each).

    5. **Image Labels**: 
       - Generate up to 2 short labels for images based on the context.
  `;

  parts.push({ text: finalPrompt });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        tools: useSearchTool ? [{ googleSearch: {} }] : undefined,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mainTitle: { type: Type.STRING },
            subTitle: { type: Type.STRING },
            features: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            metrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  value: { type: Type.STRING },
                  label: { type: Type.STRING }
                },
                required: ["value", "label"]
              }
            },
            imageLabels: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["mainTitle", "subTitle", "features", "metrics", "imageLabels"]
        }
      }
    });

    let text = response.text;
    if (!text) throw new Error("Empty response from AI");

    // Clean potential markdown code blocks
    text = text.trim();
    if (text.startsWith("```")) {
      text = text.replace(/^```(json)?/, "").replace(/```$/, "").trim();
    }
    
    return JSON.parse(text) as AIAnalysisResult;

  } catch (error) {
    console.error("AI Analysis Failed:", error);
    throw error;
  }
};
