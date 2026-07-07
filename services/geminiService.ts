
import { GoogleGenAI, Type } from "@google/genai";
import { DetectionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function cleanJsonResponse(text: string): string {
  let cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start !== -1 && end !== -1 && end > start) {
    cleaned = cleaned.substring(start, end + 1);
  }
  return cleaned;
}

export async function detectFaces(base64Image: string): Promise<DetectionResult[]> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: "Identify the bounding box of the main human face, specifically focusing on the full facial area from forehead to chin. Return ONLY a JSON array: [{\"box_2d\": [ymin, xmin, ymax, xmax], \"label\": \"face\"}]. Coordinates 0-1000." }
        ]
      }
    });
    const cleaned = cleanJsonResponse(response.text || '[]');
    return JSON.parse(cleaned);
  } catch (e) {
    return [];
  }
}

export type RewriteMode = 'standard' | 'ai';

export async function rewriteCase(rawText: string, mode: RewriteMode = 'standard'): Promise<string> {
  const standardPrompt = `请将以下案例原文改写为适合飞书官网的客户案例。
改写原则：
1. 结构逻辑：挑战-解决方案-成果。
2. 标题设计：标题直接写为 挑战：XXX、解决方案：XXX 或 成果：XXX。
3. 吸睛主标题：品牌名：核心动作并解决终极问题。
4. 摘要：直接开始写文字，【绝对严禁】以“摘要：”开头。
5. 量化数据：在摘要下方换行后列出 3 个。格式：[数字]：[描述]。
6. 禁止事项：严禁 Markdown 符号。`;

  const aiPrompt = `# 请将以下案例原文改写为适合飞书官网的 AI 客户案例。
改写原则：
1. 结构逻辑：挑战-解决方案-成果。
2. 标题设计：每个部分必须有一个【极简一句话标题】，字数严禁超过 15 字。标题文字严禁使用【】或 [] 符号。
3. 吸睛主标题：AI+场景：品牌名+核心动作，解决的终极问题，不多于 40 个字。
4. 摘要：直接开始写文字，【绝对严禁】以“摘要：”开头。
5. 量化数据：在摘要下方换行后列出 3 个。格式：[数字]：[描述]。
6. 正文内容：三个板块，每个板块不超过 250 字，每句话独自占一行。第一个板块，即挑战板块，需要以故事性场景开头。
7. 禁止事项：严禁使用 Markdown 符号。`;

  const finalPrompt = mode === 'standard' ? standardPrompt : aiPrompt;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `${finalPrompt}\n\n案例原文：\n${rawText}`,
    config: { temperature: 0.7 }
  });

  return response.text || "改写失败。";
}

export interface PosterData {
  mainTitle: string;
  brand: string;
  card1: { heading: string; subHeading: string; actionTitle: string; };
  card2: { heading: string; subHeading: string; actionTitle: string; };
}

export async function extractPosterData(caseContent: string): Promise<PosterData> {
  const response = await ai.models.generateContent({
    model: 'gemini-flash-lite-latest',
    contents: `从提供的客户案例中提取用于配图的数据。

# 提取规则：
1.  **main_title（主标题）**：
    - 格式必须为："品牌名：[核心动词] + [业务场景] + [达成的终极价值]"
    - 总字数控制在25字以内
    - 错误示例：奇瑞捷途零部件智控
    - 正确示例：奇瑞捷途：一张表联动外部伙伴，闭环研发任务


2.  **brand_name（品牌名）**：
    - 提取案例中提及的主要公司或品牌名称


3.  **highlight_cards（亮点卡片）**：
    - 提取案例中最具说服力的2个亮点，分别作为card1和card2
    - 每个卡片包含三个字段：
      - **heading（分类）**：简短的分类名，如：高效协作、数智转型
      - **subHeading（量化亮点）**：必须包含具体的"数值"+"业务指标"，12字以内。错误示例：效率大幅提升；正确示例：研发周期缩短30%、人效提升2.5倍
      - **actionTitle（功能描述）**：具象的功能点描述，不要带双引号，如：实现跨组织权限分级管理
    - 确保内容专业、具象、有业务深度

返回 JSON 格式。内容全文：\n${caseContent}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mainTitle: { type: Type.STRING },
          brand: { type: Type.STRING },
          card1: { 
            type: Type.OBJECT, 
            properties: { 
              heading: { type: Type.STRING }, 
              subHeading: { type: Type.STRING }, 
              actionTitle: { type: Type.STRING } 
            }, 
            required: ["heading", "subHeading", "actionTitle"] 
          },
          card2: { 
            type: Type.OBJECT, 
            properties: { 
              heading: { type: Type.STRING }, 
              subHeading: { type: Type.STRING }, 
              actionTitle: { type: Type.STRING } 
            }, 
            required: ["heading", "subHeading", "actionTitle"] 
          }
        },
        required: ["mainTitle", "brand", "card1", "card2"]
      }
    }
  });
  
  try {
    const jsonStr = response.text || '{}';
    return JSON.parse(jsonStr);
  } catch {
    return { 
      mainTitle: "某领先企业：AI 驱动业务升级，实现全链路降本增效",
      brand: "某领先企业",
      card1: { heading: "高效协作", subHeading: "提效 30%", actionTitle: "实现跨组织实时协作" },
      card2: { heading: "数智转型", subHeading: "决策翻倍", actionTitle: "AI 驱动仪表盘" }
    };
  }
}
