
import { Template } from './types';

// Canvas dimensions (16:9 aspect ratio)
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;

// Helper to create SVG Data URI (Base64 required for PptxGenJS)
const createSvgDataUri = (svg: string) => {
  // Handle Unicode (Chinese characters) for Base64 encoding
  const utf8Bytes = encodeURIComponent(svg.trim()).replace(/%([0-9A-F]{2})/g, (match, p1) => {
    return String.fromCharCode(parseInt(p1, 16));
  });
  return `data:image/svg+xml;base64,${btoa(utf8Bytes)}`;
};

// Custom SVG for Mobile Chat Interface Mockup (Vertical 9:16)
const CHAT_UI_SVG = `
<svg width="540" height="960" viewBox="0 0 540 960" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#F5F7FA;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#E2E8F0;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="540" height="960" fill="url(#bgGrad)"/>
  
  <!-- Header -->
  <rect width="540" height="110" fill="#FFFFFF"/>
  <text x="270" y="75" font-family="sans-serif" font-size="36" font-weight="bold" fill="#1F2937" text-anchor="middle">营销大脑-正式</text>
  <path d="M40 55 L60 75 M40 75 L60 55" stroke="#9CA3AF" stroke-width="4" stroke-linecap="round"/>
  
  <!-- User Msg -->
  <g transform="translate(40, 150)">
    <path d="M0 24 C0 11 11 0 24 0 L436 0 C449 0 460 11 460 24 L460 116 C460 129 449 140 436 140 L24 140 C11 140 0 129 0 116 Z" fill="#DBEAFE"/>
    <text x="30" y="55" font-family="sans-serif" font-size="28" fill="#1F2937">我想查询一下我们区域上个月</text>
    <text x="30" y="100" font-family="sans-serif" font-size="28" fill="#1F2937">数据的各种情况...</text>
  </g>
  
  <!-- Bot Response -->
  <g transform="translate(40, 320)">
    <rect width="460" height="580" rx="24" fill="#FFFFFF" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.05))"/>
    
    <!-- Status -->
    <circle cx="40" cy="50" r="12" fill="#10B981"/>
    <text x="70" y="60" font-family="sans-serif" font-size="24" fill="#6B7280">Agent 执行完成</text>
    
    <!-- Content -->
    <text x="40" y="120" font-family="sans-serif" font-size="28" font-weight="bold" fill="#1F2937">营销大脑 正在识别您的意图</text>
    <text x="40" y="170" font-family="sans-serif" font-size="26" fill="#4B5563">识别到您正在查询【数据分析</text>
    <text x="40" y="210" font-family="sans-serif" font-size="26" fill="#4B5563">报告】，正在安排相关Agent...</text>
    
    <!-- Card -->
    <g transform="translate(30, 280)">
       <rect width="400" height="240" rx="16" stroke="#BFDBFE" stroke-width="2" fill="#F0F9FF"/>
       <text x="30" y="60" font-family="sans-serif" font-size="26" fill="#1F2937">已为您生成2025年8月的</text>
       <text x="30" y="100" font-family="sans-serif" font-size="26" fill="#1F2937">投产分析报告文档</text>
       <text x="30" y="180" font-family="sans-serif" font-size="26" fill="#2563EB" font-weight="bold">点击查看报告详情</text>
    </g>
  </g>
  
  <!-- Avatar -->
  <circle cx="460" cy="850" r="40" fill="#2563EB"/>
</svg>
`;

const CHAT_UI_IMAGE = createSvgDataUri(CHAT_UI_SVG);

// --- Placeholders for Logos and other Images (Data URIs to prevent CORS errors) ---

const PLATFORM_LOGO_URI = createSvgDataUri(`
<svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#f3f4f6" rx="4"/>
  <circle cx="20" cy="20" r="10" fill="#3b82f6"/>
  <text x="65" y="25" font-family="sans-serif" font-size="14" fill="#1f2937" font-weight="bold">Platform</text>
</svg>
`);

const CLIENT_LOGO_DARK_URI = createSvgDataUri(`
<svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#333333" rx="4"/>
  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#ffffff" font-weight="bold">Client Logo</text>
</svg>
`);

