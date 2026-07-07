
import React, { useState, useRef } from 'react';
import { LayoutTemplate, Image as ImageIcon, Type, Download, Grid, Trash2, PlusCircle, Sparkles, Save, FolderOpen, X, Globe, FileText, Link as LinkIcon, Upload, File as FileIcon } from 'lucide-react';
import { SlideElement, Template, Draft } from '../types';
import { TEMPLATE_ONE, TEMPLATE_TWO, TEMPLATE_THREE } from '../constants';
import { analyzeContentForPPT, AIAnalysisResult } from '../services/aiService';

interface SidebarFormProps {
  elements: SlideElement[];
  currentTemplateId: string;
  onSwitchTemplate: (template: Template) => void;
  onUpdate: (id: string, updates: Partial<SlideElement>) => void;
  onBatchUpdate: (updates: { id: string; updates: Partial<SlideElement> }[]) => void;
  onUpdateStyle: (id: string, styleUpdates: Partial<SlideElement['style']>) => void;
  onAddElement: (newElements: SlideElement[]) => void;
  onRemoveElement: (ids: string | string[]) => void;
  onExport: () => void;
  isExporting: boolean;
  drafts: Draft[];
  onSaveDraft: (name: string) => void;
  onLoadDraft: (draft: Draft) => void;
  onDeleteDraft: (id: string) => void;
}

interface TextFieldProps {
  label: string;
  id: string;
  rows?: number;
  onDelete?: () => void;
  elements: SlideElement[];
  onUpdate: (id: string, updates: Partial<SlideElement>) => void;
  onUpdateStyle: (id: string, styleUpdates: Partial<SlideElement['style']>) => void;
}

const TextField: React.FC<TextFieldProps> = ({ label, id, rows = 1, onDelete, elements, onUpdate, onUpdateStyle }) => {
  const element = elements.find(e => e.id === id);
  if (!element) return null;

  const content = element.content || '';
  const fontSize = element.style.fontSize || 12;
  const isAutoFit = element.style.isAutoFit !== false; 

  const supportsAutoFit = /^(main-title|sub-title|metric-val-|metric-label-|label-|text-box-)/.test(id);

  return (
      <div className="mb-4">
          <div className="flex justify-between items-center mb-1">
              <label className="text-xs text-slate-500 font-semibold">{label}</label>
              {onDelete && (
                  <button onClick={onDelete} className="text-slate-400 hover:text-red-500 transition" title="删除">
                      <Trash2 size={12} />
                  </button>
              )}
          </div>
          <div className="flex gap-2 items-start">
              {rows > 1 ? (
                  <textarea 
                      rows={rows}
                      value={content}
                      onChange={(e) => onUpdate(id, { content: e.target.value })}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition resize-none leading-relaxed"
                  />
              ) : (
                  <input 
                      type="text"
                      value={content}
                      onChange={(e) => onUpdate(id, { content: e.target.value })}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                  />
              )}
              
              <div className="w-16 flex flex-col gap-1 flex-shrink-0">
                  <div className="relative">
                      <input 
                          type="number"
                          title="字号 (px)"
                          value={fontSize}
                          onChange={(e) => onUpdateStyle(id, { fontSize: parseInt(e.target.value) || 12, isAutoFit: false })}
                          className={`w-full bg-slate-50 border rounded-lg px-1 py-2 text-sm text-slate-800 outline-none text-center ${!isAutoFit ? 'border-blue-500 ring-1 ring-blue-200' : 'border-slate-200'}`}
                      />
                      <span className="absolute right-1 top-2 text-[10px] text-slate-400 pointer-events-none">px</span>
                  </div>
                  {supportsAutoFit && !isAutoFit && (
                      <button 
                        onClick={() => onUpdateStyle(id, { isAutoFit: true })}
                        className="text-[10px] bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-500 rounded py-0.5 transition w-full text-center"
                        title="恢复自动大小"
                      >
                        自动
                      </button>
                  )}
              </div>
          </div>
      </div>
  );
};

