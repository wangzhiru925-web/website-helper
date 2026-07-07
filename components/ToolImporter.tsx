
import React, { useState, useRef } from 'react';
import JSZip from 'jszip';

interface FileData {
  name: string;
  content: string;
}

const ToolImporter: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<FileData[]>([]);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setFiles([]);
    
    try {
      const zip = new JSZip();
      const loadedZip = await zip.loadAsync(file);
      const extractedFiles: FileData[] = [];

      // 遍历 ZIP 中的所有文件
      const promises = Object.keys(loadedZip.files).map(async (filename) => {
        const zipFile = loadedZip.files[filename];
        
        // 忽略文件夹和非代码类文件
        if (zipFile.dir || filename.includes('node_modules') || filename.includes('.git')) {
          return;
        }

        const extension = filename.split('.').pop()?.toLowerCase();
        const validExtensions = ['ts', 'tsx', 'js', 'jsx', 'json', 'css', 'html', 'md'];
        
        if (extension && validExtensions.includes(extension)) {
          const content = await zipFile.async('string');
          extractedFiles.push({ name: filename, content });
        }
      });

      await Promise.all(promises);
      setFiles(extractedFiles);
    } catch (err) {
      console.error(err);
      alert("ZIP 解压失败，请确保文件格式正确。");
    } finally {
      setLoading(false);
    }
  };

  const generateAICode = () => {
    if (files.length === 0) return "";

    let output = "我想集成一个新的功能模块。以下是该模块的全部源码文件内容，请根据这些文件在我的 App 中新增一个对应的工具选项，并确保 UI 风格一致：\n\n";
    
    files.forEach(file => {
      output += `--- START OF FILE ${file.name} ---\n\n${file.content}\n\n`;
    });

    return output;
  };

  const handleCopy = () => {
    const code = generateAICode();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {!files.length ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-[2.5rem] p-12 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-400 transition-all cursor-pointer group"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleZipUpload} 
            className="hidden" 
            accept=".zip"
          />
          {loading ? (
            <div className="flex flex-col items-center">
              <div className="relative w-16 h-16 mb-6">
                <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-slate-800 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="text-slate-600 font-bold">正在扫描 ZIP 内容...</p>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-6xl mb-6 group-hover:scale-110 transition-transform">🧬</div>
              <div className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 group-hover:bg-black transition-colors inline-block">
                上传 ZIP 源码包
              </div>
              <p className="mt-4 text-[11px] text-slate-400 uppercase tracking-widest font-black">
                支持的格式: .zip (内部包含 .ts, .tsx, .js 等)
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-800">已扫描到 {files.length} 个代码文件</h3>
              <p className="text-xs text-slate-500 mt-1">文件内容已准备就绪，点击下方按钮发送给 AI。</p>
            </div>
            <button 
              onClick={() => setFiles([])}
              className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
            >
              清空重选
            </button>
          </div>

          <div className="bg-slate-100 rounded-2xl p-4 max-h-60 overflow-y-auto border border-slate-200 no-scrollbar">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl text-[11px] font-mono text-slate-600 border border-slate-200">
                  <span className="text-slate-400">📄</span>
                  <span className="truncate">{file.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 shadow-sm">
            <h4 className="text-sm font-bold text-blue-800 mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              下一步操作：
            </h4>
            <p className="text-xs text-blue-700 leading-relaxed mb-6">
              点击下方按钮，将生成的代码粘贴到当前对话框中。AI 助手将根据这些源码，一次性为你集成全部功能。
            </p>
            
            <button 
              onClick={handleCopy}
              className={`w-full py-4 rounded-2xl font-bold shadow-xl transition-all flex items-center justify-center gap-2 ${
                copied 
                  ? 'bg-green-500 text-white shadow-green-100' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100'
              }`}
            >
              {copied ? (
                <>
                  <span>✅ 已复制！请在对话框粘贴并发送</span>
                </>
              ) : (
                <>
                  <span>📋 复制集成代码并发给 AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ToolImporter;
