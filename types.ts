
export type AppTask = 'face' | 'logo' | 'brand_image' | 'mask' | 'case' | 'poster' | 'ppt' | 'import';

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface DetectionResult {
  box_2d: [number, number, number, number];
  label: string;
}

export interface InteractiveMask {
  id: string;
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface ProcessingState {
  loading: boolean;
  error: string | null;
  resultUrl: string | null;
}

// PPT Generator Types
export type ElementType = 'text' | 'image' | 'shape';

export interface ElementStyle {
  fontSize?: number; // in px
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  fontWeight?: 'normal' | 'bold';
  textAlign?: 'left' | 'center' | 'right';
  zIndex?: number;
  isAutoFit?: boolean; // If true (or undefined), Canvas attempts to auto-size text to fit container
}

export interface SlideElement {
  id: string;
  type: ElementType;
  x: number; // in px
  y: number; // in px
  width: number; // in px
  height: number; // in px
  content: string; // Text content or Image URL (base64)
  style: ElementStyle;
  isLocked?: boolean; // If true, cannot be moved (optional, strictly user wanted all movable)
}

export interface Template {
  id: string;
  name: string;
  width: number;
  height: number;
  elements: SlideElement[];
  backgroundColor: string;
}

export interface Draft {
  id: string;
  name: string;
  timestamp: number;
  templateId: string;
  elements: SlideElement[];
}
