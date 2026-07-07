
import React, { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { Rnd } from 'react-rnd';
import { SlideElement } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';

interface CanvasProps {
  elements: SlideElement[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<SlideElement>) => void;
  backgroundColor: string;
}

interface DraggableItemProps {
  el: SlideElement;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onUpdate: (id: string, updates: Partial<SlideElement>) => void;
  scale: number;
}

interface AutoFitTextProps {
  el: SlideElement;
  onUpdate: (id: string, updates: Partial<SlideElement>) => void;
}

// Define maximum font sizes for specific element types to maintain aesthetics
const getMaxFontSize = (id: string): number => {
  if (id.includes('main-title')) return 80;
  if (id.includes('sub-title')) return 50;
  if (id.includes('metric-val')) return 120;
  if (id.includes('metric-label')) return 40;
  if (id.includes('text-box')) return 36;
  if (id.includes('label')) return 24; // Image labels
  return 100;
};

const AutoFitText: React.FC<AutoFitTextProps> = ({ el, onUpdate }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  
  const lastCalculatedSize = useRef<number>(el.style.fontSize || 12);
  const oscillationCount = useRef<number>(0);

  const isCandidate = /^(main-title|sub-title|metric-val-|metric-label-|label-|text-box-)/.test(el.id);
  const shouldAutoFit = isCandidate && el.style.isAutoFit !== false;

  useLayoutEffect(() => {
    if (!shouldAutoFit || !textRef.current || !containerRef.current) return;

    const currentFontSize = el.style.fontSize || 12;
    if (containerRef.current.clientWidth === 0 || containerRef.current.clientHeight === 0) return;

    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;
    const textWidth = textRef.current.scrollWidth;

    const charRatio = textWidth / currentFontSize;
    if (charRatio <= 0) return;

    const idealWidthFontSize = (containerWidth * 0.95) / charRatio;
    const idealHeightFontSize = containerHeight * 0.85;
    const hardMaxFontSize = getMaxFontSize(el.id);

    let finalFontSize = Math.min(idealWidthFontSize, idealHeightFontSize, hardMaxFontSize);
    finalFontSize = Math.max(Math.floor(finalFontSize), 8);

    if (Math.abs(finalFontSize - currentFontSize) >= 1) {
      if (Math.abs(finalFontSize - lastCalculatedSize.current) <= 1) {
         oscillationCount.current += 1;
      } else {
         oscillationCount.current = 0;
      }

      lastCalculatedSize.current = currentFontSize;

      if (oscillationCount.current > 2) {
          const safeSize = Math.min(finalFontSize, currentFontSize);
          if (currentFontSize !== safeSize) {
               onUpdate(el.id, { style: { ...el.style, fontSize: safeSize } });
          }
          return;
      }

      onUpdate(el.id, { style: { ...el.style, fontSize: finalFontSize } });
    } else {
        oscillationCount.current = 0;
    }

  }, [el.content, el.width, el.height, el.style.fontSize, shouldAutoFit, el.id, onUpdate]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center', 
        justifyContent: el.style.textAlign === 'center' ? 'center' : el.style.textAlign === 'right' ? 'flex-end' : 'flex-start',
        overflow: 'hidden',
        whiteSpace: shouldAutoFit ? 'nowrap' : 'pre-wrap', 
        backgroundColor: el.style.backgroundColor,
        borderRadius: el.style.borderRadius,
        borderColor: el.style.borderColor,
        borderWidth: el.style.borderWidth,
        borderStyle: el.style.borderWidth ? 'solid' : undefined,
      }}
    >
      <span 
        ref={textRef}
        style={{
          fontSize: `${el.style.fontSize}px`,
          color: el.style.color,
          fontWeight: el.style.fontWeight,
          lineHeight: 1.2,
          transition: 'none',
          whiteSpace: shouldAutoFit ? 'nowrap' : 'normal',
          wordBreak: shouldAutoFit ? undefined : 'break-word'
        }}
      >
        {el.content}
      </span>
    </div>
  );
};

