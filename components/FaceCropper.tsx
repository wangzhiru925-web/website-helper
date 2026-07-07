
import React, { useState, useRef, useCallback } from 'react';
import Cropper, { Area, Point } from 'react-easy-crop';
import { detectFaces } from '../services/geminiService';
import { fileToBase64, loadImage, createDownloadLink } from '../utils/imageUtils';

const FaceCropper: React.FC = () => {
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
      
      const detections = await detectFaces(base64);
      const img = await loadImage(dataUrl);

      if (detections.length > 0) {
        const [ymin, xmin, ymax, xmax] = detections[0].box_2d;
        const faceCenterX = (xmin + xmax) / 20; 
        const faceCenterY = (ymin + ymax) / 20; 

        setCrop({ x: (50 - faceCenterX) * 2, y: (50 - faceCenterY) * 2 });
        const faceWidth = (xmax - xmin) / 10;
        const initialZoom = Math.max(1, Math.min(3, 50 / faceWidth));
        setZoom(initialZoom);
      } else {
        setCrop({ x: 0, y: 0 });
        setZoom(1);
      }
      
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

      canvas.width = 1000;
      canvas.height = 1000;

      ctx.drawImage(
        img,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        1000,
        1000
      );

      const finalDataUrl = canvas.toDataURL('image/jpeg', 0.95);
      createDownloadLink(finalDataUrl, 'adjusted_portrait_1x1.jpg');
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
              <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-slate-600 font-medium">AI 正在识别人脸...</p>
          </div>
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-6">📸</div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all"
            >
              上传照片
            </button>
            <p className="text-slate-400 text-sm mt-3">美照不限尺寸</p>
          </div>
        )}
      </div>

      {isAdjusting && originalUrl && (
        <div className="space-y-6">
          <div className="relative w-full h-96 bg-slate-900 rounded-2xl overflow-hidden shadow-inner border border-slate-200">
            <Cropper
              image={originalUrl}
              crop={crop}
              zoom={zoom}
              aspect={1 / 1}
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
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={generateFinalImage}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all"
              >
                生成并下载 1:1 形象照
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
            
            <p className="text-center text-xs text-slate-400">
              💡 提示：你可以直接拖动上方图片，或通过滑块调整大小。
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FaceCropper;
