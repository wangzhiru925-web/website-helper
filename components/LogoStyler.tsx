
import React, { useState, useRef } from 'react';
import { fileToBase64, loadImage, createDownloadLink } from '../utils/imageUtils';

const LogoStyler: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setResult(null);

    try {
      const base64 = await fileToBase64(file);
      const img = await loadImage(`data:image/jpeg;base64,${base64}`);

      const canvasWidth = 1200;
      const canvasHeight = 400;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      const logoAspect = img.width / img.height;
      const canvasAspect = canvasWidth / canvasHeight;

      let drawWidth, drawHeight;

      if (logoAspect > canvasAspect) {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / logoAspect;
      } else {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * logoAspect;
      }

      const x = 0;
      const y = (canvasHeight - drawHeight) / 2;

      ctx.drawImage(img, x, y, drawWidth, drawHeight);
      setResult(canvas.toDataURL('image/png'));
    } catch (err) {
      console.error(err);
      alert("Logo 处理失败。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-8 bg-slate-50/50 hover:bg-slate-50 transition-colors">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={processLogo} 
          className="hidden" 
          accept="image/*"
        />
        {loading ? (
          <div className="flex flex-col items-center py-4">
            <div className="relative w-12 h-12 mb-4">
              <div className="absolute inset-0 border-4 border-green-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-green-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-slate-600 font-medium">正在生成 3:1 标准底图...</p>
          </div>
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-6">🎨</div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2 bg-green-600 text-white rounded-xl font-semibold shadow-lg shadow-green-200 hover:bg-green-700 active:scale-95 transition-all"
            >
              上传品牌 Logo
            </button>
            <p className="text-slate-400 text-sm mt-3">建议使用透明背景 PNG</p>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">预览结果 (3:1)</p>
          <div className="w-full aspect-[3/1] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-inner">
            <img src={result} className="w-full h-full object-contain" alt="Logo Result" />
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => createDownloadLink(result, 'brand_logo_3x1.png')}
              className="flex-1 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors shadow-lg shadow-green-200"
            >
              下载 3:1 标准 Logo
            </button>
            <button 
              onClick={() => {
                setResult(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
            >
              重新上传
            </button>
          </div>
          <div className="bg-blue-50 p-4 rounded-xl text-xs text-blue-700 leading-relaxed border border-blue-100">
            <strong>对齐规则：</strong>Logo 已自动适应 3:1 白色画布。长型 Logo 已填满宽度，方/圆型 Logo 已填满高度，并保持比例左对齐。
          </div>
        </div>
      )}
    </div>
  );
};

export default LogoStyler;