const DraggableItem: React.FC<DraggableItemProps> = ({ el, isSelected, onSelect, onUpdate, scale }) => {
  const handleDragStop = (e: any, d: { x: number; y: number }) => {
    onUpdate(el.id, { x: d.x, y: d.y });
  };

  const handleResizeStop = (e: any, direction: any, ref: HTMLElement, delta: any, position: { x: number; y: number }) => {
    onUpdate(el.id, {
      width: parseInt(ref.style.width, 10),
      height: parseInt(ref.style.height, 10),
      ...position,
    });
  };

  return (
    <Rnd
      size={{ width: el.width, height: el.height }}
      position={{ x: el.x, y: el.y }}
      onDragStop={handleDragStop}
      onResizeStop={handleResizeStop}
      onMouseDown={(e) => {
        e.stopPropagation(); 
        onSelect(el.id);
      }}
      bounds="parent"
      scale={scale} 
      style={{
        zIndex: el.style.zIndex || 10,
        pointerEvents: 'auto',
      }}
      enableResizing={isSelected ? { 
        top:true, right:true, bottom:true, left:true, 
        topRight:true, bottomRight:true, bottomLeft:true, topLeft:true 
      } : false}
      className={`group ${isSelected ? 'ring-2 ring-blue-500' : 'hover:ring-1 hover:ring-blue-500/50 hover:border-dashed border-transparent'}`}
      resizeHandleStyles={{
         topLeft: { width: 8, height: 8, background: '#3b82f6', borderRadius: '50%', left: -4, top: -4, cursor: 'nwse-resize' },
         topRight: { width: 8, height: 8, background: '#3b82f6', borderRadius: '50%', right: -4, top: -4, cursor: 'nesw-resize' },
         bottomLeft: { width: 8, height: 8, background: '#3b82f6', borderRadius: '50%', left: -4, bottom: -4, cursor: 'nesw-resize' },
         bottomRight: { width: 8, height: 8, background: '#3b82f6', borderRadius: '50%', right: -4, bottom: -4, cursor: 'nwse-resize' },
         top: { height: 4, top: -2, cursor: 'ns-resize' },
         right: { width: 4, right: -2, cursor: 'ew-resize' },
         bottom: { height: 4, bottom: -2, cursor: 'ns-resize' },
         left: { width: 4, left: -2, cursor: 'ew-resize' },
      }}
    >
        {el.type === 'text' && <AutoFitText el={el} onUpdate={onUpdate} />}

        {el.type === 'image' && (
          <img
            src={el.content}
            alt="element"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain', 
              borderRadius: el.style.borderRadius,
              borderWidth: el.style.borderWidth,
              borderColor: el.style.borderColor,
              borderStyle: el.style.borderWidth ? 'solid' : 'none',
              cursor: 'move',
              pointerEvents: 'none', 
              userSelect: 'none',
            }}
            draggable={false} 
          />
        )}

        {el.type === 'shape' && (
          <div
            style={{
              width: '100%',
              height: '100%',
              borderWidth: el.style.borderWidth,
              borderColor: el.style.borderColor,
              borderStyle: 'solid',
              borderRadius: el.style.borderRadius,
              backgroundColor: el.style.backgroundColor,
              cursor: 'move',
              userSelect: 'none',
            }}
          />
        )}
    </Rnd>
  );
};

const Canvas: React.FC<CanvasProps> = ({ elements, selectedId, onSelect, onUpdate, backgroundColor }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        const padding = 64; 
        const availableWidth = clientWidth - padding;
        const availableHeight = clientHeight - padding;
        
        const scaleX = availableWidth / CANVAS_WIDTH;
        const scaleY = availableHeight / CANVAS_HEIGHT;
        
        const newScale = Math.min(scaleX, scaleY); 
        setScale(newScale);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      onSelect(null);
    }
  };

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden flex justify-center items-center p-8 relative w-full h-full bg-slate-50">
      <div
        ref={canvasRef}
        onClick={handleBackgroundClick}
        style={{
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          backgroundColor: backgroundColor,
          position: 'relative',
          overflow: 'hidden', 
          boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          transition: 'transform 0.2s ease-out',
        }}
        className="flex-shrink-0"
      >
        {elements.map((el) => (
          <DraggableItem
            key={el.id}
            el={el}
            isSelected={el.id === selectedId}
            onSelect={onSelect}
            onUpdate={onUpdate}
            scale={scale}
          />
        ))}
      </div>
    </div>
  );
};

export default Canvas;