const SidebarForm: React.FC<SidebarFormProps> = ({ 
  elements, 
  currentTemplateId,
  onSwitchTemplate,
  onUpdate, 
  onBatchUpdate,
  onUpdateStyle, 
  onAddElement,
  onRemoveElement,
  onExport, 
  isExporting,
  drafts,
  onSaveDraft,
  onLoadDraft,
  onDeleteDraft
}) => {
  
  const getElement = (id: string) => elements.find(e => e.id === id);
  const getContent = (id: string) => getElement(id)?.content || '';

  const [aiInputText, setAiInputText] = useState('');
  const [attachedFile, setAttachedFile] = useState<{ file: File, preview: string } | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showDrafts, setShowDrafts] = useState(false);
  const [draftName, setDraftName] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const img = new Image();
        img.onload = () => {
             const naturalW = img.naturalWidth;
             const naturalH = img.naturalHeight;
             const ratio = naturalW / naturalH;

             const targetEl = getElement(id);
             if (targetEl) {
                 let newW = targetEl.width;
                 let newH = newW / ratio;
                 if (newH > targetEl.height) {
                     newH = targetEl.height;
                     newW = newH * ratio;
                 }
                 const offsetX = (targetEl.width - newW) / 2;
                 const offsetY = (targetEl.height - newH) / 2;
                 onUpdate(id, { 
                     content: result,
                     width: newW,
                     height: newH,
                     x: targetEl.x + offsetX,
                     y: targetEl.y + offsetY
                 });
             } else {
                 onUpdate(id, { content: result });
             }
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      processFile(file);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (const item of items) {
        if (item.type.indexOf('image') !== -1 || item.type === 'application/pdf') {
            const file = item.getAsFile();
            if (file) {
                processFile(file);
                e.preventDefault(); 
                break;
            }
        }
    }
  };

  const processFile = (file?: File) => {
    if (file) {
        if (file.size > 5 * 1024 * 1024) {
            setAiError("文件过大，请上传 5MB 以内的文件");
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
            setAttachedFile({
                file: file,
                preview: reader.result as string
            });
            setAiError(null);
        };
        reader.readAsDataURL(file);
    }
  };

  const isUrl = (str: string) => {
      try {
          const url = new URL(str.trim());
          return url.protocol === "http:" || url.protocol === "https:";
      } catch (_) {
          return false;
      }
  };

  const handleAiGenerate = async () => {
    if (!aiInputText.trim() && !attachedFile) return;
    setIsAiLoading(true);
    setAiError(null);

    try {
      let result: AIAnalysisResult;
      if (attachedFile) {
          const base64Data = attachedFile.preview.split(',')[1];
          result = await analyzeContentForPPT({ 
              type: 'file', 
              content: base64Data, 
              mimeType: attachedFile.file.type 
          });
      } else if (isUrl(aiInputText)) {
          result = await analyzeContentForPPT({ type: 'url', content: aiInputText });
      } else {
          result = await analyzeContentForPPT({ type: 'text', content: aiInputText });
      }
      
      const updates: { id: string; updates: Partial<SlideElement> }[] = [];

      if (getElement('main-title')) updates.push({ id: 'main-title', updates: { content: result.mainTitle } });
      if (getElement('sub-title')) updates.push({ id: 'sub-title', updates: { content: result.subTitle } });

      const featureTexts = elements.filter(el => el.id.startsWith('text-box-'));
      result.features.forEach((feat, index) => {
          if (featureTexts[index]) {
              updates.push({ id: featureTexts[index].id, updates: { content: feat } });
          }
      });

      const metricVals = elements.filter(el => el.id.startsWith('metric-val-'));
      const metricLabels = elements.filter(el => el.id.startsWith('metric-label-'));
      result.metrics.forEach((metric, index) => {
          if (metricVals[index]) updates.push({ id: metricVals[index].id, updates: { content: metric.value } });
          if (metricLabels[index]) updates.push({ id: metricLabels[index].id, updates: { content: metric.label } });
      });

      const labels = ['label-1', 'label-2'];
      result.imageLabels.forEach((label, index) => {
          const id = labels[index];
          if (getElement(id)) updates.push({ id, updates: { content: label } });
      });

      onBatchUpdate(updates);
    } catch (err) {
      console.error(err);
      setAiError("AI 分析失败，请检查输入内容或网络");
    } finally {
      setIsAiLoading(false);
    }
  };
  
  const featureBoxes = elements.filter(el => el.id.startsWith('box-'));
  const featureTexts = elements.filter(el => el.id.startsWith('text-box-'));
  
  const reLayoutFeatures = (currentBoxes: SlideElement[], currentTexts: SlideElement[]) => {
      const sortedBoxes = [...currentBoxes].sort((a, b) => a.y - b.y);
      const sortedTexts = [...currentTexts].sort((a, b) => a.y - b.y);

      const isT2 = currentTemplateId === TEMPLATE_TWO.id;
      const startY = isT2 ? 290 : 250; 
      const itemHeight = 50;
      const gap = 20;

      const updates: { id: string; updates: Partial<SlideElement> }[] = [];

      sortedBoxes.forEach((box, index) => {
          const newY = startY + index * (itemHeight + gap);
          if (Math.abs(box.y - newY) > 1) {
              updates.push({ id: box.id, updates: { y: newY } });
          }
          if (sortedTexts[index]) {
              const textY = newY + 10;
              if (Math.abs(sortedTexts[index].y - textY) > 1) {
                  updates.push({ id: sortedTexts[index].id, updates: { y: textY } });
              }
          }
      });
      return updates;
  };

  const handleAddFeature = () => {
    const isT2 = currentTemplateId === TEMPLATE_TWO.id;
    const startX = isT2 ? 60 : (currentTemplateId === TEMPLATE_THREE.id ? 60 : 50);
    
    const newBox: SlideElement = {
        id: `box-${Date.now()}`,
        type: 'shape',
        x: startX,
        y: 0, 
        width: featureBoxes[0]?.width || 250,
        height: 50,
        content: '',
        style: featureBoxes[0]?.style || { borderColor: '#555555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    };

    const newText: SlideElement = {
        id: `text-box-${Date.now()}`,
        type: 'text',
        x: startX,
        y: 0,
        width: featureTexts[0]?.width || 250,
        height: 30,
        content: `新增特性`,
        style: featureTexts[0]?.style || { fontSize: 20, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    };

    const allBoxes = [...featureBoxes, newBox];
    const allTexts = [...featureTexts, newText];
    const layoutUpdates = reLayoutFeatures(allBoxes, allTexts);

    const boxUpdate = layoutUpdates.find(u => u.id === newBox.id);
    if (boxUpdate && boxUpdate.updates.y) newBox.y = boxUpdate.updates.y;
    
    const textUpdate = layoutUpdates.find(u => u.id === newText.id);
    if (textUpdate && textUpdate.updates.y) newText.y = textUpdate.updates.y;

    onAddElement([newBox, newText]);
    const existingUpdates = layoutUpdates.filter(u => u.id !== newBox.id && u.id !== newText.id);
    if (existingUpdates.length > 0) onBatchUpdate(existingUpdates);
  };

  const handleDeleteFeature = (index: number) => {
     const boxToRemove = featureBoxes[index];
     const textToRemove = featureTexts[index];
     if (!boxToRemove || !textToRemove) return;
     onRemoveElement([boxToRemove.id, textToRemove.id]);
     const remainingBoxes = featureBoxes.filter(b => b.id !== boxToRemove.id);
     const remainingTexts = featureTexts.filter(t => t.id !== textToRemove.id);
     const updates = reLayoutFeatures(remainingBoxes, remainingTexts);
     if (updates.length > 0) onBatchUpdate(updates);
  };

  const metricVals = elements.filter(el => el.id.startsWith('metric-val-'));
  const metricLabels = elements.filter(el => el.id.startsWith('metric-label-'));
  const metricBoxes = elements.filter(el => el.id.startsWith('metric-box-'));

  const reLayoutMetrics = (currentVals: SlideElement[], currentLabels: SlideElement[], currentBoxes: SlideElement[]) => {
      const updates: { id: string; updates: Partial<SlideElement> }[] = [];
      const isT2 = currentTemplateId === TEMPLATE_TWO.id;

      if (isT2) {
          const startX = 720;
          const startY = 160;
          const boxHeight = 100;
          const gap = 30;
          const sortedVals = [...currentVals].sort((a, b) => a.y - b.y);
          sortedVals.forEach((val, i) => {
             const origIndex = currentVals.indexOf(val);
             const box = currentBoxes[origIndex];
             const label = currentLabels[origIndex];
             const newBoxY = startY + i * (boxHeight + gap);
             if (box) updates.push({ id: box.id, updates: { x: startX, y: newBoxY } });
             updates.push({ id: val.id, updates: { x: startX, y: newBoxY + 10 } });
             if (label) updates.push({ id: label.id, updates: { x: startX, y: newBoxY + 65 } });
          });
      } else {
          const startX = currentTemplateId === TEMPLATE_THREE.id ? 60 : 50;
          const itemWidth = 120;
          const gap = 10;
          const isT3 = currentTemplateId === TEMPLATE_THREE.id;
          const effectiveYLabel = isT3 ? 450 : 430;
          const effectiveYVal = isT3 ? 480 : 460;
          const sortedVals = [...currentVals].sort((a, b) => a.x - b.x);
          sortedVals.forEach((val, i) => {
              const origIndex = currentVals.indexOf(val);
              const label = currentLabels[origIndex];
              const newX = startX + i * (itemWidth + gap);
              updates.push({ id: val.id, updates: { x: newX, y: effectiveYVal } });
              if (label) updates.push({ id: label.id, updates: { x: newX, y: effectiveYLabel } });
          });
      }
      return updates;
  };

  const handleAddMetric = () => {
    const isT2 = currentTemplateId === TEMPLATE_TWO.id;
    const newIdsSuffix = Date.now();
    const newElements: SlideElement[] = [];

    if (isT2) {
        newElements.push({
            id: `metric-box-${newIdsSuffix}`,
            type: 'shape',
            x: 0, y: 0, width: 180, height: 100, content: '',
            style: metricBoxes[0]?.style || { borderColor: '#3b82f6', borderWidth: 1, borderRadius: 8, backgroundColor: '#0a1020' }
        });
    }
    const newVal: SlideElement = {
        id: `metric-val-${newIdsSuffix}`,
        type: 'text',
        x: 0, y: 0, width: isT2 ? 180 : 120, height: isT2 ? 50 : 60, content: "0",
        style: metricVals[0]?.style || { fontSize: 45, color: '#3b82f6', fontWeight: 'bold', textAlign: isT2 ? 'center' : 'left' }
    };
    newElements.push(newVal);

    const newLabel: SlideElement = {
        id: `metric-label-${newIdsSuffix}`,
        type: 'text',
        x: 0, y: 0, width: isT2 ? 180 : 120, height: 30, content: "新指标",
        style: metricLabels[0]?.style || { fontSize: 16, color: '#dddddd', textAlign: isT2 ? 'center' : 'left' }
    };
    newElements.push(newLabel);

    const allVals = [...metricVals, newVal];
    const allLabels = [...metricLabels, newLabel];
    const allBoxes = isT2 ? [...metricBoxes, newElements[0]] : [];
    const updates = reLayoutMetrics(allVals, allLabels, allBoxes);

    newElements.forEach(el => {
        const up = updates.find(u => u.id === el.id);
        if (up && up.updates.x !== undefined) el.x = up.updates.x;
        if (up && up.updates.y !== undefined) el.y = up.updates.y;
    });

    onAddElement(newElements);
    const existingUpdates = updates.filter(u => !newElements.some(n => n.id === u.id));
    if (existingUpdates.length > 0) onBatchUpdate(existingUpdates);
  };

  const handleDeleteMetric = (index: number) => {
     const val = metricVals[index];
     const label = metricLabels[index];
     const box = metricBoxes[index];
     const ids = [];
     if (val) ids.push(val.id);
     if (label) ids.push(label.id);
     if (box) ids.push(box.id);
     if (ids.length === 0) return;
     onRemoveElement(ids);
     const remainingVals = metricVals.filter(v => v.id !== val?.id);
     const remainingLabels = metricLabels.filter(l => l.id !== label?.id);
     const remainingBoxes = metricBoxes.filter(b => b.id !== box?.id);
     const updates = reLayoutMetrics(remainingVals, remainingLabels, remainingBoxes);
     if (updates.length > 0) onBatchUpdate(updates);
  };

  const handleDeleteLabel = (id: string) => {
    onRemoveElement(id);
  };

  const handleRestoreLabel = (id: string) => {
     const isT2 = currentTemplateId === TEMPLATE_TWO.id;
     const isT3 = currentTemplateId === TEMPLATE_THREE.id;
     let newLabel: SlideElement | null = null;
     if (id === 'label-1') {
         if (isT2) newLabel = { id: 'label-1', type: 'text', x: 400, y: 40, width: 260, height: 40, content: "标签", style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 4 }};
         else if (isT3) newLabel = { id: 'label-1', type: 'text', x: 460, y: 480, width: 220, height: 30, content: "标签", style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 11 }};
         else newLabel = { id: 'label-1', type: 'text', x: 430, y: 250, width: 140, height: 40, content: "标签", style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 2 }};
     } else if (id === 'label-2') {
         if (isT3) newLabel = { id: 'label-2', type: 'text', x: 700, y: 480, width: 220, height: 30, content: "标签", style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 11 }};
         else newLabel = { id: 'label-2', type: 'text', x: 750, y: 490, width: 140, height: 40, content: "标签", style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 4 }};
     }
     if (newLabel) onAddElement([newLabel]);
  };

  return (
    <div className="w-[420px] flex flex-col bg-white border-r border-slate-200 h-full flex-shrink-0 z-20 shadow-xl relative text-slate-800">
      <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-white">
        <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            <h1 className="font-bold text-xl tracking-wide text-slate-800">PPT 生成器</h1>
        </div>
        <button 
            onClick={() => setShowDrafts(!showDrafts)} 
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition ${showDrafts ? 'bg-blue-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
            title="管理草稿"
        >
            <FolderOpen size={14} />
            <span>保存草稿</span>
        </button>
      </div>

      {showDrafts && (
          <div className="absolute inset-x-0 top-[73px] bottom-0 bg-white z-50 flex flex-col p-6 border-r border-slate-200 overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                      <FolderOpen size={20} className="text-blue-500"/> 本地草稿箱
                  </h2>
                  <button onClick={() => setShowDrafts(false)}><X size={20} className="text-slate-400 hover:text-slate-700"/></button>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl mb-6 border border-slate-200">
                  <h3 className="text-sm font-medium mb-2 text-slate-600">保存当前设计</h3>
                  <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="输入草稿名称..." 
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
                      />
                      <button 
                        onClick={() => { onSaveDraft(draftName); setDraftName(''); }}
                        className="bg-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2 text-white"
                      >
                          <Save size={16} /> 保存
                      </button>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3">
                  {drafts.length === 0 && <p className="text-slate-400 text-sm text-center py-4">暂无草稿</p>}
                  {drafts.map(draft => (
                      <div key={draft.id} className="p-3 bg-white rounded-xl border border-slate-200 hover:border-blue-300 transition flex justify-between items-center group cursor-pointer" onClick={() => { onLoadDraft(draft); setShowDrafts(false); }}>
                          <div>
                              <div className="font-bold text-sm text-slate-800">{draft.name}</div>
                              <div className="text-xs text-slate-400 mt-1">{new Date(draft.timestamp).toLocaleString()}</div>
                          </div>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
                              <button onClick={(e) => { e.stopPropagation(); onDeleteDraft(draft.id); }} className="p-2 text-red-400 hover:bg-red-50 rounded-lg" title="删除"><Trash2 size={16} /></button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar">
        
        <div className="bg-gradient-to-b from-blue-50 to-white p-6 border-b border-slate-200 mb-6">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                   <Sparkles className="text-blue-500" fill="currentColor" fillOpacity={0.2} /> 
                   AI 智能填写
                </h3>
                <span className="text-[10px] uppercase tracking-wider text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full bg-blue-50">Beta</span>
             </div>

             <div className="relative mb-3">
                <div className={`w-full bg-white border rounded-xl transition overflow-hidden shadow-sm flex flex-col ${attachedFile ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200 focus-within:border-blue-500'}`}>
                    
                    {attachedFile && (
                        <div className="flex items-center gap-3 p-3 bg-blue-50 border-b border-blue-100">
                            {attachedFile.file.type.includes('image') ? (
                                <img src={attachedFile.preview} alt="preview" className="w-8 h-8 rounded object-cover border border-white" />
                            ) : (
                                <FileIcon size={24} className="text-red-400" />
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-blue-800 truncate">{attachedFile.file.name}</p>
                                <p className="text-[10px] text-blue-500">已就绪</p>
                            </div>
                            <button onClick={() => { setAttachedFile(null); setAiError(null); }} className="p-1 hover:bg-blue-100 rounded-full transition text-slate-400 hover:text-slate-600">
                                <X size={14} />
                            </button>
                        </div>
                    )}

                    <textarea 
                        className={`w-full bg-transparent px-4 py-3 text-sm text-slate-800 outline-none resize-none placeholder-slate-400 leading-relaxed custom-scrollbar ${attachedFile ? 'h-20' : 'h-32'}`}
                        placeholder={attachedFile ? "请输入补充要求或提示词..." : "粘贴链接 / 文本 / 图片 (Ctrl+V) ..."}
                        value={aiInputText}
                        onChange={(e) => setAiInputText(e.target.value)}
                        onPaste={handlePaste}
                    />

                    <div className="flex justify-between items-center px-3 py-2 bg-slate-50 border-t border-slate-100">
                         <div className="flex items-center gap-3">
                             <input 
                                 ref={fileInputRef}
                                 type="file" 
                                 accept="image/png, image/jpeg, application/pdf"
                                 className="hidden"
                                 onChange={handleFileSelect}
                             />
                             <button 
                                 onClick={() => fileInputRef.current?.click()}
                                 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition text-xs font-bold shadow-sm"
                             >
                                 <Upload size={14} />
                                 上传文件
                             </button>
                             <span className="text-[10px] text-slate-400 font-medium">
                                支持 PNG, JPG, PDF, URL
                             </span>
                         </div>
                    </div>
                </div>
             </div>

             {aiError && <p className="text-xs text-red-500 mb-3 bg-red-50 p-2 rounded-lg border border-red-100 font-medium">{aiError}</p>}

             <button 
                onClick={handleAiGenerate}
                disabled={isAiLoading || (!aiInputText.trim() && !attachedFile)}
                className={`w-full py-3 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition transform active:scale-[0.98] ${isAiLoading || (!aiInputText.trim() && !attachedFile) ? 'bg-slate-200 cursor-not-allowed text-slate-400 shadow-none' : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-blue-200'}`}
             >
                {isAiLoading ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        正在分析...
                    </>
                ) : (
                    <>
                        <Sparkles size={18} /> 
                        {attachedFile ? '一键提取文件内容' : (isUrl(aiInputText) ? '一键读取链接' : '一键智能生成')}
                    </>
                )}
             </button>
        </div>

        <div className="px-6 pb-6 space-y-8">
            <section>
              <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <LayoutTemplate size={14} /> 选择模板
              </h3>
              <div className="flex flex-col gap-2">
                  <div onClick={() => onSwitchTemplate(TEMPLATE_ONE)} className={`border rounded-xl p-3 text-sm flex justify-between items-center cursor-pointer transition ${currentTemplateId === TEMPLATE_ONE.id ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                    <span>{TEMPLATE_ONE.name}</span>
                    {currentTemplateId === TEMPLATE_ONE.id && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">当前</span>}
                  </div>
                  <div onClick={() => onSwitchTemplate(TEMPLATE_TWO)} className={`border rounded-xl p-3 text-sm flex justify-between items-center cursor-pointer transition ${currentTemplateId === TEMPLATE_TWO.id ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                    <span>{TEMPLATE_TWO.name}</span>
                    {currentTemplateId === TEMPLATE_TWO.id && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">当前</span>}
                  </div>
                  <div onClick={() => onSwitchTemplate(TEMPLATE_THREE)} className={`border rounded-xl p-3 text-sm flex justify-between items-center cursor-pointer transition ${currentTemplateId === TEMPLATE_THREE.id ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                    <span>{TEMPLATE_THREE.name}</span>
                    {currentTemplateId === TEMPLATE_THREE.id && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">当前</span>}
                  </div>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <ImageIcon size={14} /> 品牌标识
              </h3>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-2 block font-medium">平台 Logo</label>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-10 bg-slate-100 rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                         <img src={getContent('platform-logo')} className="w-full h-full object-contain" alt="logo" />
                      </div>
                      <label className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-[10px] font-bold rounded-lg transition cursor-pointer text-slate-600 shadow-sm">
                        替换
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'platform-logo')} />
                      </label>
                    </div>
                  </div>
                  <div>
                     <label className="text-xs text-slate-500 mb-2 block font-medium">客户 Logo</label>
                     <div className="flex items-center gap-2">
                        <div className="w-16 h-10 bg-slate-100 rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                            <img src={getContent('client-logo')} className="w-full h-full object-contain" alt="client logo" />
                        </div>
                        <label className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-[10px] font-bold rounded-lg transition cursor-pointer text-slate-600 shadow-sm">
                            替换
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'client-logo')} />
                        </label>
                     </div>
                  </div>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <Type size={14} /> 核心文案
              </h3>
              <TextField label="主标题" id="main-title" rows={2} elements={elements} onUpdate={onUpdate} onUpdateStyle={onUpdateStyle} />
              <TextField label="副标题" id="sub-title" rows={2} elements={elements} onUpdate={onUpdate} onUpdateStyle={onUpdateStyle} />
            </section>

            <section>
               <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Grid size={14} /> 核心特性
                    </h3>
                    <button onClick={handleAddFeature} className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold transition">
                        <PlusCircle size={12} /> 添加特性
                    </button>
               </div>
               <div className="space-y-2">
                 {featureTexts.map((feat, index) => (
                    <div key={feat.id} className="relative group">
                        <TextField label={`特性 ${index + 1}`} id={feat.id} onDelete={() => handleDeleteFeature(index)} elements={elements} onUpdate={onUpdate} onUpdateStyle={onUpdateStyle} />
                    </div>
                 ))}
               </div>
            </section>

            <section>
               <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Grid size={14} /> 数据指标
                    </h3>
                    <button onClick={handleAddMetric} className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold transition">
                        <PlusCircle size={12} /> 添加指标
                    </button>
               </div>
              <div className="space-y-4">
                 {metricVals.map((val, index) => {
                     const label = metricLabels[index];
                     if (!label) return null;
                     return (
                        <div key={val.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 relative group">
                            <div className="flex justify-between items-center mb-3">
                                 <label className="text-xs text-slate-500 font-bold">指标 {index + 1}</label>
                                 <button onClick={() => handleDeleteMetric(index)} className="text-slate-400 hover:text-red-500 transition">
                                    <Trash2 size={12} />
                                 </button>
                            </div>
                            <div className="space-y-3">
                                <TextField label="描述" id={label.id} elements={elements} onUpdate={onUpdate} onUpdateStyle={onUpdateStyle} />
                                <TextField label="数值" id={val.id} elements={elements} onUpdate={onUpdate} onUpdateStyle={onUpdateStyle} />
                            </div>
                        </div>
                     );
                 })}
              </div>
            </section>

            <section>
               <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <ImageIcon size={14} /> 示意图与标签
              </h3>
              <div className="mb-6">
                 <div className="flex justify-between items-center mb-2">
                    <label className="text-xs text-slate-500 font-bold">图示 1 {getElement('img-2') ? '(左侧/后层)' : ''}</label>
                    <label className="text-[10px] text-blue-600 font-bold cursor-pointer hover:underline">
                        更换图片
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'img-1')} />
                    </label>
                 </div>
                 <div className="pl-3 border-l-2 border-slate-200">
                    {getElement('label-1') ? (
                        <TextField label="标签文字" id="label-1" onDelete={() => handleDeleteLabel('label-1')} elements={elements} onUpdate={onUpdate} onUpdateStyle={onUpdateStyle} />
                    ) : (
                        <button onClick={() => handleRestoreLabel('label-1')} className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-bold">
                            <PlusCircle size={12} /> 添加标签
                        </button>
                    )}
                 </div>
              </div>
              {getElement('img-2') && (
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-xs text-slate-500 font-bold">图示 2 (右侧/前层)</label>
                        <label className="text-[10px] text-blue-600 font-bold cursor-pointer hover:underline">
                            更换图片
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'img-2')} />
                        </label>
                    </div>
                    <div className="pl-3 border-l-2 border-slate-200">
                        {getElement('label-2') ? (
                            <TextField label="标签文字" id="label-2" onDelete={() => handleDeleteLabel('label-2')} elements={elements} onUpdate={onUpdate} onUpdateStyle={onUpdateStyle} />
                        ) : (
                            <button onClick={() => handleRestoreLabel('label-2')} className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-bold">
                                <PlusCircle size={12} /> 添加标签
                            </button>
                        )}
                    </div>
                </div>
              )}
            </section>
        </div>

      </div>

      <div className="p-6 border-t border-slate-200 bg-white">
        <button 
            onClick={onExport}
            disabled={isExporting}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white transition shadow-lg ${isExporting ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200 active:scale-[0.98]'}`}
        >
            <Download size={18} />
            {isExporting ? '正在生成...' : '导出 PPTX'}
        </button>
      </div>
    </div>
  );
};

export default SidebarForm;
