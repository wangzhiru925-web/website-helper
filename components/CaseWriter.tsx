
import React, { useState } from 'react';
import { rewriteCase, RewriteMode } from '../services/geminiService';
import { Sparkles, Layout, Copy, RefreshCw, ArrowRight, Zap, FileText } from 'lucide-react';

interface ModeData {
  input: string;
  result: string;
  isGenerated: boolean;
}

const CaseWriter: React.FC = () => {
  const [mode, setMode] = useState<RewriteMode>('standard');
  const [loading, setLoading] = useState(false);
  
  const [modeData, setModeData] = useState<Record<RewriteMode, ModeData>>({
    standard: { input: '', result: '', isGenerated: false },
    ai: { input: '', result: '', isGenerated: false }
  });

  const currentData = modeData[mode];

  const updateCurrentData = (updates: Partial<ModeData>) => {
    setModeData(prev => ({
      ...prev,
      [mode]: { ...prev[mode], ...updates }
    }));
  };

  const handleRewrite = async () => {
    if (!currentData.input.trim()) return;
    setLoading(true);
    try {
      const rewritten = await rewriteCase(currentData.input, mode);
      updateCurrentData({ result: rewritten, isGenerated: true });
    } catch (err) {
      console.error(err);
      alert("改写失败，请重试。");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!currentData.result) return;
    const cleanText = currentData.result.replace(/[#*\[\]【】]/g, '');
    navigator.clipboard.writeText(cleanText);
    alert("已复制到剪贴板");
  };

  const resetCurrentMode = () => {
    updateCurrentData({ input: '', result: '', isGenerated: false });
  };

  const paragraphBaseClass = "mb-6 text-base text-slate-700 antialiased leading-relaxed";

  return (
    <div className="max-w-[1600px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/50 p-4 rounded-3xl border border-slate-200 shadow-sm">
        <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 shadow-inner border border-slate-200/50">
          <button
            onClick={() => setMode('standard')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${
              mode === 'standard' 
                ? 'bg-white text-blue-600 shadow-md ring-1 ring-black/5' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }`}
          >
            <Layout size={16} /> 普通上官网
          </button>
          <button
            onClick={() => setMode('ai')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${
              mode === 'ai' 
                ? 'bg-white text-purple-600 shadow-md ring-1 ring-black/5' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }`}
          >
            <Sparkles size={16} /> AI 上官网
          </button>
        </div>

        <div className="flex items-center gap-3">
           <button 
            onClick={resetCurrentMode}
            className="px-4 py-2 text-slate-400 hover:text-red-500 transition-colors text-sm font-bold flex items-center gap-2 group"
          >
            <RefreshCw size={14} className="group-active:rotate-180 transition-transform duration-500" /> 清空当前模式
          </button>
          {currentData.result && (
            <button 
              onClick={copyToClipboard}
              className={`px-6 py-2 rounded-xl text-sm font-bold text-white shadow-lg transition-all active:scale-95 flex items-center gap-2 ${
                mode === 'ai' ? 'bg-purple-600 shadow-purple-100 hover:bg-purple-700' : 'bg-blue-600 shadow-blue-100 hover:bg-blue-700'
              }`}
            >
              <Copy size={16} /> 复制结果
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[600px]">
        <div className="flex flex-col gap-4 group">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <FileText size={16} /> {mode === 'standard' ? '普通版' : 'AI 版'} 原始材料
            </h3>
          </div>
          <div className="relative flex-1">
            <div className={`absolute -inset-1 bg-gradient-to-r ${mode === 'standard' ? 'from-blue-500 to-indigo-500' : 'from-purple-500 to-pink-600'} rounded-[2.5rem] blur opacity-5 group-hover:opacity-15 transition duration-1000`}></div>
            <textarea
              value={currentData.input}
              onChange={(e) => updateCurrentData({ input: e.target.value })}
              placeholder="在此粘贴原始案例材料..."
              className={`relative w-full h-full p-8 bg-white border border-slate-200 rounded-[2.5rem] focus:ring-2 ${mode === 'standard' ? 'focus:ring-blue-500' : 'focus:ring-purple-500'} outline-none transition-all resize-none text-base leading-relaxed shadow-sm scrollbar-hide`}
            />
            <button
              onClick={handleRewrite}
              disabled={!currentData.input.trim() || loading}
              className={`absolute bottom-6 right-6 px-8 py-4 rounded-2xl font-black shadow-2xl transition-all flex items-center gap-3 active:scale-95 z-10 ${
                loading 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : mode === 'standard' 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                    : 'bg-purple-600 text-white hover:bg-purple-700 shadow-purple-200'
              }`}
            >
              {loading ? <RefreshCw className="animate-spin" size={20} /> : <Zap size={20} />}
              <span>{loading ? "正在改写..." : "开始改写"}</span>
              {!loading && <ArrowRight size={18} />}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={16} /> 改写结果预览 ({mode === 'standard' ? '普通' : 'AI'})
            </h3>
          </div>
          <div className={`relative flex-1 bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden flex flex-col ${!currentData.result && !loading ? 'items-center justify-center border-dashed' : ''}`}>
            {!currentData.result && !loading ? (
              <div className="text-center p-12">
                <div className="text-4xl mb-4">{mode === 'standard' ? '🏢' : '🤖'}</div>
                <p className="text-slate-400 font-bold">暂无生成内容</p>
              </div>
            ) : loading ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12">
                <div className={`w-12 h-12 border-4 ${mode === 'standard' ? 'border-blue-600' : 'border-purple-600'} border-t-transparent rounded-full animate-spin mb-4`}></div>
                <p className="text-slate-800 font-bold">AI 正在深度改写...</p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-8 sm:p-12 no-scrollbar scroll-smooth">
                <div className={`absolute top-0 left-0 w-1.5 h-full ${mode === 'standard' ? 'bg-blue-600' : 'bg-purple-600'}`}></div>
                <div className="prose prose-slate max-w-none whitespace-pre-wrap font-sans">
                  {currentData.result.split('\n').map((line, i) => {
                    let trimmedLine = line.trim();
                    if (!trimmedLine) return <div key={i} className="h-4" />;
                    
                    trimmedLine = trimmedLine.replace(/^摘要[：:]\s*/, '');
                    // 剥离标题中可能存在的括号符号
                    const cleanText = trimmedLine.replace(/^#+\s*/, '').replace(/[【】\[\]]/g, '');

                    if (i === 0) {
                       return (
                        <h2 key={i} className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight mb-8 tracking-tighter border-b-2 border-slate-100 pb-4">
                          {cleanText}
                        </h2>
                      );
                    }

                    // 识别指标行：包含冒号且较短
                    const isMetricLine = (trimmedLine.includes('：') && trimmedLine.length < 60 && !trimmedLine.includes('。'));
                    
                    // 识别板块小标题：排除指标行，且符合标题特征
                    const isSectionHeader = !isMetricLine && (cleanText.length < 50 && !cleanText.endsWith('。')) && 
                                           (cleanText.includes('挑战') || cleanText.includes('方案') || cleanText.includes('成果') || 
                                           (mode === 'ai' && !cleanText.includes('，') && cleanText.length < 30));

                    if (isSectionHeader && !trimmedLine.includes('**')) {
                       return (
                          <h4 key={i} className={`text-lg font-black mt-10 mb-6 flex items-center gap-3 ${mode === 'ai' ? 'text-purple-600' : 'text-slate-900'}`}>
                             <span className={`h-5 w-1.5 rounded-full ${mode === 'standard' ? 'bg-blue-600' : 'bg-purple-600'}`}></span>
                             {cleanText}
                          </h4>
                       );
                    }

                    return (
                      <p key={i} className={paragraphBaseClass}>
                        {trimmedLine.split('**').map((part, idx) => {
                          if (idx % 2 === 1) {
                            return (
                              <strong key={idx} className={`${mode === 'standard' ? 'text-blue-600' : 'text-purple-600'} font-black`}>
                                {part}
                              </strong>
                            );
                          }
                          
                          if (isMetricLine && part.includes('：')) {
                            const subParts = part.split('：');
                            return (
                              <span key={idx}>
                                <strong className={`${mode === 'standard' ? 'text-blue-600' : 'text-purple-600'} font-black`}>
                                  {subParts[0]}
                                </strong>
                                ：{subParts[1]}
                              </span>
                            );
                          }
                          
                          return part;
                        })}
                      </p>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseWriter;
