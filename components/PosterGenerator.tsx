
import React, { useState, useRef, useEffect, MouseEvent } from 'react';
import { extractPosterData, PosterData } from '../services/geminiService';
import { createDownloadLink, loadImage } from '../utils/imageUtils';
import { Sparkles, Download, RotateCcw, Image as ImageIcon, Layout, Type, MousePointer2, Trash2, Settings2, Move, Maximize2 } from 'lucide-react';
import PptxGenJS from 'pptxgenjs';

interface Layer {
  id: string;
  url: string;
  x: number;
  y: number;
  scale: number;
  zIndex: number;
  width: number;
  height: number;
}

const DEFAULT_LARK_LOGO = 'https://img.hzfeishu.com/static-resource/v1/4f8f4a10-2f2b-4b2a-8b1a-2f2b4b2a8b1a~tplv-static-resource-v1:720:0.png';

const DEFAULT_DATA: PosterData = { 
  mainTitle: "某领先车企：一张表链动外部伙伴，闭环研发任务",
  brand: "某领先车企",
  card1: { heading: "高效协作", subHeading: "研发周期缩短30%", actionTitle: "实现跨组织实时协作与权限控制" },
  card2: { heading: "数智转型", subHeading: "决策速度翻倍", actionTitle: "AI 驱动可视化仪表盘与分析报告" }
};

