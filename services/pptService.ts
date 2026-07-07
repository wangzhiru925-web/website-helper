
import PptxGenJS from 'pptxgenjs';
import { SlideElement, Template } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';

// Factor to convert PX to Percentage or Inches suitable for PPT
// PPT standard 16:9 is usually 10 inches x 5.625 inches
const PPT_WIDTH_INCHES = 10;
const PPT_HEIGHT_INCHES = 5.625;

const pxToInchX = (px: number) => {
  return (px / CANVAS_WIDTH) * PPT_WIDTH_INCHES;
};

const pxToInchY = (px: number) => {
  return (px / CANVAS_HEIGHT) * PPT_HEIGHT_INCHES;
};

const pxToPt = (px: number) => {
  // Theoretical conversion: 1px = 0.75pt (at 96 DPI).
  // However, web fonts often render "heavier" than PPT fonts. 
  // We bump this slightly to 0.85 to match visual weight and avoid text looking too small.
  return px * 0.85; 
};

export const generatePPT = async (template: Template, elements: SlideElement[]) => {
  const pptx = new PptxGenJS();

  // Create Master Slide / Layout
  pptx.layout = 'LAYOUT_16x9';

  const slide = pptx.addSlide();
  
  // Background
  slide.background = { color: template.backgroundColor.replace('#', '') };

  // Sort elements by zIndex if present to ensure correct layering order in PPT
  const sortedElements = [...elements].sort((a, b) => (a.style.zIndex || 0) - (b.style.zIndex || 0));

  for (const el of sortedElements) {
    const x = pxToInchX(el.x);
    const y = pxToInchY(el.y);
    const w = pxToInchX(el.width);
    const h = pxToInchY(el.height);

    // Common style extraction
    const color = el.style.color ? el.style.color.replace('#', '') : '000000';
    const fill = el.style.backgroundColor && el.style.backgroundColor !== 'transparent' 
        ? { color: el.style.backgroundColor.replace('#', '') } 
        : undefined;
    
    // Border logic
    const line = (el.style.borderWidth && el.style.borderWidth > 0) ? {
        color: el.style.borderColor ? el.style.borderColor.replace('#', '') : '000000',
        width: el.style.borderWidth * 0.75 // Scale border width slightly
    } : undefined;

    if (el.type === 'text') {
      // Determine if this element requires auto-fitting (shrink to single line)
      // This regex logic must match the Canvas.tsx AutoFit logic
      const isAutoFitTarget = /^(main-title|sub-title|metric-val-|metric-label-|label-|text-box-)/.test(el.id);

      slide.addText(el.content, {
        x, y, w, h,
        fontSize: el.style.fontSize ? pxToPt(el.style.fontSize) : 10,
        color: color,
        bold: el.style.fontWeight === 'bold',
        align: el.style.textAlign || 'left',
        fill: fill,
        line: line,
        // Calculate corner radius. PPT expects radius in inches approx, or percentage? 
        // PptxGenJS rectRadius is 0.0 to 1.0 relative to minor axis.
        // A rough approximation: if borderRadius is 8px, and height is 50px, ratio is 0.16.
        rectRadius: el.style.borderRadius ? (el.style.borderRadius / Math.min(el.width, el.height)) : 0,
        
        // CRITICAL FIXES FOR VISUAL PARITY:
        // 1. Center vertically by default to match Flexbox 'align-items: center'
        valign: 'middle', 
        
        // 2. Remove default PPT text box margins (inset). 
        // Web 'div' has 0 padding by default, PPT has ~0.1 inch. This causes wrap issues.
        margin: 0, 
        
        // 3. Auto-fit Logic: 
        // 'fit: shrink' tells PPT to reduce font size if text overflows.
        // 'wrap: false' tells PPT not to wrap text to a new line.
        // Note: We rely on the React app to have already calculated the "correct" fontSize in the state,
        // so strictly speaking 'shrink' shouldn't trigger often if pxToPt is correct, but it acts as safety.
        fit: isAutoFitTarget ? 'shrink' : 'none', 
        wrap: !isAutoFitTarget, 
      });
    } else if (el.type === 'image') {
      // For images, we need the data
      if (el.content && (el.content.startsWith('data:image') || el.content.startsWith('http'))) {
        
        const imgOptions: any = {
          x, y, w, h,
          sizing: { type: 'contain', w, h } // Ensure image fits the frame in PPT without stretching
        };

        if (el.content.startsWith('data:image')) {
            imgOptions.data = el.content;
        } else {
            imgOptions.path = el.content;
        }

        // Apply borders/radius to images if supported (limited support in some PPT versions via JS, but we try)
        // PptxGenJS image styling is limited, often requires a shape behind it or specific args.
        // We focus on the image itself here.
        slide.addImage(imgOptions);
      }
    } else if (el.type === 'shape') {
      // Render as a text box with no text but with borders/fills
       slide.addText('', {
        x, y, w, h,
        line: line,
        fill: fill,
        rectRadius: el.style.borderRadius ? (el.style.borderRadius / Math.min(el.width, el.height)) : 0,
      });
    }
  }

  // Save the file
  await pptx.writeFile({ fileName: `${template.name}_Export.pptx` });
};