const IMG_LANDSCAPE_1_URI = createSvgDataUri(`
<svg width="300" height="180" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g1)" rx="8"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#94a3b8">业务场景示意图</text>
</svg>
`);

const IMG_LANDSCAPE_2_URI = createSvgDataUri(`
<svg width="350" height="200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g2)" rx="8"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#cbd5e1">数据分析看板</text>
</svg>
`);

// Template 2 Logos
const FEISHU_LOGO_URI = createSvgDataUri(`
<svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="transparent"/>
  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#3370ff" font-weight="bold">Feishu</text>
</svg>
`);

const CLIENT_LOGO_RED_URI = createSvgDataUri(`
<svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="transparent"/>
  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#cc0000" font-weight="bold">Client</text>
</svg>
`);

const IMG_VERTICAL_URI = createSvgDataUri(`
<svg width="220" height="390" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#1f2937" rx="12"/>
  <rect x="20" y="20" width="180" height="100" fill="#374151" rx="8"/>
  <rect x="20" y="140" width="180" height="40" fill="#374151" rx="4"/>
  <rect x="20" y="200" width="180" height="40" fill="#374151" rx="4"/>
  <text x="50%" y="80%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#6b7280">移动端界面</text>
</svg>
`);


// --- Template 1: Double Image / Top-Bottom Structure ---
export const TEMPLATE_ONE: Template = {
  id: 'template-1',
  name: '模板 1：横版双图/上下结构',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  backgroundColor: '#000000',
  elements: [
    // --- Brand Group (Centered) ---
    {
      id: 'platform-logo',
      type: 'image',
      x: 350,
      y: 20,
      width: 120,
      height: 40,
      content: PLATFORM_LOGO_URI,
      style: { borderRadius: 8, zIndex: 20 }
    },
    {
      id: 'logo-separator',
      type: 'text',
      x: 470,
      y: 20,
      width: 20,
      height: 40,
      content: "|",
      style: { fontSize: 24, color: '#666', fontWeight: 'normal', textAlign: 'center', zIndex: 20 }
    },
    {
      id: 'client-logo',
      type: 'image',
      x: 490,
      y: 20,
      width: 120,
      height: 40,
      content: CLIENT_LOGO_DARK_URI,
      style: { borderRadius: 4, zIndex: 20, borderColor: '#444', borderWidth: 1 }
    },
    
    // --- Main Title Area ---
    {
      id: 'main-title',
      type: 'text',
      x: 180,
      y: 80,
      width: 600,
      height: 60,
      content: "AI + 疫苗信号监测",
      style: { fontSize: 48, color: '#3b82f6', fontWeight: 'bold', textAlign: 'center' }
    },
    {
      id: 'sub-title',
      type: 'text',
      x: 180,
      y: 140,
      width: 600,
      height: 40,
      content: "康希诺生物用 AI 守护每一针的安心",
      style: { fontSize: 28, color: '#ffffff', fontWeight: 'bold', textAlign: 'center' }
    },

    // --- Left Side: Boxes ---
    {
      id: 'box-1',
      type: 'shape',
      x: 50,
      y: 240,
      width: 250,
      height: 50,
      content: '',
      style: { borderColor: '#555555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-1',
      type: 'text',
      x: 50,
      y: 250,
      width: 250,
      height: 30,
      content: "全链路覆盖",
      style: { fontSize: 20, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },

    {
      id: 'box-2',
      type: 'shape',
      x: 50,
      y: 300,
      width: 250,
      height: 50,
      content: '',
      style: { borderColor: '#555555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-2',
      type: 'text',
      x: 50,
      y: 310,
      width: 250,
      height: 30,
      content: "信号监测降本增效",
      style: { fontSize: 20, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },

    {
      id: 'box-3',
      type: 'shape',
      x: 50,
      y: 360,
      width: 250,
      height: 50,
      content: '',
      style: { borderColor: '#555555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-3',
      type: 'text',
      x: 50,
      y: 370,
      width: 250,
      height: 30,
      content: "适配多国标准",
      style: { fontSize: 20, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },

    // --- Left Side: Metrics ---
    {
      id: 'metric-label-1',
      type: 'text',
      x: 50,
      y: 430,
      width: 120,
      height: 30,
      content: "信号监测效率提升",
      style: { fontSize: 14, color: '#dddddd', textAlign: 'left' }
    },
    {
      id: 'metric-val-1',
      type: 'text',
      x: 50,
      y: 460,
      width: 120,
      height: 60,
      content: "80%",
      style: { fontSize: 45, color: '#3b82f6', fontWeight: 'bold', textAlign: 'left' }
    },
    {
      id: 'metric-label-2',
      type: 'text',
      x: 180,
      y: 430,
      width: 120,
      height: 30,
      content: "人力成本下降",
      style: { fontSize: 14, color: '#dddddd', textAlign: 'left' }
    },
    {
      id: 'metric-val-2',
      type: 'text',
      x: 180,
      y: 460,
      width: 120,
      height: 60,
      content: "50%",
      style: { fontSize: 45, color: '#3b82f6', fontWeight: 'bold', textAlign: 'left' }
    },

    // --- Right Side: Images & Labels ---
    
    // Image 1
    {
      id: 'img-1',
      type: 'image',
      x: 450,
      y: 220,
      width: 300,
      height: 180,
      content: IMG_LANDSCAPE_1_URI,
      style: { borderRadius: 8, borderColor: '#333', borderWidth: 1, zIndex: 1 }
    },
    {
      id: 'label-1',
      type: 'text',
      x: 430,
      y: 250,
      width: 140,
      height: 40,
      content: "药物警戒小助手",
      style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 2 }
    },

    // Image 2
    {
      id: 'img-2',
      type: 'image',
      x: 550,
      y: 320,
      width: 350,
      height: 200,
      content: IMG_LANDSCAPE_2_URI,
      style: { borderRadius: 8, borderColor: '#333', borderWidth: 1, zIndex: 3 }
    },
    {
      id: 'label-2',
      type: 'text',
      x: 750,
      y: 490,
      width: 140,
      height: 40,
      content: "一键生成分析报告",
      style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 4 }
    }
  ]
};

// --- Template 2: Single Image / Left-Center-Right Structure ---
export const TEMPLATE_TWO: Template = {
  id: 'template-2',
  name: '模板 2：竖版单图/左中右结构',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  backgroundColor: '#000000',
  elements: [
    // --- Brand Group (Top Left) ---
    {
      id: 'platform-logo',
      type: 'image',
      x: 60,
      y: 40,
      width: 120,
      height: 40,
      content: FEISHU_LOGO_URI, 
      style: { borderRadius: 0, zIndex: 20 }
    },
    {
      id: 'logo-separator',
      type: 'text',
      x: 190,
      y: 40,
      width: 20,
      height: 40,
      content: "|",
      style: { fontSize: 24, color: '#666', fontWeight: 'normal', textAlign: 'center', zIndex: 20 }
    },
    {
      id: 'client-logo',
      type: 'image',
      x: 220,
      y: 40,
      width: 120,
      height: 40,
      content: CLIENT_LOGO_RED_URI, 
      style: { borderRadius: 4, zIndex: 20, borderColor: '#444', borderWidth: 0 }
    },

    // --- Left Column: Titles ---
    {
      id: 'main-title',
      type: 'text',
      x: 60,
      y: 140,
      width: 330,
      height: 70,
      content: "正大天晴营销大脑",
      style: { fontSize: 40, color: '#3b82f6', fontWeight: 'bold', textAlign: 'left' } 
    },
    {
      id: 'sub-title',
      type: 'text',
      x: 60,
      y: 210,
      width: 330,
      height: 50,
      content: "为蚁群搭建神经中枢",
      style: { fontSize: 30, color: '#ffffff', fontWeight: 'bold', textAlign: 'left' } 
    },

    // --- Left Column: Features (Buttons) ---
    {
      id: 'box-1',
      type: 'shape',
      x: 60,
      y: 290,
      width: 280,
      height: 50,
      content: '',
      style: { borderColor: '#555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-1',
      type: 'text',
      x: 60,
      y: 300,
      width: 280,
      height: 30,
      content: "辅助计划管理",
      style: { fontSize: 22, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },
    {
      id: 'box-2',
      type: 'shape',
      x: 60,
      y: 360,
      width: 280,
      height: 50,
      content: '',
      style: { borderColor: '#555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-2',
      type: 'text',
      x: 60,
      y: 370,
      width: 280,
      height: 30,
      content: "推送产品资料",
      style: { fontSize: 22, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },
    {
      id: 'box-3',
      type: 'shape',
      x: 60,
      y: 430,
      width: 280,
      height: 50,
      content: '',
      style: { borderColor: '#555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-3',
      type: 'text',
      x: 60,
      y: 440,
      width: 280,
      height: 30,
      content: "智能拜访总结",
      style: { fontSize: 22, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },

    // --- Center Column: Phone Image & Label ---
    {
      id: 'label-1',
      type: 'text',
      x: 400,
      y: 40,
      width: 260,
      height: 40,
      content: "“营销大脑” 自动管理业务数据",
      style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 4 }
    },
    {
      id: 'img-1',
      type: 'image',
      x: 410,
      y: 90,
      width: 240,
      height: 426,
      content: CHAT_UI_IMAGE,
      style: { borderRadius: 16, borderColor: '#333', borderWidth: 0, zIndex: 10 }
    },

    // --- Right Column: Metrics ---
    {
      id: 'metric-box-1',
      type: 'shape',
      x: 720,
      y: 160,
      width: 180,
      height: 100,
      content: '',
      style: { borderColor: '#3b82f6', borderWidth: 1, borderRadius: 8, backgroundColor: '#0a1020' }
    },
    {
      id: 'metric-val-1',
      type: 'text',
      x: 720,
      y: 170,
      width: 180,
      height: 50,
      content: "30+",
      style: { fontSize: 45, color: '#3b82f6', fontWeight: 'bold', textAlign: 'center' }
    },
    {
      id: 'metric-label-1',
      type: 'text',
      x: 720,
      y: 225,
      width: 180,
      height: 30,
      content: "业务 Agent 数量",
      style: { fontSize: 16, color: '#dddddd', textAlign: 'center' }
    },

    {
      id: 'metric-box-2',
      type: 'shape',
      x: 720,
      y: 290,
      width: 180,
      height: 100,
      content: '',
      style: { borderColor: '#3b82f6', borderWidth: 1, borderRadius: 8, backgroundColor: '#0a1020' }
    },
    {
      id: 'metric-val-2',
      type: 'text',
      x: 720,
      y: 300,
      width: 180,
      height: 50,
      content: "30秒",
      style: { fontSize: 45, color: '#3b82f6', fontWeight: 'bold', textAlign: 'center' }
    },
    {
      id: 'metric-label-2',
      type: 'text',
      x: 720,
      y: 355,
      width: 180,
      height: 30,
      content: "语音录入跟进记录",
      style: { fontSize: 16, color: '#dddddd', textAlign: 'center' }
    },
  ]
};

// --- Template 3: Vertical Dual Image / Left-Right Structure ---
export const TEMPLATE_THREE: Template = {
  id: 'template-3',
  name: '模板 3：竖版双图/左右结构',
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  backgroundColor: '#000000',
  elements: [
    // --- Brand Group (Top Left) ---
    {
      id: 'platform-logo',
      type: 'image',
      x: 60,
      y: 40,
      width: 120,
      height: 40,
      content: FEISHU_LOGO_URI, 
      style: { borderRadius: 0, zIndex: 20 }
    },
    {
      id: 'logo-separator',
      type: 'text',
      x: 190,
      y: 40,
      width: 20,
      height: 40,
      content: "|",
      style: { fontSize: 24, color: '#666', fontWeight: 'normal', textAlign: 'center', zIndex: 20 }
    },
    {
      id: 'client-logo',
      type: 'image',
      x: 220,
      y: 40,
      width: 120,
      height: 40,
      content: CLIENT_LOGO_RED_URI, 
      style: { borderRadius: 4, zIndex: 20, borderColor: '#444', borderWidth: 0 }
    },

    // --- Left Column: Text Content ---
    {
      id: 'main-title',
      type: 'text',
      x: 60,
      y: 120,
      width: 350,
      height: 60,
      content: "重点客户建联",
      style: { fontSize: 40, color: '#3b82f6', fontWeight: 'bold', textAlign: 'left' } 
    },
    {
      id: 'sub-title',
      type: 'text',
      x: 60,
      y: 180,
      width: 350,
      height: 40,
      content: "让销售少花时间 '搜索' 多花时间 '行动'",
      style: { fontSize: 24, color: '#ffffff', fontWeight: 'bold', textAlign: 'left' } 
    },

    // Features (Buttons)
    {
      id: 'box-1',
      type: 'shape',
      x: 60,
      y: 250,
      width: 280,
      height: 50,
      content: '',
      style: { borderColor: '#555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-1',
      type: 'text',
      x: 60,
      y: 260,
      width: 280,
      height: 30,
      content: "手动搜索",
      style: { fontSize: 20, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },
    {
      id: 'box-2',
      type: 'shape',
      x: 60,
      y: 310,
      width: 280,
      height: 50,
      content: '',
      style: { borderColor: '#555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-2',
      type: 'text',
      x: 60,
      y: 320,
      width: 280,
      height: 30,
      content: "策略直出",
      style: { fontSize: 20, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },
    {
      id: 'box-3',
      type: 'shape',
      x: 60,
      y: 370,
      width: 280,
      height: 50,
      content: '',
      style: { borderColor: '#555', borderWidth: 1, borderRadius: 8, backgroundColor: 'transparent' }
    },
    {
      id: 'text-box-3',
      type: 'text',
      x: 60,
      y: 380,
      width: 280,
      height: 30,
      content: "AI 智能匹配",
      style: { fontSize: 20, color: '#cccccc', textAlign: 'center', fontWeight: 'bold' }
    },

    // Metrics (Bottom Left)
    {
      id: 'metric-label-1',
      type: 'text',
      x: 60,
      y: 450,
      width: 120,
      height: 30,
      content: "搜索效率",
      style: { fontSize: 14, color: '#dddddd', textAlign: 'left' }
    },
    {
      id: 'metric-val-1',
      type: 'text',
      x: 60,
      y: 480,
      width: 120,
      height: 50,
      content: "↑ 200%",
      style: { fontSize: 36, color: '#3b82f6', fontWeight: 'bold', textAlign: 'left' }
    },
    {
      id: 'metric-label-2',
      type: 'text',
      x: 190,
      y: 450,
      width: 120,
      height: 30,
      content: "线索转化率",
      style: { fontSize: 14, color: '#dddddd', textAlign: 'left' }
    },
    {
      id: 'metric-val-2',
      type: 'text',
      x: 190,
      y: 480,
      width: 120,
      height: 50,
      content: "↑ 50%",
      style: { fontSize: 36, color: '#3b82f6', fontWeight: 'bold', textAlign: 'left' }
    },

    // --- Right Column: Two Vertical Images ---
    // Image 1
    {
      id: 'img-1',
      type: 'image',
      x: 460,
      y: 80,
      width: 220,
      height: 390,
      content: CHAT_UI_IMAGE,
      style: { borderRadius: 12, borderColor: '#333', borderWidth: 1, zIndex: 10 }
    },
    {
      id: 'label-1',
      type: 'text',
      x: 460,
      y: 480,
      width: 220,
      height: 30,
      content: "移动端交互",
      style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 11 }
    },

    // Image 2
    {
      id: 'img-2',
      type: 'image',
      x: 700,
      y: 80,
      width: 220,
      height: 390,
      content: IMG_VERTICAL_URI,
      style: { borderRadius: 12, borderColor: '#333', borderWidth: 1, zIndex: 10 }
    },
    {
      id: 'label-2',
      type: 'text',
      x: 700,
      y: 480,
      width: 220,
      height: 30,
      content: "资源匹配报告",
      style: { fontSize: 16, color: '#ffffff', backgroundColor: '#3b82f6', textAlign: 'center', borderRadius: 4, zIndex: 11 }
    },
  ]
};

export const PPT_TEMPLATES = [TEMPLATE_ONE, TEMPLATE_TWO, TEMPLATE_THREE];
