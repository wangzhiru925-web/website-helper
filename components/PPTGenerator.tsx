
import React, { useState, useEffect } from 'react';
import Canvas from './Canvas';
import SidebarForm from './SidebarForm';
import { SlideElement, Template, Draft } from '../types';
import { TEMPLATE_ONE, TEMPLATE_TWO, TEMPLATE_THREE } from '../constants';
import { generatePPT } from '../services/pptService';

const PPTGenerator: React.FC = () => {
  const [currentTemplate, setCurrentTemplate] = useState<Template>(TEMPLATE_ONE);
  const [elements, setElements] = useState<SlideElement[]>(TEMPLATE_ONE.elements);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);

  useEffect(() => {
    const savedDrafts = localStorage.getItem('ppt_drafts');
    if (savedDrafts) {
      try {
        setDrafts(JSON.parse(savedDrafts));
      } catch (e) {
        console.error("Failed to parse drafts", e);
      }
    }
  }, []);

  const handleUpdateElement = (id: string, updates: Partial<SlideElement>) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const handleUpdateStyle = (id: string, styleUpdates: Partial<SlideElement['style']>) => {
    setElements(prev => prev.map(el => 
      el.id === id ? { ...el, style: { ...el.style, ...styleUpdates } } : el
    ));
  };

  const handleBatchUpdate = (updates: { id: string; updates: Partial<SlideElement> }[]) => {
    setElements(prev => {
        const newElements = [...prev];
        updates.forEach(u => {
            const index = newElements.findIndex(el => el.id === u.id);
            if (index !== -1) {
                newElements[index] = { ...newElements[index], ...u.updates };
            }
        });
        return newElements;
    });
  };

  const handleAddElement = (newElements: SlideElement[]) => {
    setElements(prev => [...prev, ...newElements]);
  };

  const handleRemoveElement = (ids: string | string[]) => {
    const idsToRemove = Array.isArray(ids) ? ids : [ids];
    setElements(prev => prev.filter(el => !idsToRemove.includes(el.id)));
    if (selectedId && idsToRemove.includes(selectedId)) {
        setSelectedId(null);
    }
  };

  const handleSwitchTemplate = (template: Template) => {
    const newElements = template.elements.map(newEl => {
      const existingEl = elements.find(e => e.id === newEl.id);
      if (existingEl) {
        return {
          ...newEl,
          content: existingEl.content,
        };
      }
      return newEl;
    });

    setCurrentTemplate(template);
    setElements(newElements);
    setSelectedId(null);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await generatePPT(currentTemplate, elements);
    } catch (e) {
      console.error("Failed to generate PPT", e);
      alert("生成 PPT 失败，请检查控制台错误");
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveDraft = (name: string) => {
    const newDraft: Draft = {
        id: Date.now().toString(),
        name: name || `草稿 ${new Date().toLocaleString()}`,
        timestamp: Date.now(),
        templateId: currentTemplate.id,
        elements: elements
    };
    const updatedDrafts = [newDraft, ...drafts];
    setDrafts(updatedDrafts);
    localStorage.setItem('ppt_drafts', JSON.stringify(updatedDrafts));
  };

  const handleLoadDraft = (draft: Draft) => {
    let template = TEMPLATE_ONE;
    if (draft.templateId === TEMPLATE_TWO.id) template = TEMPLATE_TWO;
    if (draft.templateId === TEMPLATE_THREE.id) template = TEMPLATE_THREE;

    setCurrentTemplate(template);
    setElements(draft.elements);
    setSelectedId(null);
  };

  const handleDeleteDraft = (id: string) => {
    const updatedDrafts = drafts.filter(d => d.id !== id);
    setDrafts(updatedDrafts);
    localStorage.setItem('ppt_drafts', JSON.stringify(updatedDrafts));
  };

  return (
    <div className="flex h-[800px] bg-slate-50 border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
      <SidebarForm 
        elements={elements}
        currentTemplateId={currentTemplate.id}
        onSwitchTemplate={handleSwitchTemplate}
        onUpdate={handleUpdateElement}
        onBatchUpdate={handleBatchUpdate}
        onUpdateStyle={handleUpdateStyle}
        onAddElement={handleAddElement}
        onRemoveElement={handleRemoveElement}
        onExport={handleExport}
        isExporting={isExporting}
        drafts={drafts}
        onSaveDraft={handleSaveDraft}
        onLoadDraft={handleLoadDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      <main className="flex-1 flex flex-col relative bg-slate-100/50">
         <div className="h-14 border-b border-slate-200 flex items-center px-8 bg-white/50 backdrop-blur-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">实时预览 (支持拖拽)</span>
         </div>
         <Canvas 
           elements={elements} 
           selectedId={selectedId} 
           onSelect={setSelectedId} 
           onUpdate={handleUpdateElement}
           backgroundColor={currentTemplate.backgroundColor}
         />
         <div className="absolute bottom-6 right-8 text-[10px] font-mono text-slate-400 pointer-events-none select-none bg-white/80 px-2 py-1 rounded border border-slate-200">
             {currentTemplate.width} x {currentTemplate.height}
         </div>
      </main>
    </div>
  );
};

export default PPTGenerator;
