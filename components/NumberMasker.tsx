
import React, { useState, useRef, MouseEvent } from 'react';
import { fileToBase64, loadImage, createDownloadLink } from '../utils/imageUtils';
import { InteractiveMask } from '../types';

const NumberMasker: React.FC = () => {
  const [phase, setPhase] = useState<'idle' | 'editing'>('idle');
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [masks, setMasks] = useState<InteractiveMask[]>([]);
  
  // 绘制新码块的状态
  const [drawing, setDrawing] = useState<{ startX: number; startY: number } | null>(null);
  const [currentDrag, setCurrentDrag] = useState<InteractiveMask | null>(null);
  
  // 移动现有码块的状态
  const [movingMaskId, setMovingMaskId] = useState<string | null>(null);
  const [moveOffset, setMoveOffset] = useState<{ dx: number; dy: number } | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await fileToBase64(file);
      const dataUrl = `data:image/jpeg;base64,${base64}`;
      setOriginalUrl(dataUrl);
      setMasks([]);
      setPhase('editing');
    } catch (err) {
      console.error(err);
      alert("上传失败，请重试。");
    }
  };

  const getContainerCoords = (e: MouseEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    // 使用 getBoundingClientRect 结合 clientX/Y 可以正确处理页面滚动
    // 我们将坐标映射到 0-1000 的虚拟网格中
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1000,
      y: ((e.clientY - rect.top) / rect.height) * 1000
    };
  };

  const handleMouseDown = (e: MouseEvent) => {
    if (e.button !== 0 || phase !== 'editing') return;
    const { x, y } = getContainerCoords(e);

    // 首先检查是否点击在了现有的码块上
    const hitMask = [...masks].reverse().find(m => 
      x >= m.xmin && x <= m.xmax && y >= m.ymin && y <= m.ymax
    );

    if (hitMask) {
      setMovingMaskId(hitMask.id);
      setMoveOffset({ dx: x - hitMask.xmin, dy: y - hitMask.ymin });
    } else {
      setDrawing({ startX: x, startY: y });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    const { x, y } = getContainerCoords(e);

    if (movingMaskId && moveOffset) {
      // 移动逻辑
      setMasks(prev => prev.map(m => {
        if (m.id === movingMaskId) {
          const w = m.xmax - m.xmin;
          const h = m.ymax - m.ymin;
          let newXmin = x - moveOffset.dx;
          let newYmin = y - moveOffset.dy;
          
          // 边界检查
          newXmin = Math.max(0, Math.min(1000 - w, newXmin));
          newYmin = Math.max(0, Math.min(1000 - h, newYmin));
          
          return {
            ...m,
            xmin: newXmin,
            ymin: newYmin,
            xmax: newXmin + w,
            ymax: newYmin + h
          };
        }
        return m;
      }));
    } else if (drawing) {
      // 绘制逻辑
      setCurrentDrag({
        id: 'temp',
        xmin: Math.min(drawing.startX, x),
        ymin: Math.min(drawing.startY, y),
        xmax: Math.max(drawing.startX, x),
        ymax: Math.max(drawing.startY, y),
      });
    }
  };

  const handleMouseUp = () => {
    if (currentDrag && (currentDrag.xmax - currentDrag.xmin > 2 || currentDrag.ymax - currentDrag.ymin > 2)) {
      setMasks(prev => [...prev, { ...currentDrag, id: `manual-${Date.now()}` }]);
    }
    setDrawing(null);
    setCurrentDrag(null);
    setMovingMaskId(null);
    setMoveOffset(null);
  };

  const removeMask = (id: string) => {
    setMasks(prev => prev.filter(m => m.id !== id));
  };

  const handleExport = async () => {
    if (!originalUrl) return;
    try {
      const img = await loadImage(originalUrl);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      masks.forEach(mask => {
        const x = (mask.xmin * img.width) / 1000;
        const y = (mask.ymin * img.height) / 1000;
        const w = ((mask.xmax - mask.xmin) * img.width) / 1000;
        const h = ((mask.ymax - mask.ymin) * img.height) / 1000;

        const radius = Math.min(w, h, 12) * 0.4;
        ctx.fillStyle = '#cbd5e1'; // 浅灰色 (Slate-300)
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, radius);
        else ctx.rect(x, y, w, h);
        ctx.fill();
      });

      const finalUrl = canvas.toDataURL('image/jpeg', 0.9);
      createDownloadLink(finalUrl, 'masked_image.jpg');
    } catch (e) {
      alert("导出失败");
    }
  };

  const handleReset = () => {
    setPhase('idle');
    setOriginalUrl(null);
    setMasks([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {phase === 'idle' && (
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-[2.5rem] p-12 bg-slate-50/50 hover:bg-slate-50 transition-colors">
          <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" />
          <div className="text-center">
            <div className="text-6xl mb-6">🛡️</div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-8 py-3 bg-amber-500 text-white rounded-2xl font-bold shadow-xl shadow-amber-100 hover:bg-amber-600 active:scale-95 transition-all"
            >
              上传图片开始打码
            </button>
            <p className="text-slate-400 text-sm mt-4 font-medium uppercase tracking-widest text-[10px]">
              支持 PNG, JPG, JPEG · 隐私信息安全处理
            </p>
          </div>
        </div>
      )}

      {phase === 'editing' && originalUrl && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex items-center justify-between px-2">
            <div>
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse"></span>
                打码工作台
              </h3>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                支持鼠标框选 · 支持拖拽位移 · 自动比例缩放
              </p>
            </div>
            <button 
              onClick={handleReset}
              className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-red-500 transition-colors bg-slate-100 rounded-xl"
            >
              放弃并退出
            </button>
          </div>

          {/* 固定高度的可滚动容器 - 高度调整为 750px */}
          <div className="relative bg-slate-100 rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-inner flex flex-col items-center">
            <div className="w-full max-h-[750px] overflow-auto no-scrollbar p-6 flex flex-col items-center">
                <div 
                    ref={containerRef}
                    className="relative bg-white shadow-2xl cursor-crosshair select-none group border border-slate-200"
                    style={{ width: '100%', maxWidth: '900px' }}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    <img 
                    src={originalUrl} 
                    className="w-full h-auto block pointer-events-none rounded-sm" 
                    alt="Review" 
                    onDragStart={(e) => e.preventDefault()}
                    />
                    
                    {[...masks, ...(currentDrag ? [currentDrag] : [])].map((mask) => (
                    <div
                        key={mask.id}
                        className={`absolute group transition-shadow ${
                        mask.id === 'temp' 
                            ? 'border-2 border-amber-400 bg-amber-400/30 rounded-md' 
                            : `bg-slate-300/90 shadow-sm border border-white/20 hover:bg-slate-400/95 cursor-move ${movingMaskId === mask.id ? 'ring-2 ring-amber-500 ring-offset-2 shadow-2xl' : ''}`
                        }`}
                        style={{
                        top: `${mask.ymin / 10}%`,
                        left: `${mask.xmin / 10}%`,
                        width: `${(mask.xmax - mask.xmin) / 10}%`,
                        height: `${(mask.ymax - mask.ymin) / 10}%`,
                        borderRadius: '4px',
                        zIndex: movingMaskId === mask.id ? 50 : 10
                        }}
                    >
                        {mask.id !== 'temp' && (
                        <button
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => { e.stopPropagation(); removeMask(mask.id); }}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-[12px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-20 font-bold"
                        >
                            ×
                        </button>
                        )}
                    </div>
                    ))}
                </div>
            </div>
          </div>

          <div className="pt-2 px-2">
            <div className="flex gap-4">
              <button 
                onClick={handleExport}
                className="flex-[2] py-4 bg-amber-600 text-white rounded-2xl font-bold shadow-xl shadow-amber-100 hover:bg-amber-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <span>下载打码图片</span>
              </button>
              <button 
                onClick={() => setMasks([])}
                className="flex-1 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <span>清空所有码块</span>
              </button>
            </div>
            <p className="mt-4 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
              💡 提示：在图片上拖拽即可创建新的打码块 · 点击已创建的块可进行位移微调
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default NumberMasker;
