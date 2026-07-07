
import React, { useState } from 'react';
import { AppTask } from './types';
import FaceCropper from './components/FaceCropper';
import LogoStyler from './components/LogoStyler';
import BrandImageCropper from './components/BrandImageCropper';
import NumberMasker from './components/NumberMasker';
import CaseWriter from './components/CaseWriter';
import PosterGenerator from './components/PosterGenerator';
import ToolImporter from './components/ToolImporter';
import PPTGenerator from './components/PPTGenerator';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTask>('brand_image');
  const [isLanding, setIsLanding] = useState(true);

  const tabs: { id: AppTask; label: string; icon: string; desc: string; color: string }[] = [
    { id: 'brand_image', label: '8:5 品牌图', icon: '🏙️', desc: '智能构图并裁剪 8:5 官网主视觉图', color: 'bg-cyan-500' },
    { id: 'logo', label: '3:1 LOGO', icon: '🎨', desc: '自动适配官网标准 3:1 白色底图', color: 'bg-green-500' },
    { id: 'face', label: '1:1 形象照', icon: '📸', desc: '智能识别面部并生成专业形象照', color: 'bg-blue-500' },
    { id: 'case', label: '案例改写', icon: '✍️', desc: '将原始材料提炼为官网标准案例文本', color: 'bg-purple-500' },
    { id: 'mask', label: '信息打码', icon: '🛡️', desc: '手动识别并遮盖敏感业务信息', color: 'bg-amber-500' },
    { id: 'poster', label: '案例配图', icon: '🖼️', desc: '一键生成官网风格的亮点配图', color: 'bg-indigo-500' },
    { id: 'ppt', label: 'PPT 弹药', icon: '📊', desc: '一键生成标准化官网案例 PPT', color: 'bg-rose-500' },
    { id: 'import', label: '工具集成', icon: '🧬', desc: '上传 ZIP 源码包，快速集成新功能', color: 'bg-slate-800' },
  ];

  const selectTool = (id: AppTask) => {
    setActiveTab(id);
    setIsLanding(false);
  };

  return (
    <div className="min-h-screen pb-12 bg-slate-50/50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <button 
            onClick={() => setIsLanding(true)}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200">官</div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 hidden sm:block">
              官网课代表
            </h1>
          </button>
          
          {!isLanding && (
            <nav className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto no-scrollbar ml-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 sm:px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="mr-1.5">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 mt-8">
        {isLanding ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center mb-12 py-8">
              <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                让上官网更简单
              </h2>
              <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
                官网课代表为你提供一站式的 AI 工具箱，助你高效产出高质量官网内容。
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => selectTool(tab.id)}
                  className="group relative bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-blue-100 hover:-translate-y-1 transition-all duration-300 text-left overflow-hidden"
                >
                  <div className={`w-14 h-14 ${tab.color} rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-inner text-white group-hover:scale-110 transition-transform`}>
                    {tab.icon}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{tab.label}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{tab.desc}</p>
                  
                  <div className="absolute bottom-6 right-8 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300 text-blue-600 font-bold flex items-center gap-1 text-sm">
                    立即开启 <span>→</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-extrabold text-slate-900 mb-2">
                {tabs.find(t => t.id === activeTab)?.label}
              </h2>
              <p className="text-slate-500 max-w-lg mx-auto text-sm sm:text-base">
                {tabs.find(t => t.id === activeTab)?.desc}
              </p>
            </div>

            {activeTab === 'ppt' ? (
              <div className="mb-10">
                <PPTGenerator />
              </div>
            ) : (
              <div className={`glass-card rounded-[2.5rem] p-4 sm:p-10 shadow-2xl border border-white/50 mb-10 min-h-[600px]`}>
                {activeTab === 'logo' && <LogoStyler />}
                {activeTab === 'brand_image' && <BrandImageCropper />}
                {activeTab === 'face' && <FaceCropper />}
                {activeTab === 'mask' && <NumberMasker />}
                {activeTab === 'case' && <CaseWriter />}
                {activeTab === 'poster' && <PosterGenerator />}
                {activeTab === 'import' && <ToolImporter />}
              </div>
            )}
            
            <div className="text-center">
               <button 
                onClick={() => setIsLanding(true)}
                className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors flex items-center gap-2 mx-auto"
               >
                 ← 返回工具箱首页
               </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 text-center text-slate-400 text-xs">
        &copy; {new Date().getFullYear()} 官网课代表 · 为内容创作者而生
      </footer>
    </div>
  );
};

export default App;
