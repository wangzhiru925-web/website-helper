
import React, { useState, useRef, useCallback } from 'react';
import Cropper, { Area, Point } from 'react-easy-crop';
import { detectFaces } from '../services/geminiService';
import { fileToBase64, loadImage, createDownloadLink } from '../utils/imageUtils';

const BrandImageCropper: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isAdjusting, setIsAdjusting] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setIsAdjusting(false);
    
    try {
      const base64 = await fileToBase64(file);
      const dataUrl = `data:image/jpeg;base64,${base64}`;
      setOriginalUrl(dataUrl);
      
      // 尝试识别面部作为视觉重心，如果没有则默认居中
      const detections = await detectFaces(base64);
      
      if (detections.length > 0) {
        const [ymin, xmin, ymax, xmax] = detections[0].box_2d;
        const centerX = (xmin + xmax) / 20; 
        const centerY = (ymin + ymax) / 20; 
        setCrop({ x: (50 - centerX) * 2, y: (50 - centerY) * 2 });
      } else {
        setCrop({ x: 0, y: 0 });
      }
      
      setZoom(1);
      setIsAdjusting(true);
    } catch (err) {
      console.error(err);
      alert("处理失败，请重试。");
    } finally {
      setLoading(false);
    }
  };

  const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const generateFinalImage = async () => {
    if (!originalUrl || !croppedAreaPixels) return;

    try {
      const img = await loadImage(originalUrl);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 8:5 比例导出，例如 1600x1000
      canvas.width = 1600;
      canvas.height = 1000;

      ctx.drawImage(
        img,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        1600,
        1000
      );

      const finalDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      createDownloadLink(finalDataUrl, 'brand_visual_8x5.jpg');
    } catch (e) {
      console.error(e);
      alert("生成图片失败");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-8 bg-slate-50/50 hover:bg-slate-50 transition-colors">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUpload} 
          className="hidden" 
          accept="image/*"
        />
        {loading ? (
          <div className="flex flex-col items-center py-4">
            <div className="relative w-12 h-12 mb-4">
              <div className="absolute inset-0 border-4 border-cyan-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-cyan-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-slate-600 font-medium">AI 正在优化构图重心...</p>
          </div>
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-6">🏙️</div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2 bg-cyan-600 text-white rounded-xl font-semibold shadow-lg shadow-cyan-200 hover:bg-cyan-700 active:scale-95 transition-all"
            >
              上传品牌图
            </button>
            <p className="text-slate-400 text-sm mt-3">支持各种比例，AI 自动定位重心</p>
          </div>
        )}
      </div>

      {isAdjusting && originalUrl && (
        <div className="space-y-6">
          <div className="relative w-full h-80 bg-slate-900 rounded-2xl overflow-hidden shadow-inner border border-slate-200">
            <Cropper
              image={originalUrl}
              crop={crop}
              zoom={zoom}
              aspect={8 / 5}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
          
          <div className="space-y-4 px-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-slate-500">缩放</span>
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                aria-labelledby="Zoom"
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={generateFinalImage}
                className="flex-1 py-3 bg-cyan-600 text-white rounded-xl font-bold shadow-lg shadow-cyan-200 hover:bg-cyan-700 active:scale-95 transition-all"
              >
                生成并下载 8:5 品牌图
              </button>
              <button 
                onClick={() => {
                  setIsAdjusting(false);
                  setOriginalUrl(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
              >
                重新上传
              </button>
            </div>
            
            <p className="text-center text-xs text-slate-400 leading-relaxed">
              💡 技巧：拖动画面调整焦点位置，使用滑块控制视野范围。
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandImageCropper;