const PosterGenerator: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [data, setData] = useState<PosterData>(DEFAULT_DATA);
  const [brandLogo, setBrandLogo] = useState<string | null>(null);
  const [platformLogo, setPlatformLogo] = useState<string | null>(null); 
  
  const [layers1, setLayers1] = useState<Layer[]>([]);
  const [layers2, setLayers2] = useState<Layer[]>([]);
  
  const [layout, setLayout] = useState({
    mainTitle: { x: 120, y: 95 },
    brandLogo: { x: 1530, y: 95, scale: 1 },
    platformLogo: { x: 1680, y: 95, scale: 1 },
    card1: { x: 80, y: 180 }, 
    card2: { x: 980, y: 180 }, 
    fontSizes: {
      mainTitle: 48,
      card1Heading: 26,
      card1SubHeading: 54,
      card1ActionTitle: 32,
      card2Heading: 26,
      card2SubHeading: 54,
      card2ActionTitle: 32
    }
  });

  const [activeElement, setActiveElement] = useState<{ 
    type: 'title' | 'brand' | 'platform' | 'card1' | 'card2' | 'layer1' | 'layer2'; 
    id?: string 
  } | null>(null);
  
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleAIGenerate = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    try {
      const extracted = await extractPosterData(inputText);
      setData(extracted);
      setInputText('');
    } catch (err) {
      alert("AI 提取失败");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 1 | 2 | 'brand' | 'platform') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      if (type === 'brand') setBrandLogo(base64);
      else if (type === 'platform') setPlatformLogo(base64);
      else {
        const img = await loadImage(base64);
        const newLayer: Layer = {
          id: `layer-${Date.now()}`,
          url: base64,
          x: 50,
          y: 120,
          scale: 0.5,
          zIndex: (type === 1 ? layers1 : layers2).length,
          width: img.width,
          height: img.height
        };
        if (type === 1) setLayers1(prev => [...prev, newLayer]);
        else setLayers2(prev => [...prev, newLayer]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const renderCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.fillStyle = '#f0f4ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#3370ff';
    ctx.fillRect(layout.mainTitle.x - 40, layout.mainTitle.y - (layout.fontSizes.mainTitle * 0.7), 12, layout.fontSizes.mainTitle * 1.4);
    
    ctx.font = `bold ${layout.fontSizes.mainTitle}px sans-serif`;
    ctx.fillStyle = '#1f2329'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(data.mainTitle, layout.mainTitle.x, layout.mainTitle.y);

    const LOGO_BASE_H = 80;
    
    try {
      const pImg = await loadImage(platformLogo || DEFAULT_LARK_LOGO);
      const h = LOGO_BASE_H * layout.platformLogo.scale, w = (pImg.width / pImg.height) * h;
      ctx.drawImage(pImg, layout.platformLogo.x, layout.platformLogo.y - h/2, w, h);
    } catch (e) {}

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(layout.platformLogo.x - 40, layout.platformLogo.y - 30);
    ctx.lineTo(layout.platformLogo.x - 40, layout.platformLogo.y + 30);
    ctx.stroke();

    if (brandLogo) {
      try {
        const bImg = await loadImage(brandLogo);
        const h = LOGO_BASE_H * layout.brandLogo.scale, w = (bImg.width / bImg.height) * h;
        ctx.drawImage(bImg, layout.brandLogo.x - w, layout.brandLogo.y - h/2, w, h);
      } catch (e) {}
    }

    const drawCard = async (x: number, y: number, w: number, cardData: any, layers: Layer[], cardLayout: any) => {
      ctx.fillStyle = '#dae5ff'; ctx.beginPath(); ctx.roundRect(x, y, w, 150, 20); ctx.fill();
      ctx.textAlign = 'center'; ctx.fillStyle = '#475569'; ctx.font = `500 ${cardLayout.headingSize}px sans-serif`;
      ctx.fillText(cardData.heading, x + w/2, y + 42);
      ctx.fillStyle = '#3370ff'; ctx.font = `bold ${cardLayout.subHeadingSize}px sans-serif`;
      ctx.fillText(cardData.subHeading, x + w/2, y + 100);
      
      const cardY = y + 180, cardH = 680;
      ctx.beginPath(); ctx.roundRect(x, cardY, w, cardH, 32); 
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.stroke();
      
      ctx.fillStyle = '#3370ff'; ctx.beginPath(); ctx.roundRect(x, cardY, w, 80, [32, 32, 0, 0]); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = `bold ${cardLayout.actionTitleSize}px sans-serif`;
      ctx.fillText(cardData.actionTitle, x + w/2, cardY + 40);
      
      const viewX = x + 24, viewY = cardY + 104;
      ctx.save(); ctx.beginPath(); ctx.rect(viewX, viewY, w - 48, cardH - 120); ctx.clip();
      for (const layer of [...layers].sort((a,b) => a.zIndex - b.zIndex)) {
        try {
          const img = await loadImage(layer.url);
          ctx.drawImage(img, viewX + layer.x, viewY + layer.y, layer.width * layer.scale, layer.height * layer.scale);
        } catch (e) {}
      }
      ctx.restore();
    };

    await drawCard(layout.card1.x, layout.card1.y, 860, data.card1, layers1, { 
      headingSize: layout.fontSizes.card1Heading, 
      subHeadingSize: layout.fontSizes.card1SubHeading, 
      actionTitleSize: layout.fontSizes.card1ActionTitle 
    });
    
    await drawCard(layout.card2.x, layout.card2.y, 860, data.card2, layers2, { 
      headingSize: layout.fontSizes.card2Heading, 
      subHeadingSize: layout.fontSizes.card2SubHeading, 
      actionTitleSize: layout.fontSizes.card2ActionTitle 
    });
  };

  const handleCanvasMouseDown = (e: MouseEvent) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    
    if (x > layout.card2.x) {
        const viewX = layout.card2.x + 24, viewY = layout.card2.y + 180 + 104;
        const hitLayer = [...layers2].reverse().find(l => {
            const lx = viewX + l.x, ly = viewY + l.y;
            return x >= lx && x <= lx + l.width * l.scale && y >= ly && y <= ly + l.height * l.scale;
        });
        if (hitLayer) {
            setActiveElement({ type: 'layer2', id: hitLayer.id });
            setLastMousePos({ x: e.clientX, y: e.clientY });
            return;
        }
    } else {
        const viewX = layout.card1.x + 24, viewY = layout.card1.y + 180 + 104;
        const hitLayer = [...layers1].reverse().find(l => {
            const lx = viewX + l.x, ly = viewY + l.y;
            return x >= lx && x <= lx + l.width * l.scale && y >= ly && y <= ly + l.height * l.scale;
        });
        if (hitLayer) {
            setActiveElement({ type: 'layer1', id: hitLayer.id });
            setLastMousePos({ x: e.clientX, y: e.clientY });
            return;
        }
    }

    if (x >= layout.platformLogo.x && x <= layout.platformLogo.x + 200 && y >= 50 && y <= 150) {
        setActiveElement({ type: 'platform' });
    } else if (x >= layout.brandLogo.x - 200 && x <= layout.brandLogo.x && y >= 50 && y <= 150) {
        setActiveElement({ type: 'brand' });
    } else if (y < 180) {
        setActiveElement({ type: 'title' });
    } else {
        if (x > layout.card2.x) setActiveElement({ type: 'card2' });
        else setActiveElement({ type: 'card1' });
    }
    
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleCanvasMouseMove = (e: MouseEvent) => {
    if (!activeElement) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const sc = 1920 / rect.width;
    const dx = (e.clientX - lastMousePos.x) * sc, dy = (e.clientY - lastMousePos.y) * sc;
    
    if (activeElement.type === 'layer1') {
        setLayers1(prev => prev.map(l => l.id === activeElement.id ? { ...l, x: l.x + dx, y: l.y + dy } : l));
    } else if (activeElement.type === 'layer2') {
        setLayers2(prev => prev.map(l => l.id === activeElement.id ? { ...l, x: l.x + dx, y: l.y + dy } : l));
    } else if (activeElement.type === 'title') {
        setLayout(l => ({ ...l, mainTitle: { ...l.mainTitle, x: l.mainTitle.x + dx, y: l.mainTitle.y + dy } }));
    } else if (activeElement.type === 'brand') {
        setLayout(l => ({ ...l, brandLogo: { ...l.brandLogo, x: l.brandLogo.x + dx, y: l.brandLogo.y + dy } }));
    } else if (activeElement.type === 'platform') {
        setLayout(l => ({ ...l, platformLogo: { ...l.platformLogo, x: l.platformLogo.x + dx, y: l.platformLogo.y + dy } }));
    } else if (activeElement.type === 'card1') {
        setLayout(l => ({ ...l, card1: { ...l.card1, x: l.card1.x + dx, y: l.card1.y + dy } }));
    } else if (activeElement.type === 'card2') {
        setLayout(l => ({ ...l, card2: { ...l.card2, x: l.card2.x + dx, y: l.card2.y + dy } }));
    }
    
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleExportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    createDownloadLink(dataUrl, '官网配图.png');
  };

  const handleExportPPT = async () => {
    setExporting(true);
    try {
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';
      const slide = pptx.addSlide();
      slide.background = { color: 'f0f4ff' };

      const toInX = (x: number) => (x / 1920) * 10;
      const toInY = (y: number) => (y / 1080) * 5.625;
      const PX_TO_PT = 0.38;

      const getPptTextY = (canvasY: number, fontSize: number) => {
          const boxHeightPx = fontSize * 1.5;
          return toInY(canvasY - (boxHeightPx / 2));
      };
      
      const getPptTextH = (fontSize: number) => toInY(fontSize * 1.5);
      
      const formatImg = (url: string) => url.startsWith('data:') ? { data: url } : { path: url };

      slide.addShape('rect', {
        x: toInX(layout.mainTitle.x - 40),
        y: toInY(layout.mainTitle.y - (layout.fontSizes.mainTitle * 0.7)),
        w: toInX(12),
        h: toInY(layout.fontSizes.mainTitle * 1.4),
        fill: { color: '3370ff' }
      });

      slide.addText(data.mainTitle, {
        x: toInX(layout.mainTitle.x),
        y: getPptTextY(layout.mainTitle.y, layout.fontSizes.mainTitle),
        w: 9,
        h: getPptTextH(layout.fontSizes.mainTitle),
        fontSize: layout.fontSizes.mainTitle * PX_TO_PT,
        bold: true,
        color: '1f2329',
        valign: 'middle',
        margin: 0,
        fit: 'shrink',
        wrap: false
      });

      if (platformLogo || DEFAULT_LARK_LOGO) {
        slide.addImage({
          ...formatImg(platformLogo || DEFAULT_LARK_LOGO),
          x: toInX(layout.platformLogo.x),
          y: toInY(layout.platformLogo.y - 40),
          h: 0.4 * layout.platformLogo.scale
        });
      }
      
      slide.addShape('line', {
          x: toInX(layout.platformLogo.x - 40),
          y: toInY(layout.platformLogo.y - 30),
          w: 0,
          h: toInY(60),
          line: { color: 'cbd5e1', width: 2 }
      });

      if (brandLogo) {
        slide.addImage({
          ...formatImg(brandLogo),
          x: toInX(layout.brandLogo.x - 250),
          y: toInY(layout.brandLogo.y - 40),
          h: 0.4 * layout.brandLogo.scale
        });
      }

      const addPPTCard = (x: number, y: number, cardData: any, layers: Layer[], fontSizes: any) => {
        const w = 860;
        slide.addShape('roundRect', {
          x: toInX(x), y: toInY(y), w: toInX(w), h: toInY(150),
          fill: { color: 'dae5ff' }, rectRadius: 0.2
        });
        
        slide.addText(cardData.heading, {
          x: toInX(x), 
          y: getPptTextY(y + 42, fontSizes.heading), 
          w: toInX(w), 
          h: getPptTextH(fontSizes.heading),
          fontSize: fontSizes.heading * PX_TO_PT, color: '475569', align: 'center', valign: 'middle', fit: 'shrink', margin: 0
        });
        
        slide.addText(cardData.subHeading, {
          x: toInX(x), 
          y: getPptTextY(y + 100, fontSizes.subHeading), 
          w: toInX(w), 
          h: getPptTextH(fontSizes.subHeading),
          fontSize: fontSizes.subHeading * PX_TO_PT, color: '3370ff', align: 'center', bold: true, valign: 'middle', fit: 'shrink', margin: 0
        });

        const cardY = y + 180, cardH = 680;
        slide.addShape('roundRect', {
          x: toInX(x), y: toInY(cardY), w: toInX(w), h: toInY(cardH),
          line: { color: 'e2e8f0', width: 1.5 }, rectRadius: 0.1
        });
        slide.addShape('roundRect', {
          x: toInX(x), y: toInY(cardY), w: toInX(w), h: toInY(80),
          fill: { color: '3370ff' }, rectRadius: 0.05
        });
        
        slide.addText(cardData.actionTitle, {
          x: toInX(x), 
          y: getPptTextY(cardY + 40, fontSizes.actionTitle), 
          w: toInX(w), 
          h: getPptTextH(fontSizes.actionTitle),
          fontSize: fontSizes.actionTitle * PX_TO_PT, color: 'ffffff', align: 'center', bold: true, valign: 'middle', fit: 'shrink', margin: 0
        });

        layers.forEach(layer => {
          slide.addImage({
            ...formatImg(layer.url),
            x: toInX(x + 24 + layer.x),
            y: toInY(cardY + 104 + layer.y),
            w: toInX(layer.width * layer.scale),
            h: toInY(layer.height * layer.scale)
          });
        });
      };

      addPPTCard(layout.card1.x, layout.card1.y, data.card1, layers1, { 
        heading: layout.fontSizes.card1Heading, subHeading: layout.fontSizes.card1SubHeading, actionTitle: layout.fontSizes.card1ActionTitle 
      });
      addPPTCard(layout.card2.x, layout.card2.y, data.card2, layers2, { 
        heading: layout.fontSizes.card2Heading, subHeading: layout.fontSizes.card2SubHeading, actionTitle: layout.fontSizes.card2ActionTitle 
      });

      await pptx.writeFile({ fileName: `飞书官网案例配图_${data.brand || '导出版'}.pptx` });
    } catch (e) {
      console.error("PPT Generation Error:", e);
      alert("生成 PPT 失败，请检查浏览器是否阻止了下载或刷新重试。");
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => { renderCanvas(); }, [data, brandLogo, platformLogo, layers1, layers2, layout]);

  const updateFontSize = (key: keyof typeof layout.fontSizes, val: string) => {
    const size = Math.max(8, parseInt(val) || 12);
    setLayout(l => ({ ...l, fontSizes: { ...l.fontSizes, [key]: size } }));
  };

  const removeLayer = (id: string, cardIdx: 1 | 2) => {
    if (cardIdx === 1) setLayers1(prev => prev.filter(l => l.id !== id));
    else setLayers2(prev => prev.filter(l => l.id !== id));
  };

  const updateLayerScale = (id: string, cardIdx: 1 | 2, scale: string) => {
      const s = parseFloat(scale);
      if (cardIdx === 1) setLayers1(prev => prev.map(l => l.id === id ? { ...l, scale: s } : l));
      else setLayers2(prev => prev.map(l => l.id === id ? { ...l, scale: s } : l));
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 max-h-[850px]">
      <aside className="lg:w-[340px] flex flex-col gap-4 overflow-y-auto pr-2 no-scrollbar flex-shrink-0 border-r border-slate-100">
        <section className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
          <h4 className="text-[11px] font-black text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Sparkles size={12} /> AI 智能辅助文案
          </h4>
          <textarea 
            value={inputText} 
            onChange={e => setInputText(e.target.value)} 
            placeholder="粘贴案例改写后的结果或原文..." 
            className="w-full min-h-[80px] p-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none text-[12px] mb-3 leading-relaxed" 
          />
          <button 
            onClick={handleAIGenerate} 
            disabled={!inputText.trim() || loading} 
            className="w-full py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 text-xs"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles size={14} />}
            {loading ? "提取内容中..." : "一键填入配图文案"}
          </button>
        </section>

        <section className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">全局与 Logo 配置</h4>
          <div className="flex gap-2">
            <input 
                type="text" 
                value={data.mainTitle} 
                onChange={e => setData(d => ({...d, mainTitle: e.target.value}))} 
                className="flex-1 p-2 bg-slate-50 border-none rounded-lg text-[11px] font-bold" 
                placeholder="主标题文案"
            />
            <div className="flex items-center bg-slate-100 rounded-lg px-2" title="主标题字号">
                <Type size={12} className="text-slate-400 mr-1" />
                <input type="number" value={layout.fontSizes.mainTitle} onChange={e => updateFontSize('mainTitle', e.target.value)} className="w-10 bg-transparent text-[10px] text-center outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="py-2.5 bg-slate-100 text-slate-600 rounded-xl text-center text-[10px] font-black cursor-pointer hover:bg-slate-200 transition-colors">
              客户 LOGO <input type="file" className="hidden" onChange={e => handleImageUpload(e, 'brand')}/>
            </label>
            <label className="py-2.5 bg-blue-50 text-blue-600 rounded-xl text-center text-[10px] font-black cursor-pointer hover:bg-blue-100 transition-colors">
              飞书 LOGO <input type="file" className="hidden" onChange={e => handleImageUpload(e, 'platform')}/>
            </label>
          </div>
        </section>

        <section className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">左侧卡片内容</h4>
          <div className="flex gap-2">
            <input type="text" value={data.card1.heading} onChange={e => setData(d => ({...d, card1: {...d.card1, heading: e.target.value}}))} placeholder="标题" className="flex-1 p-2 bg-slate-50 border-none rounded-lg text-[11px]" />
            <input type="number" value={layout.fontSizes.card1Heading} onChange={e => updateFontSize('card1Heading', e.target.value)} className="w-10 bg-slate-100 rounded-lg text-[10px] text-center outline-none" />
          </div>
          <div className="flex gap-2">
            <input type="text" value={data.card1.subHeading} onChange={e => setData(d => ({...d, card1: {...d.card1, subHeading: e.target.value}}))} placeholder="量化指标" className="flex-1 p-2 bg-blue-50 text-blue-700 font-bold border-none rounded-lg text-[11px]" />
            <input type="number" value={layout.fontSizes.card1SubHeading} onChange={e => updateFontSize('card1SubHeading', e.target.value)} className="w-10 bg-slate-100 rounded-lg text-[10px] text-center outline-none" />
          </div>
          <div className="flex gap-2">
            <input type="text" value={data.card1.actionTitle} onChange={e => setData(d => ({...d, card1: {...d.card1, actionTitle: e.target.value}}))} placeholder="底部功能描述" className="flex-1 p-2 bg-slate-50 border-none rounded-lg text-[11px]" />
            <input type="number" value={layout.fontSizes.card1ActionTitle} onChange={e => updateFontSize('card1ActionTitle', e.target.value)} className="w-10 bg-slate-100 rounded-lg text-[10px] text-center outline-none" />
          </div>
          <div className="space-y-2 mt-2">
            {layers1.map((l, i) => (
                <div key={l.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-slate-500">左侧示意图 {i+1} 缩放</span>
                        <button onClick={() => removeLayer(l.id, 1)} className="text-red-400 hover:text-red-600"><Trash2 size={12}/></button>
                    </div>
                    <input type="range" min="0.1" max="2" step="0.05" value={l.scale} onChange={e => updateLayerScale(l.id, 1, e.target.value)} className="w-full accent-blue-600 h-1.5" />
                </div>
            ))}
            <label className="w-full py-3 bg-blue-600 text-white rounded-xl text-center text-[11px] font-black cursor-pointer block hover:bg-blue-700 transition-all shadow-md">
              + 上传左侧示意图 <input type="file" className="hidden" onChange={e => handleImageUpload(e, 1)} />
            </label>
          </div>
        </section>

        <section className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4 mb-6">
          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">右侧卡片内容</h4>
          <div className="flex gap-2">
            <input type="text" value={data.card2.heading} onChange={e => setData(d => ({...d, card2: {...d.card2, heading: e.target.value}}))} placeholder="标题" className="flex-1 p-2 bg-slate-50 border-none rounded-lg text-[11px]" />
            <input type="number" value={layout.fontSizes.card2Heading} onChange={e => updateFontSize('card2Heading', e.target.value)} className="w-10 bg-slate-100 rounded-lg text-[10px] text-center outline-none" />
          </div>
          <div className="flex gap-2">
            <input type="text" value={data.card2.subHeading} onChange={e => setData(d => ({...d, card2: {...d.card2, subHeading: e.target.value}}))} placeholder="量化指标" className="flex-1 p-2 bg-blue-50 text-blue-700 font-bold border-none rounded-lg text-[11px]" />
            <input type="number" value={layout.fontSizes.card2SubHeading} onChange={e => updateFontSize('card2SubHeading', e.target.value)} className="w-10 bg-slate-100 rounded-lg text-[10px] text-center outline-none" />
          </div>
          <div className="flex gap-2">
            <input type="text" value={data.card2.actionTitle} onChange={e => setData(d => ({...d, card2: {...d.card2, actionTitle: e.target.value}}))} placeholder="底部功能描述" className="flex-1 p-2 bg-slate-50 border-none rounded-lg text-[11px]" />
            <input type="number" value={layout.fontSizes.card2ActionTitle} onChange={e => updateFontSize('card2ActionTitle', e.target.value)} className="w-10 bg-slate-100 rounded-lg text-[10px] text-center outline-none" />
          </div>
          <div className="space-y-2 mt-2">
            {layers2.map((l, i) => (
                <div key={l.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-slate-500">右侧示意图 {i+1} 缩放</span>
                        <button onClick={() => removeLayer(l.id, 2)} className="text-red-400 hover:text-red-600"><Trash2 size={12}/></button>
                    </div>
                    <input type="range" min="0.1" max="2" step="0.05" value={l.scale} onChange={e => updateLayerScale(l.id, 2, e.target.value)} className="w-full accent-slate-800 h-1.5" />
                </div>
            ))}
            <label className="w-full py-3 bg-slate-800 text-white rounded-xl text-center text-[11px] font-black cursor-pointer block hover:bg-black transition-all shadow-md">
              + 上传右侧示意图 <input type="file" className="hidden" onChange={e => handleImageUpload(e, 2)} />
            </label>
          </div>
        </section>
      </aside>

      <main className="flex-1 flex flex-col gap-5 overflow-hidden py-2">
        <div className="flex-1 bg-slate-200/40 rounded-[2.5rem] border border-slate-200/50 shadow-inner p-6 flex flex-col items-center justify-center relative overflow-hidden group">
          <canvas 
            ref={canvasRef} 
            width={1920} 
            height={1080} 
            className="max-w-full max-h-full cursor-move block shadow-2xl rounded-sm transition-transform duration-500 bg-white" 
            onMouseDown={handleCanvasMouseDown} 
            onMouseMove={handleCanvasMouseMove} 
            onMouseUp={() => setActiveElement(null)} 
            onMouseLeave={() => setActiveElement(null)} 
          />
          <div className="absolute bottom-10 right-10 flex flex-col gap-3">
             <div className="text-[11px] font-bold text-slate-500 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                <Move size={12} className="text-blue-500"/> 画布所有文字、Logo及卡片均可自由拖拽
             </div>
             <div className="text-[11px] font-bold text-blue-600 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full border border-blue-100 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                <Maximize2 size={12} className="text-blue-600"/> 示意图支持在卡片遮罩区域内无限位移
             </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={handleExportPNG} className="flex-1 py-4 bg-white border border-blue-600 text-blue-600 rounded-2xl font-bold hover:bg-blue-50 transition-all text-sm flex items-center justify-center gap-2 shadow-sm">
            <ImageIcon size={16} /> 保存预览图 (PNG)
          </button>
          <button onClick={handleExportPPT} disabled={exporting} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all text-sm flex items-center justify-center gap-2">
            {exporting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download size={16} />}
            下载可编辑 PPT (.pptx)
          </button>
          <button 
            onClick={() => { 
                setData(DEFAULT_DATA); setBrandLogo(null); setLayers1([]); setLayers2([]); 
                setLayout(prev => ({...prev, fontSizes: { mainTitle: 48, card1Heading: 26, card1SubHeading: 54, card1ActionTitle: 32, card2Heading: 26, card2SubHeading: 54, card2ActionTitle: 32 }})); 
            }} 
            className="py-4 px-8 bg-slate-100 text-slate-500 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm flex items-center gap-2"
          >
            <RotateCcw size={16} /> 重置
          </button>
        </div>
        <p className="text-center text-[11px] text-slate-400 font-medium">
            提示：PPT 导出已针对 4.x 版本优化。支持在 Office/WPS 中进行深度修改。
        </p>
      </main>
    </div>
  );
};

export default PosterGenerator;
