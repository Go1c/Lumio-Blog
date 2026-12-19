import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { activeLocale, localePath, type SiteConfig } from '@opennote/core';
import { UMAMI_SCRIPT } from '@opennote/ui/ssg';

export type LightingLang = 'en' | 'zh' | 'ja' | 'ko';

interface PresetLocaleMeta {
  name: string;
  tagline: string;
  useCases: string[];
  designNotes: string;
}

interface LightingPreset {
  index: number;
  key: string;
  slug: string;
  fileSlug: string;
  nameEn: string;
  nameZh: string;
  cardEnFile: string;
  cardZhFile: string;
  params: {
    sunColor: string;
    sunAzimuthDeg: number;
    sunElevationDeg: number;
    sunIntensity: number;
    ambientColor: string;
    groundColor: string;
    ambientIntensity: number;
    fogColor: string;
    fogDensity: number;
    exposure: number;
    bloomStrength: number;
    skyZenith: string;
    skyHorizon: string;
    skyLuminance: number;
    cloudCover: number;
    discLight: number;
    lampIntensity: number;
    neon: number;
    rain: number;
    snow: number;
    moon: number;
    lightShafts: number;
    saturation: number;
    shadowTint: string;
    lampColor: string;
    filmGrain: number;
  };
  locales: Record<LightingLang, PresetLocaleMeta>;
  prompts: {
    image: Record<LightingLang, string>;
    coding: Record<LightingLang, string>;
    lightingOnly: Record<LightingLang, string>;
  };
}

export interface LightingCatalog {
  project: string;
  version: string;
  scene: string;
  license: string;
  defaultCompare: [string, string];
  presets: LightingPreset[];
}

type UiDict = Record<string, string>;

const UI_STRINGS: Record<LightingLang, UiDict> = {
  en: {
    siteName: 'LUMIO · LIGHTING',
    navBlog: 'Blog',
    navWiki: 'Wiki',
    navLab: 'Lighting Lab',
    soundOff: 'Sound',
    soundOn: 'Sound On',
    navArticle: 'Technical Study',
    navLumio: 'Lumio Games',
    navStudio: 'Creator Studio',
    modeVideo: '10-Mood Reel',
    videoPause: '⏸ Pause',
    videoPlay: '▶ Play',
    hubTitle: 'Lumio Creator Studio',
    hubTagline: 'Build & ship playable web games',
    hubDesc: 'Built a Three.js or AI prototype with these presets? Host WebGL & H5 games free on Lumio Games with built-in cloud saves and leaderboards.',
    hubChipArticle: '📖 Deep Dive',
    hubChipWiki: '📘 Publishing Wiki',
    hubChipCommunity: '💬 Discord',
    hubChipSubscribe: '🔔 Updates',
    hubEnterStudio: 'Open Creator Studio →',
    promptAnchorBtn: 'AI Prompts ↓',
    navDownloads: 'Downloads',
    navGithub: 'GitHub',
    funnelStripCopy: 'Built by Lumio Games — free WebGL & H5 game hosting with cloud saves & leaderboard SDK.',
    funnelStripStudio: 'Ship Your Game Free →',
    funnelStripWiki: '20-Platform Wiki',
    funnelStripCommunity: 'Join Discord',
    ctaKicker: 'BUILT BY LUMIO GAMES · FREE WEBGL HOSTING',
    ctaTitle: 'Building a Three.js or AI-generated web game? Ship it free on Lumio Games.',
    ctaDesc: 'Publish H5 and WebGL games with zero server setup, instant browser play, plus free cloud saves and leaderboards via our SDK.',
    ctaStudioBtn: 'Open Creator Studio →',
    ctaArticleBtn: 'Read Technical Breakdown',
    ctaWikiBtn: '20-Platform Publishing Wiki',
    ctaCommunityBtn: 'Join Discord',
    ecoSeriesKicker: 'SERIES ROADMAP · GROWING TO 30–50 MOODS',
    ecoSeriesTitle: 'Coming Next: Sky & Fog, then PBR Materials',
    ecoSeriesDesc: 'We are expanding LUMIO · LIGHTING into an evergreen game art reference library on the exact same controlled scene framework. Subscribe to the blog or follow new drops.',
    ecoSubscribeBtn: 'Subscribe to Updates',
    ecoAllPostsBtn: 'Browse Engineering Blog',
    ecoPlatformKicker: 'LUMIO GAMES ECOSYSTEM',
    ecoPlatformTitle: 'Tools & Publishing Docs for Web & AI Game Devs',
    ecoPlatformDesc: 'Everything we build and document while shipping commercial-grade browser games with AI coding workflows.',
    ecoLink1Title: 'Lumio Games Creator Studio',
    ecoLink1Sub: 'Free WebGL / H5 hosting & instant play',
    ecoLink2Title: 'Vibe Games: All You Need Wiki',
    ecoLink2Sub: 'Open 20-platform web game publishing guide',
    ecoLink3Title: 'One Scene, Ten Moods (Full Study)',
    ecoLink3Sub: 'Sun angle, hemisphere fill, FogExp2 & ACES math',
    kicker: 'STUDY 01 / SEA BREEZE TEAHOUSE · FIXED CAMERA · IDENTICAL GEOMETRY & PBR',
    h1: 'One Scene. Ten Moods.',
    subtitle: 'A procedural Three.js lighting reference for game artists, technical artists, and AI workflows. Same street, same materials, ten complete moods.',
    modeCompare: 'A / B Compare',
    modeSingle: 'Single Study',
    modeLive: 'Live Tuning (WebGL)',
    leftSlot: 'Left',
    rightSlot: 'Right',
    swap: 'Swap',
    copyShare: 'Share Link',
    thumbHint: 'Click a plate or press keys 1–0 (← / → to step)',
    plateLabel: 'PLATE',
    tunedBadge: 'CUSTOM TUNED',
    useCasesHeading: 'Recommended Game Scenes',
    designHeading: 'Lighting Design Notes',
    measuredBadge: 'MEASURED THREE.JS PARAMETERS',
    copyPresetJson: 'Copy JSON',
    downloadPresetJson: 'Download Preset JSON',
    downloadCardBtn: 'Download 900×1200 Card',
    copyHexHint: 'Click to copy HEX',
    pSunColor: 'Sunlight',
    pAmbientColor: 'Ambient Sky',
    pGroundColor: 'Ground Bounce',
    pFogColor: 'Fog Color',
    pSkyZenith: 'Sky Zenith',
    pSkyHorizon: 'Sky Horizon',
    pShadowTint: 'Shadow Tint',
    pSunAzimuth: 'Sun Azimuth',
    pSunElevation: 'Sun Elevation',
    pAzEl: 'Azimuth / Elevation',
    pSunIntensity: 'Sun Intensity',
    pAmbientIntensity: 'Ambient Intensity',
    pFogDensity: 'Fog Density',
    pExposure: 'Exposure (ACES)',
    pBloom: 'Bloom Strength',
    pLampIntensity: 'Practical Lamps',
    pSaturation: 'Saturation',
    pFilmGrain: 'Film Grain',
    pCloudCover: 'Cloud Cover',
    pWeatherFlags: 'Weather / Accents',
    promptsTitle: 'AI Prompt Library',
    promptsSubtitle: 'Copy-ready prompts derived strictly from the measured Three.js preset JSON above.',
    disclaimerText: 'Fact check: Every scene render on this page is generated in real time by procedural Three.js / WebGL 2 — not by an AI image generator. The prompts below are curated generative & coding references derived from the exact measured lighting parameters.',
    tabLightingOnly: 'Lighting Only Prompt',
    tabRecommended: 'Recommended',
    tabImage: 'AI Image Prompt',
    tabCoding: 'AI Coding Prompt',
    promptDescLightingOnly: 'Describes lighting, atmosphere, and color grading only — keeps your original composition, geometry, camera, and material identities untouched.',
    promptDescImage: 'Full lighting & optical cue prompt for image generation models (direction, color temp, shadows, reflections, aerial perspective).',
    promptDescCoding: 'For Codex, Claude Code, Cursor, and Antigravity — exact JSON parameters and Three.js implementation notes.',
    currentLangLabel: 'English',
    copyPrompt: 'Copy Prompt',
    downloadsTitle: 'Downloads & Offline Kit',
    downloadsSubtitle: 'Every card, raw JSON preset, prompt catalog, and zero-dependency offline HTML.',
    dlCardKicker: 'SINGLE PLATE · PNG',
    dlCardTitle: 'Current 900×1200 Card',
    dlCardDesc: 'Archival warm-paper specimen card for the active preset (supports custom tuned lighting & all 4 languages).',
    dlZipKicker: 'ALL 10 PLATES · ZIP',
    dlZipTitle: '10 HD Cards Archive',
    dlZipDesc: 'Complete set of ten 900×1200 print-ready PNG cards in English (14.0 MB) and Chinese (13.9 MB).',
    dlJsonKicker: 'RAW DATA · JSON',
    dlJsonTitle: 'Complete Parameter JSON',
    dlJsonDesc: 'All 10 lighting presets with exact 26-field Three.js parameters plus the 4-language AI prompt catalog.',
    dlPresetKicker: 'ACTIVE MOOD · JSON',
    dlPresetTitle: 'Current Preset JSON',
    dlPresetDesc: 'Export just the currently selected (or live-tuned) preset as a clean standalone JSON file.',
    dlHtmlKicker: 'ZERO SERVER · OFFLINE HTML',
    dlHtmlTitle: 'Offline Standalone HTML',
    dlHtmlDesc: 'Self-contained ~785 KB WebGL 2 file with embedded Three.js r187. Double-click locally without internet.',
    dlBtnEnZip: 'EN ZIP (14 MB)',
    dlBtnZhZip: 'ZH ZIP (14 MB)',
    dlBtnEnJson: 'EN JSON',
    dlBtnZhJson: 'ZH JSON',
    dlBtnPromptsJson: 'Prompts JSON',
    dlBtnEnHtml: 'EN Offline HTML',
    dlBtnZhHtml: 'ZH Offline HTML',
    tuningTitle: 'Live Three.js Light Console',
    resetPreset: 'Reset to Preset',
    copyTunedJson: 'Copy Tuned JSON',
    exportTunedCard: 'Export Tuned 900×1200 PNG',
    loadingEngineTitle: 'Loading Three.js Procedural Scene…',
    loadingEngineDesc: 'Initializing WebGL 2 renderer, shadow maps, puddle reflections, and 5-pass HDR bloom on demand.',
    webglUnavailableTitle: 'WebGL 2 Unavailable on This Browser',
    webglUnavailableDesc: 'Live Tuning requires WebGL 2 acceleration. Static high-res previews, A/B comparison, HEX/JSON copying, AI prompts, and PNG card exports remain 100% functional.',
    webglFallbackBanner: 'WebGL 2 is not available in this browser — Live Tuning is paused, while all 10 high-resolution previews, A/B slider comparison, parameters, AI prompts, and downloads work normally.',
    catalogueTitle: 'All 10 Lighting Presets at a Glance',
    catalogueSubtitle: 'Click any row to inspect on stage. Full measured parameters and prompts are pre-rendered below for search and AI reference.',
    colMood: 'Mood',
    colPalette: 'Palette',
    colSun: 'Sun (Az / El / Int)',
    colAmbient: 'Ambient',
    colFog: 'Fog Density',
    colPost: 'Exp / Bloom',
    colScene: 'Best Fit',
    archiveSummary: 'Expand Full 10-Preset Reference Archive & All 30 AI Prompts (Static Text Index)',
    footerNote: 'LUMIO · LIGHTING — Open-source MIT lighting study by Lumio Games. Built with Three.js r187.',
    copied: 'Copied to clipboard',
    copiedShort: 'copied',
    copyFailed: 'Copy failed — please copy manually',
    shareLinkCopied: 'Shareable preset link copied',
    promptCopied: 'Prompt copied to clipboard',
    jsonCopied: 'Preset JSON copied',
    jsonDownloaded: 'Preset JSON downloaded',
    cardExported: 'Exported 900×1200 PNG card',
    resetDone: 'Restored original preset values',
    metaTitle: 'LUMIO · LIGHTING — One Scene. Ten Moods. | Three.js Lighting Reference & AI Prompts',
    metaDesc: 'Interactive Three.js lighting reference: 10 moods on one identical street scene with A/B comparison slider, real-time WebGL tuning, exact JSON parameters, and copy-ready AI Image, Coding & Lighting-Only prompts.',
  },
  zh: {
    siteName: 'LUMIO · LIGHTING',
    navBlog: '技术博客',
    navWiki: '知识库',
    navLab: '光影实验',
    soundOff: '氛围音乐',
    soundOn: '音乐开',
    navArticle: '原理解析',
    navLumio: 'Lumio 官网',
    navStudio: '创作中心',
    modeVideo: '10 种光影连播',
    videoPause: '⏸ 暂停连播',
    videoPlay: '▶ 继续连播',
    hubTitle: 'Lumio 创作中心',
    hubTagline: '一起做出好玩的游戏',
    hubDesc: '用这套 Three.js 光照做好了原型？直接来 Lumio Games 免费托管 WebGL / H5 游戏，内置云存档与排行榜 SDK。',
    hubChipArticle: '📖 原理解析',
    hubChipWiki: '📘 发行知识库',
    hubChipCommunity: '💬 开发者社群',
    hubChipSubscribe: '🔔 订阅更新',
    hubEnterStudio: '进入创作中心 →',
    promptAnchorBtn: 'AI 提示词 ↓',
    navDownloads: '下载资源',
    navGithub: 'GitHub',
    funnelStripCopy: 'Lumio Games 开源出品 · 免费托管你的 Three.js / WebGL 网页游戏（内置云存档与排行榜 SDK）',
    funnelStripStudio: '免费发布游戏 →',
    funnelStripWiki: '20 平台发行 Wiki',
    funnelStripCommunity: '开发者社群',
    ctaKicker: 'LUMIO GAMES 出品 · 免费 WEBGL 游戏托管',
    ctaTitle: '照着这套参数做好了 Three.js 或 AI 游戏？来 Lumio Games 免费托管、一键秒玩。',
    ctaDesc: '零服务器部署 H5 与 WebGL 网页游戏，内置免费云存档、排行榜 SDK，并配套 20 平台全球发行公开知识库。',
    ctaStudioBtn: '进入创作中心 →',
    ctaArticleBtn: '阅读技术原理复盘',
    ctaWikiBtn: '20 平台游戏发行知识库',
    ctaCommunityBtn: '加入开发者社群',
    ecoSeriesKicker: '系列持续更新 · 目标 30–50 组光照参考库',
    ecoSeriesTitle: '下期预告：天空与雾、PBR 材质专题',
    ecoSeriesDesc: '我们会沿着同一套控制变量框架继续做「天空与雾」「材质与粗糙度」，把这套光照参考库从 10 组持续扩充到 30–50 组，欢迎订阅博客更新。',
    ecoSubscribeBtn: '订阅专题更新',
    ecoAllPostsBtn: '浏览全部技术文章',
    ecoPlatformKicker: 'LUMIO GAMES 开发者生态',
    ecoPlatformTitle: '网页游戏与 AI 游戏研发工具及发行手册',
    ecoPlatformDesc: '围绕高质量网页游戏和 AI Coding 研发工作流沉淀的免费平台、开源工具与公开知识库。',
    ecoLink1Title: 'Lumio Games 创作中心（lumiogames.cn）',
    ecoLink1Sub: '免费 H5 / WebGL 托管与上线秒玩',
    ecoLink2Title: 'Vibe Games: All You Need 公开知识库',
    ecoLink2Sub: '全球 20 平台网页与小游戏发行实操指南',
    ecoLink3Title: '《同一条街，换了 10 种光照，游戏画面能差多少？》',
    ecoLink3Sub: '太阳仰角、暗部环境色、指数雾与 ACES 原理拆解',
    kicker: '专题 01 / 海风茶室 · 固定机位 · 相同几何模型与 PBR 材质',
    h1: '同一条街，十种光影。',
    subtitle: '面向游戏美术、技术美术与 AI 工作流的程序化 Three.js 光照参考工具。同一条海边老街，十套完整光影配方。',
    modeCompare: '左右对比',
    modeSingle: '单图细看',
    modeLive: '实时调光 (WebGL)',
    leftSlot: '左侧',
    rightSlot: '右侧',
    swap: '互换',
    copyShare: '复制分享链接',
    thumbHint: '点击缩略图，或按键盘数字键 1–0（← / → 切换）',
    plateLabel: '图版',
    tunedBadge: '已实时调光',
    useCasesHeading: '推荐使用场景',
    designHeading: '光照设计思路',
    measuredBadge: '实测 THREE.JS 渲染参数',
    copyPresetJson: '复制 JSON',
    downloadPresetJson: '下载当前预设 JSON',
    downloadCardBtn: '下载 900×1200 卡片',
    copyHexHint: '点击复制色号',
    pSunColor: '太阳光色',
    pAmbientColor: '天光环境色',
    pGroundColor: '地面反光色',
    pFogColor: '雾色',
    pSkyZenith: '天顶色',
    pSkyHorizon: '地平线色',
    pShadowTint: '暗部偏色',
    pSunAzimuth: '太阳方位角',
    pSunElevation: '太阳仰角',
    pAzEl: '方位角 / 仰角',
    pSunIntensity: '太阳强度',
    pAmbientIntensity: '环境光强度',
    pFogDensity: '指数雾密度',
    pExposure: '曝光 (ACES)',
    pBloom: 'Bloom 强度',
    pLampIntensity: '街灯强度',
    pSaturation: '饱和度',
    pFilmGrain: '胶片颗粒',
    pCloudCover: '云量',
    pWeatherFlags: '天气 / 点缀',
    promptsTitle: 'AI 提示词库',
    promptsSubtitle: '严格基于上方实测 JSON 参数编写，三类提示词均支持英文与中文一键复制。',
    disclaimerText: '事实说明：页面中所有场景画面均为程序化 Three.js / WebGL 2 实时渲染产出，并非由 AI 绘图生成。下方提示词是根据实测渲染参数整理的参考描述，方便用于 AI 绘图、AI 编程复现或纯光照迁移。',
    tabLightingOnly: '纯光照提示词',
    tabRecommended: '推荐收藏',
    tabImage: 'AI 绘图提示词',
    tabCoding: 'AI 编程提示词',
    promptDescLightingOnly: '只描述光照、天气与后期调色，不限定建筑人物，可直接迁移到你自己的画面或游戏场景。',
    promptDescImage: '适用于 AI 绘图模型，完整交代光源方向、色温、阴影、环境色、空气透视与湿面反射。',
    promptDescCoding: '适用于 Codex、Claude Code、Cursor、Antigravity 等编程 Agent，内置精确 JSON 数值与 Three.js 实现要点。',
    currentLangLabel: '简体中文',
    copyPrompt: '复制提示词',
    downloadsTitle: '资源与离线包下载',
    downloadsSubtitle: '单张卡片、10 张高清合集、完整 JSON 参数、提示词库与免服务器离线 HTML。',
    dlCardKicker: '单张图版 · PNG',
    dlCardTitle: '当前场景 900×1200 卡片',
    dlCardDesc: '暖白纸张质感参数卡，支持当前所选语言及实时调光后的自定义画面直接导出。',
    dlZipKicker: '全套 10 张 · ZIP',
    dlZipTitle: '10 张高清卡片合集',
    dlZipDesc: '包含 10 张 900×1200 原生高清 PNG 卡片，提供中文版（13.9 MB）与英文版（14.0 MB）。',
    dlJsonKicker: '完整数值 · JSON',
    dlJsonTitle: '完整 JSON 参数与提示词',
    dlJsonDesc: '全部 10 组预设的 26 项精确渲染数值，外加四语 AI 提示词合集。',
    dlPresetKicker: '当前预设 · JSON',
    dlPresetTitle: '当前预设独立参数',
    dlPresetDesc: '将当前选中（或实时调光修改后）的单组光照参数导出为轻量 JSON 文件。',
    dlHtmlKicker: '零依赖 · 离线 HTML',
    dlHtmlTitle: '可离线运行独立 HTML',
    dlHtmlDesc: '内置 Three.js r187 的单文件（约 785 KB），无需联网和本地服务器，双击即可运行。',
    dlBtnEnZip: '英文合集 ZIP (14 MB)',
    dlBtnZhZip: '中文合集 ZIP (14 MB)',
    dlBtnEnJson: '英文 JSON',
    dlBtnZhJson: '中文 JSON',
    dlBtnPromptsJson: '提示词库 JSON',
    dlBtnEnHtml: '英文离线 HTML',
    dlBtnZhHtml: '中文离线 HTML',
    tuningTitle: 'Three.js 实时调光台',
    resetPreset: '恢复原始预设',
    copyTunedJson: '复制当前调光 JSON',
    exportTunedCard: '导出调光后 900×1200 PNG',
    loadingEngineTitle: '正在按需加载 Three.js 场景引擎…',
    loadingEngineDesc: '正在初始化 WebGL 2 渲染器、阴影贴图、水洼反射与五级 HDR Bloom 后期管线。',
    webglUnavailableTitle: '当前浏览器不支持 WebGL 2',
    webglUnavailableDesc: '实时调光需要 WebGL 2 加速。你仍可完整浏览 10 组高清预览图、拖动左右对比、复制色号与提示词并下载卡片。',
    webglFallbackBanner: '检测到当前浏览器未开启或不支持 WebGL 2：实时调光已自动降级，其余 10 组高清对比、参数色号复制、AI 提示词与卡片下载均可正常使用。',
    catalogueTitle: '10 组光照参数速查总表',
    catalogueSubtitle: '点击任意一行即可在上方舞台查看；下方保留完整静态参数与提示词索引，便于检索与归档。',
    colMood: '光照方案',
    colPalette: '主色票',
    colSun: '太阳 (方位/仰角/强度)',
    colAmbient: '环境光',
    colFog: '指数雾',
    colPost: '曝光 / Bloom',
    colScene: '典型适用场景',
    archiveSummary: '展开查看全部 10 组完整参数与 30 条 AI 提示词归档（静态索引）',
    footerNote: 'LUMIO · LIGHTING — Lumio Games 开源（MIT）游戏光照参考专题，基于 Three.js r187 构建。',
    copied: '已复制到剪贴板',
    copiedShort: '已复制',
    copyFailed: '复制失败，请手动选中复制',
    shareLinkCopied: '已复制当前预设分享链接',
    promptCopied: '提示词已复制',
    jsonCopied: '当前预设 JSON 已复制',
    jsonDownloaded: '已下载当前预设 JSON',
    cardExported: '已导出 900×1200 PNG 卡片',
    resetDone: '已恢复原始预设参数',
    metaTitle: 'LUMIO · LIGHTING — 同一条街，十种光影 | Three.js 光照参考专题与 AI 提示词',
    metaDesc: '专业游戏美术 Three.js 光照参考工具：同一条程序化海滨街道的 10 种完整光影预设，支持左右滑块对比、实时 WebGL 调光、HEX 色号复制、三类 AI 提示词与离线包下载。',
  },
  ja: {
    siteName: 'LUMIO · LIGHTING',
    navBlog: '技術ブログ',
    navWiki: 'ナレッジWiki',
    navLab: 'ライティング実験',
    soundOff: 'BGM',
    soundOn: 'BGM オン',
    navArticle: '解説記事',
    navLumio: 'Lumio Games',
    navStudio: 'スタジオ',
    modeVideo: '10種連続再生',
    videoPause: '⏸ 一時停止',
    videoPlay: '▶ 再生',
    hubTitle: 'Lumio クリエイタースタジオ',
    hubTagline: '面白い Web ゲームをすぐ公開',
    hubDesc: 'この Three.js プリセットで作った WebGL / H5 ゲームをサーバー不要で無料配信。クラウドセーブ・ランキング SDK も標準搭載。',
    hubChipArticle: '📖 技術解説',
    hubChipWiki: '📘 20媒体Wiki',
    hubChipCommunity: '💬 Discord',
    hubChipSubscribe: '🔔 更新購読',
    hubEnterStudio: 'スタジオを開く →',
    promptAnchorBtn: 'AI プロンプト ↓',
    navDownloads: 'ダウンロード',
    navGithub: 'GitHub',
    funnelStripCopy: 'Lumio Games 制作 · WebGL / H5 ゲーム無料ホスティング＆クラウドセーブ・ランキング SDK',
    funnelStripStudio: '無料でゲームを公開 →',
    funnelStripWiki: '20プラットフォーム Wiki',
    funnelStripCommunity: 'Discord 参加',
    ctaKicker: 'LUMIO GAMES · 無料 WEBGL ホスティング',
    ctaTitle: 'このプリセットで Three.js や AI ゲームを作ったら、Lumio Games で無料公開。',
    ctaDesc: 'サーバー不要で H5 / WebGL ゲームを即公開。クラウドセーブ・ランキング SDK と 20 プラットフォーム公開ナレッジベースを無料提供しています。',
    ctaStudioBtn: 'クリエイタースタジオへ →',
    ctaArticleBtn: '技術解説を読む',
    ctaWikiBtn: '20プラットフォーム公開Wiki',
    ctaCommunityBtn: 'Discord コミュニティ',
    ecoSeriesKicker: 'シリーズ連載 · 30〜50種へ拡充予定',
    ecoSeriesTitle: '次回予告：空とフォグ、PBRマテリアル編',
    ecoSeriesDesc: '同じ検証フレームで「空と霧」「マテリアルとラフネス」へと広げ、ゲーム美術の定番リファレンスへ育てていきます。',
    ecoSubscribeBtn: '更新を購読する',
    ecoAllPostsBtn: '技術ブログ一覧',
    ecoPlatformKicker: 'LUMIO GAMES エコシステム',
    ecoPlatformTitle: 'Web・AIゲーム開発者のための公開基盤＆ドキュメント',
    ecoPlatformDesc: 'ブラウザゲーム制作と AI 開発ワークフローの実践から生まれた無料ホスティングと公開ナレッジ。',
    ecoLink1Title: 'Lumio Games クリエイタースタジオ',
    ecoLink1Sub: 'WebGL / H5 無料ホスティング＆即プレイ公開',
    ecoLink2Title: 'Vibe Games: All You Need Wiki',
    ecoLink2Sub: '世界20プラットフォームの公開・審査・収益化ガイド',
    ecoLink3Title: '同じ通り、10の光と空気（技術解説記事）',
    ecoLink3Sub: '太陽角・半球環境光・FogExp2・ACESの詳細',
    kicker: 'STUDY 01 / 海風茶室 · 固定カメラ · 同一ジオメトリ＆PBRマテリアル',
    h1: '同じ通り、十の光と空気。',
    subtitle: 'ゲームアート・テクニカルアーティスト・AIワークフロー向け Three.js ライティング資料。同一シーンで10種類の光影を比較・調光できます。',
    modeCompare: '左右比較',
    modeSingle: '単体表示',
    modeLive: 'リアルタイム調光',
    leftSlot: '左側',
    rightSlot: '右側',
    swap: '入替',
    copyShare: '共有リンク',
    thumbHint: 'サムネイルをクリック、または数字キー 1–0（← / → で切替）',
    plateLabel: 'PLATE',
    tunedBadge: 'カスタム調光中',
    useCasesHeading: 'おすすめのゲームシーン',
    designHeading: 'ライティング設計メモ',
    measuredBadge: '実測 THREE.JS パラメータ',
    copyPresetJson: 'JSON をコピー',
    downloadPresetJson: 'プリセット JSON',
    downloadCardBtn: '900×1200 カード保存',
    copyHexHint: 'クリックで HEX をコピー',
    pSunColor: '太陽光色',
    pAmbientColor: '環境光（空）',
    pGroundColor: '地面バウンス',
    pFogColor: 'フォグ色',
    pSkyZenith: '天頂色',
    pSkyHorizon: '地平線色',
    pShadowTint: '暗部ティント',
    pSunAzimuth: '太陽方位角',
    pSunElevation: '太陽仰角',
    pAzEl: '方位角 / 仰角',
    pSunIntensity: '太陽光強度',
    pAmbientIntensity: '環境光強度',
    pFogDensity: 'フォグ密度',
    pExposure: '露出 (ACES)',
    pBloom: 'ブルーム強度',
    pLampIntensity: '街灯強度',
    pSaturation: '彩度',
    pFilmGrain: 'フィルムグレイン',
    pCloudCover: '雲量',
    pWeatherFlags: '天候 / 演出',
    promptsTitle: 'AI プロンプトライブラリ',
    promptsSubtitle: '上記の実測 JSON 数値に基づく3種類のプロンプト。英語・日本語の切替とワンクリックコピーに対応。',
    disclaimerText: '注記：本ページのすべてのシーン画像はプロシージャル Three.js / WebGL 2 によるリアルタイムレンダリングであり、AI画像生成ではありません。以下のプロンプトは実測パラメータから作成した生成AI・コーディング向けリファレンスです。',
    tabLightingOnly: 'ライティング専用',
    tabRecommended: 'おすすめ',
    tabImage: 'AI 画像生成用',
    tabCoding: 'AI コーディング用',
    promptDescLightingOnly: '光・天候・カラーグレーディングのみを記述。元の構図・モデル・カメラ・質感を変えずに雰囲気だけ適用できます。',
    promptDescImage: '画像生成モデル向けに光源方向・色温度・影・空気遠近法・反射を整理したプロンプトです。',
    promptDescCoding: 'Codex・Claude Code・Cursor・Antigravity 向けに正確な JSON 数値と Three.js 実装指針をまとめています。',
    currentLangLabel: '日本語',
    copyPrompt: 'プロンプトをコピー',
    downloadsTitle: 'ダウンロード＆オフラインキット',
    downloadsSubtitle: '900×1200 カード、10枚セット ZIP、全 JSON パラメータ、単体オフライン HTML。',
    dlCardKicker: '単体プレート · PNG',
    dlCardTitle: '現在の 900×1200 カード',
    dlCardDesc: '選択中のプリセット（またはリアルタイム調光後の状態）を紙質感カード PNG として保存。',
    dlZipKicker: '全10枚セット · ZIP',
    dlZipTitle: '高解像度カード 10枚組',
    dlZipDesc: '900×1200 PNG カード全10枚のアーカイブ（英語版 14.0 MB / 中国語版 13.9 MB）。',
    dlJsonKicker: '全データ · JSON',
    dlJsonTitle: '全プリセット JSON＆プロンプト',
    dlJsonDesc: '全10種・26項目の Three.js 実測パラメータと4言語プロンプト集。',
    dlPresetKicker: '選択中 · JSON',
    dlPresetTitle: '現在のプリセット JSON',
    dlPresetDesc: '現在選択中（または調光後）の1プリセットのみを JSON で書き出します。',
    dlHtmlKicker: 'サーバー不要 · HTML',
    dlHtmlTitle: 'オフライン実行 HTML',
    dlHtmlDesc: 'Three.js r187 を同梱した約785 KB の単一 HTML。ネット環境なしでブラウザ起動できます。',
    dlBtnEnZip: '英語 ZIP (14 MB)',
    dlBtnZhZip: '中国語 ZIP (14 MB)',
    dlBtnEnJson: '英語 JSON',
    dlBtnZhJson: '中国語 JSON',
    dlBtnPromptsJson: 'プロンプト JSON',
    dlBtnEnHtml: '英語オフライン HTML',
    dlBtnZhHtml: '中国語オフライン HTML',
    tuningTitle: 'Three.js リアルタイム調光コンソール',
    resetPreset: '元のプリセットに戻す',
    copyTunedJson: '調光 JSON をコピー',
    exportTunedCard: '調光後 900×1200 PNG 書出',
    loadingEngineTitle: 'Three.js シーンを読み込み中…',
    loadingEngineDesc: 'WebGL 2 レンダラー、シャドウマップ、水面反射、5段 HDR ブルームをオンデマンド初期化しています。',
    webglUnavailableTitle: 'このブラウザでは WebGL 2 が利用できません',
    webglUnavailableDesc: 'リアルタイム調光には WebGL 2 が必要ですが、10種の高解像度プレビュー・左右比較・色コード／プロンプトコピー・カード保存はすべて利用できます。',
    webglFallbackBanner: 'WebGL 2 が無効な環境を検出しました。リアルタイム調光のみ休止し、画像比較・パラメータコピー・プロンプト・ダウンロードはすべて動作します。',
    catalogueTitle: '全10プリセット一覧表',
    catalogueSubtitle: '行をクリックするとステージへ移動します。検索・AI参照用の全テキストも下部に静的配置しています。',
    colMood: 'プリセット',
    colPalette: 'カラー',
    colSun: '太陽 (方位/仰角/強度)',
    colAmbient: '環境光',
    colFog: 'フォグ密度',
    colPost: '露出 / ブルーム',
    colScene: '適したシーン',
    archiveSummary: '全10種の詳細データ＆30プロンプトの静的アーカイブを開く',
    footerNote: 'LUMIO · LIGHTING — Lumio Games による MIT オープンソースの Three.js ライティング資料。',
    copied: 'クリップボードにコピーしました',
    copiedShort: 'コピー完了',
    copyFailed: 'コピーに失敗しました',
    shareLinkCopied: '共有リンクをコピーしました',
    promptCopied: 'プロンプトをコピーしました',
    jsonCopied: 'JSON をコピーしました',
    jsonDownloaded: 'JSON をダウンロードしました',
    cardExported: '900×1200 PNG カードを書き出しました',
    resetDone: '元のプリセット値に戻しました',
    metaTitle: 'LUMIO · LIGHTING — 同じ通り、十の光と空気 | Three.js ライティング資料＆AIプロンプト',
    metaDesc: '同一の Three.js 街並みシーンで10種類のライティングを比較できるゲーム美術向けインタラクティブ資料。左右比較、リアルタイム調光、JSON数値、3種のAIプロンプト付き。',
  },
  ko: {
    siteName: 'LUMIO · LIGHTING',
    navBlog: '기술 블로그',
    navWiki: '위키',
    navLab: '라이팅 랩',
    soundOff: '사운드',
    soundOn: '사운드 켜짐',
    navArticle: '원리 해설',
    navLumio: 'Lumio Games',
    navStudio: '스튜디오',
    modeVideo: '10종 연속 재생',
    videoPause: '⏸ 일시정지',
    videoPlay: '▶ 재생',
    hubTitle: 'Lumio 크리에이터 스튜디오',
    hubTagline: '재미있는 웹 게임을 바로 출시',
    hubDesc: '이 Three.js 프리셋으로 만든 WebGL / H5 게임을 서버 없이 무료 호스팅하세요. 클라우드 세이브와 리더보드 SDK를 기본 제공합니다.',
    hubChipArticle: '📖 기술 원리',
    hubChipWiki: '📘 출시 위키',
    hubChipCommunity: '💬 Discord',
    hubChipSubscribe: '🔔 업데이트',
    hubEnterStudio: '스튜디오 열기 →',
    promptAnchorBtn: 'AI 프롬프트 ↓',
    navDownloads: '다운로드',
    navGithub: 'GitHub',
    funnelStripCopy: 'Lumio Games 제작 · WebGL / H5 게임 무료 호스팅 및 클라우드 세이브·리더보드 SDK',
    funnelStripStudio: '무료로 게임 출시 →',
    funnelStripWiki: '20개 플랫폼 Wiki',
    funnelStripCommunity: 'Discord 참여',
    ctaKicker: 'LUMIO GAMES · 무료 WEBGL 호스팅',
    ctaTitle: '이 프리셋으로 Three.js·AI 웹 게임을 만들었다면 Lumio Games에서 무료 출시하세요.',
    ctaDesc: '서버 없이 H5·WebGL 게임을 바로 배포하고, 무료 클라우드 세이브·리더보드 SDK와 20개 플랫폼 글로벌 출시 위키까지 함께 활용할 수 있습니다.',
    ctaStudioBtn: '크리에이터 스튜디오 열기 →',
    ctaArticleBtn: '기술 원리 글 읽기',
    ctaWikiBtn: '20개 플랫폼 출시 위키',
    ctaCommunityBtn: 'Discord 커뮤니티',
    ecoSeriesKicker: '시리즈 로드맵 · 30~50종 확장 예정',
    ecoSeriesTitle: '다음 예고: 하늘과 안개, PBR 머티리얼 편',
    ecoSeriesDesc: '동일한 통제 씬 프레임워크로 「하늘과 안개」, 「머티리얼과 러프니스」 시리즈를 이어가며 30~50가지 게임 라이팅 레퍼런스로 확장합니다.',
    ecoSubscribeBtn: '업데이트 구독',
    ecoAllPostsBtn: '기술 블로그 전체 보기',
    ecoPlatformKicker: 'LUMIO GAMES 생태계',
    ecoPlatformTitle: '웹·AI 게임 개발자를 위한 무료 호스팅과 출시 위키',
    ecoPlatformDesc: '상용 수준 브라우저 게임과 AI 코딩 워크플로를 직접 만들며 정리한 플랫폼과 공개 문서입니다.',
    ecoLink1Title: 'Lumio Games 크리에이터 스튜디오',
    ecoLink1Sub: '무료 WebGL / H5 호스팅 및 브라우저 즉시 플레이',
    ecoLink2Title: 'Vibe Games: All You Need 위키',
    ecoLink2Sub: '글로벌 20개 플랫폼 출시·심사·수익화 실전 가이드',
    ecoLink3Title: '같은 거리, 열 가지 빛 (전체 기술 글)',
    ecoLink3Sub: '태양 각도·반구 환경광·FogExp2·ACES 원리 정리',
    kicker: 'STUDY 01 / 해풍 찻집 · 고정 카메라 · 동일 지오메트리 및 PBR',
    h1: '같은 거리, 열 가지 빛.',
    subtitle: '게임 아티스트·테크니컬 아티스트·AI 워크플로를 위한 Three.js 라이팅 레퍼런스. 같은 거리, 같은 머티리얼로 10가지 분위기를 비교합니다.',
    modeCompare: '좌우 비교',
    modeSingle: '단독 보기',
    modeLive: '실시간 조광 (WebGL)',
    leftSlot: '왼쪽',
    rightSlot: '오른쪽',
    swap: '교체',
    copyShare: '공유 링크',
    thumbHint: '썸네일 클릭 또는 숫자 키 1–0 (← / → 이동)',
    plateLabel: 'PLATE',
    tunedBadge: '커스텀 조광',
    useCasesHeading: '추천 게임 씬',
    designHeading: '라이팅 설계 노트',
    measuredBadge: '실측 THREE.JS 파라미터',
    copyPresetJson: 'JSON 복사',
    downloadPresetJson: '현재 프리셋 JSON',
    downloadCardBtn: '900×1200 카드 저장',
    copyHexHint: '클릭하여 HEX 복사',
    pSunColor: '태양광 색상',
    pAmbientColor: '환경광(하늘)',
    pGroundColor: '지면 반사광',
    pFogColor: '안개 색상',
    pSkyZenith: '하늘 천정',
    pSkyHorizon: '수평선 색상',
    pShadowTint: '암부 틴트',
    pSunAzimuth: '태양 방위각',
    pSunElevation: '태양 고도',
    pAzEl: '방위각 / 고도',
    pSunIntensity: '태양광 강도',
    pAmbientIntensity: '환경광 강도',
    pFogDensity: '안개 밀도',
    pExposure: '노출 (ACES)',
    pBloom: '블룸 강도',
    pLampIntensity: '가로등 강도',
    pSaturation: '채도',
    pFilmGrain: '필름 그레인',
    pCloudCover: '구름량',
    pWeatherFlags: '날씨 / 연출',
    promptsTitle: 'AI 프롬프트 라이브러리',
    promptsSubtitle: '위 실측 JSON 수치를 바탕으로 작성한 3종 프롬프트. 영어 및 한국어 전환·원클릭 복사 지원.',
    disclaimerText: '안내: 이 페이지의 모든 장면 이미지는 프로시저럴 Three.js / WebGL 2 실시간 렌더링 결과물이며 AI 생성 이미지가 아닙니다. 아래 프롬프트는 실측 라이팅 수치를 기반으로 정리한 생성형 AI·코딩 참고용 텍스트입니다.',
    tabLightingOnly: '라이팅 전용 프롬프트',
    tabRecommended: '추천',
    tabImage: 'AI 이미지 프롬프트',
    tabCoding: 'AI 코딩 프롬프트',
    promptDescLightingOnly: '빛·날씨·컬러 그레이딩만 서술합니다. 기존 구도·지오메트리·카메라·머티리얼을 유지한 채 분위기만 옮길 때 적합합니다.',
    promptDescImage: '이미지 생성 모델용으로 광원 방향·색온도·그림자·공기원근법·반사를 정리한 프롬프트입니다.',
    promptDescCoding: 'Codex, Claude Code, Cursor, Antigravity에서 Three.js 씬을 그대로 재현할 수 있도록 정확한 수치와 구현 가이드를 담았습니다.',
    currentLangLabel: '한국어',
    copyPrompt: '프롬프트 복사',
    downloadsTitle: '다운로드 및 오프라인 키트',
    downloadsSubtitle: '900×1200 PNG 카드, 10장 고화질 ZIP, 전체 JSON, 오프라인 독립 HTML.',
    dlCardKicker: '단일 플레이트 · PNG',
    dlCardTitle: '현재 900×1200 카드',
    dlCardDesc: '현재 선택한 언어와 실시간 조광 수치를 반영한 따뜻한 종이 질감 900×1200 PNG 카드.',
    dlZipKicker: '전체 10장 · ZIP',
    dlZipTitle: '10장 고화질 카드 모음',
    dlZipDesc: '원본 900×1200 PNG 카드 10장 전체 아카이브 (영문 14.0 MB / 중문 13.9 MB).',
    dlJsonKicker: '전체 데이터 · JSON',
    dlJsonTitle: '전체 파라미터 JSON',
    dlJsonDesc: '10가지 프리셋의 26개 실측 Three.js 수치 및 4개국어 AI 프롬프트 JSON.',
    dlPresetKicker: '현재 프리셋 · JSON',
    dlPresetTitle: '현재 프리셋 파라미터',
    dlPresetDesc: '현재 선택하거나 조광한 단일 프리셋만 JSON 파일로 저장합니다.',
    dlHtmlKicker: '오프라인 실행 · HTML',
    dlHtmlTitle: '오프라인 독립 HTML',
    dlHtmlDesc: 'Three.js r187이 내장된 약 785 KB 단일 HTML 파일. 서버와 인터넷 없이 바로 실행됩니다.',
    dlBtnEnZip: '영문 ZIP (14 MB)',
    dlBtnZhZip: '중문 ZIP (14 MB)',
    dlBtnEnJson: '영문 JSON',
    dlBtnZhJson: '중문 JSON',
    dlBtnPromptsJson: '프롬프트 JSON',
    dlBtnEnHtml: '영문 오프라인 HTML',
    dlBtnZhHtml: '중문 오프라인 HTML',
    tuningTitle: 'Three.js 실시간 조광 콘솔',
    resetPreset: '원본 프리셋 복원',
    copyTunedJson: '조광 JSON 복사',
    exportTunedCard: '조광 900×1200 PNG 저장',
    loadingEngineTitle: 'Three.js 프로시저럴 씬 불러오는 중…',
    loadingEngineDesc: 'WebGL 2 렌더러, 섀도우 맵, 물웅덩이 반사, 5단계 HDR 블룸을 온디맨드로 초기화합니다.',
    webglUnavailableTitle: '이 브라우저에서는 WebGL 2를 사용할 수 없습니다',
    webglUnavailableDesc: '실시간 조광은 WebGL 2가 필요하지만, 10종 고화질 프리뷰·좌우 비교·파라미터 복사·프롬프트·카드 다운로드는 정상 작동합니다.',
    webglFallbackBanner: 'WebGL 2가 비활성화된 환경입니다. 실시간 조광만 일시 비활성화되며 이미지 비교·색상/파라미터 복사·AI 프롬프트·다운로드는 모두 사용할 수 있습니다.',
    catalogueTitle: '10가지 라이팅 프리셋 한눈에 보기',
    catalogueSubtitle: '행을 클릭하면 상단 무대로 이동합니다. 검색 및 AI 인용을 위한 전체 정적 텍스트도 아래에 포함되어 있습니다.',
    colMood: '프리셋',
    colPalette: '팔레트',
    colSun: '태양 (방위/고도/강도)',
    colAmbient: '환경광',
    colFog: '안개 밀도',
    colPost: '노출 / 블룸',
    colScene: '추천 씬',
    archiveSummary: '전체 10종 파라미터 및 30개 AI 프롬프트 정적 아카이브 펼치기',
    footerNote: 'LUMIO · LIGHTING — Lumio Games의 MIT 오픈소스 Three.js 라이팅 레퍼런스.',
    copied: '클립보드에 복사되었습니다',
    copiedShort: '복사됨',
    copyFailed: '복사에 실패했습니다',
    shareLinkCopied: '공유 링크가 복사되었습니다',
    promptCopied: '프롬프트가 복사되었습니다',
    jsonCopied: '프리셋 JSON이 복사되었습니다',
    jsonDownloaded: '프리셋 JSON을 다운로드했습니다',
    cardExported: '900×1200 PNG 카드를 저장했습니다',
    resetDone: '원본 프리셋 수치로 복원했습니다',
    metaTitle: 'LUMIO · LIGHTING — 같은 거리, 열 가지 빛 | Three.js 라이팅 레퍼런스 및 AI 프롬프트',
    metaDesc: '동일한 Three.js 거리 씬에서 10가지 라이팅 분위기를 비교하는 게임 아트 레퍼런스. 좌우 슬라이더 비교, 실시간 WebGL 조광, 실측 JSON 수치, 3종 AI 프롬프트 제공.',
  },
};

let cachedCatalog: LightingCatalog | null = null;
let cachedAssetVersion: string | null = null;

async function getLightingAssetVersion(): Promise<string> {
  if (cachedAssetVersion) return cachedAssetVersion;
  const hash = createHash('sha256');
  for (const name of ['lighting.css', 'lighting-audio.js', 'lighting-app.js']) {
    const file = fileURLToPath(new URL(`../../public/lighting/assets/${name}`, import.meta.url));
    if (existsSync(file)) hash.update(await readFile(file));
  }
  cachedAssetVersion = hash.digest('hex').slice(0, 10);
  return cachedAssetVersion;
}

export async function loadLightingCatalog(): Promise<LightingCatalog> {
  if (cachedCatalog) return cachedCatalog;
  const path = fileURLToPath(new URL('../../public/lighting/assets/data/lighting-catalog.json', import.meta.url));
  cachedCatalog = JSON.parse(await readFile(path, 'utf8')) as LightingCatalog;
  return cachedCatalog;
}

function esc(s: string): string {
  return String(s).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m] ?? m));
}

function resolveLang(config: SiteConfig): LightingLang {
  const raw = (config.site.language ?? 'zh-CN').toLowerCase();
  if (raw.startsWith('en')) return 'en';
  if (raw.startsWith('ja')) return 'ja';
  if (raw.startsWith('ko')) return 'ko';
  return 'zh';
}

function buildLocalLangRoutes(config: SiteConfig): Partial<Record<LightingLang, string>> | null {
  if (!config.i18n) return null;
  const routes: Partial<Record<LightingLang, string>> = {};
  for (const locale of Object.values(config.i18n.locales)) {
    if (locale.external_origin) continue;
    const raw = locale.html_lang.toLowerCase();
    const lang: LightingLang = raw.startsWith('en') ? 'en' : raw.startsWith('ja') ? 'ja' : raw.startsWith('ko') ? 'ko' : 'zh';
    if (!routes[lang]) {
      routes[lang] = `${locale.path_prefix}/lighting/`;
    }
  }
  return Object.keys(routes).length > 1 ? routes : null;
}

export async function renderLighting(config: SiteConfig): Promise<string> {
  const catalog = await loadLightingCatalog();
  const assetVer = await getLightingAssetVersion();
  const lang = resolveLang(config);
  const ui = UI_STRINGS[lang];
  const activeLocCfg = activeLocale(config);
  const htmlLang = activeLocCfg?.html_lang ?? config.site.language ?? (lang === 'zh' ? 'zh-CN' : lang);
  const ogLocale = activeLocCfg?.og_locale ?? { en: 'en_US', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR' }[lang];
  const origin = (config.site.url ?? 'https://blog.lumio.games').trim().replace(/\/+$/, '');
  const external = activeLocCfg?.external_origin?.replace(/\/+$/, '') ?? '';
  const isCn = origin.includes('lumiogames.cn') || htmlLang === 'zh-CN';
  const canonicalPath = localePath(config, '/lighting/');
  const canonicalUrl = `${external || origin}${canonicalPath}`;
  const assetBase = '/lighting/assets';
  const trackPath = `${assetBase}/audio/sea-breeze-ambient.mp3`;
  const trackUrl = existsSync(new URL(`../../public${trackPath}`, import.meta.url)) ? trackPath : undefined;
  const downloadBase = (process.env.LUMIO_LIGHTING_DOWNLOAD_BASE?.trim() || 'https://s3.lumio.games/lumio-blog/lighting').replace(/\/+$/, '');
  const videoUrl = process.env.LUMIO_LIGHTING_VIDEO_URL?.trim() || `${downloadBase}/lighting-hero-10-moods.mp4`;
  const ogImage = `${origin}${assetBase}/og/og-${lang}.jpg`;
  const blogHomeHref = external + localePath(config, '/');
  const articleHref = external + localePath(config, '/posts/lighting.html');
  const platformUrl = isCn ? 'https://lumiogames.cn/?entry=lighting' : 'https://lumio.games/?entry=lighting';
  const platformCanonical = isCn ? 'https://lumiogames.cn/' : 'https://lumio.games/';
  const studioUrl = isCn ? 'https://lumiogames.cn/studio/?entry=lighting' : 'https://lumio.games/studio/?entry=lighting';
  const wikiUrl = isCn
    ? 'https://wiki.lumiogames.cn/docs/index.html'
    : `https://wiki.lumio.games${lang === 'ja' ? '/ja' : lang === 'ko' ? '/ko' : ''}/docs/index.html`;
  const communityUrl = isCn
    ? 'https://wiki.lumiogames.cn/docs/community-and-links.html'
    : 'https://lumio.games/discord';
  const newsletterHref = external + localePath(config, '/newsletter/index.html');
  const platformLabel = isCn ? 'Lumio Games (lumiogames.cn)' : 'Lumio Games (lumio.games)';
  const lumioMark = (id: string, size: number) =>
    `<svg class="lumio-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6659db"/><stop offset="1" stop-color="#9aa6ff"/></linearGradient></defs><rect width="100" height="100" rx="29" fill="url(#${id})"/><rect x="25" y="22" width="16" height="16" rx="4" fill="#fff"/><rect x="25" y="42" width="16" height="16" rx="4" fill="#fff"/><rect x="25" y="62" width="16" height="16" rx="4" fill="#fff"/><rect x="45" y="62" width="16" height="16" rx="4" fill="#fff" fill-opacity=".6"/><rect x="65" y="62" width="16" height="16" rx="4" fill="#5de2c6"/><path d="M70 19C71.56 28.1 73.9 30.44 83 32C73.9 33.56 71.56 35.9 70 45C68.44 35.9 66.1 33.56 57 32C66.1 30.44 68.44 28.1 70 19Z" fill="#fff"/></svg>`;
  const langRoutes = buildLocalLangRoutes(config);

  const defaultLeft = catalog.presets.find((p) => p.slug === 'golden-dusk') ?? catalog.presets[0]!;
  const defaultRight = catalog.presets.find((p) => p.slug === 'neon-rain') ?? catalog.presets[1]!;
  const active = defaultLeft;
  const activeLoc = active.locales[lang];
  const ap = active.params;

  const hreflangs: Array<[string, string]> = [];
  if (config.i18n?.locales) {
    let xDefaultUrl: string | null = null;
    for (const loc of Object.values(config.i18n.locales)) {
      const targetOrigin = (loc.external_origin ?? origin).trim().replace(/\/+$/, '');
      const targetUrl = `${targetOrigin}${loc.path_prefix}/lighting/`;
      hreflangs.push([loc.html_lang, targetUrl]);
      if (loc.x_default && !xDefaultUrl) xDefaultUrl = targetUrl;
    }
    if (!xDefaultUrl) {
      xDefaultUrl = hreflangs.find(([h]) => h === 'en')?.[1] ?? canonicalUrl;
    }
    hreflangs.push(['x-default', xDefaultUrl]);
  } else {
    hreflangs.push([htmlLang, canonicalUrl], ['x-default', canonicalUrl]);
  }

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `LUMIO · LIGHTING — ${ui.h1}`,
      alternateName: ['LUMIO LIGHTING', 'One Scene. Ten Moods.', '同一条街，十种光影'],
      url: canonicalUrl,
      inLanguage: htmlLang,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Any (Web Browser; WebGL 2 optional for Live Tuning)',
      isAccessibleForFree: true,
      license: 'https://opensource.org/licenses/MIT',
      description: ui.metaDesc,
      image: ogImage,
      creator: {
        '@type': 'Organization',
        name: 'Lumio Games',
        url: platformCanonical,
      },
      codeRepository: 'https://github.com/LumioGames/lumio-lighting',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'LUMIO Lighting 10 Three.js Lighting Presets & AI Prompts',
      description: 'Measured Three.js r187 directional light, hemisphere ambient, FogExp2, ACES exposure, and bloom parameters for 10 distinct lighting moods on one fixed procedural street scene.',
      url: canonicalUrl,
      license: 'https://opensource.org/licenses/MIT',
      distribution: [
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${origin}${assetBase}/data/LUMIO-Lighting-EN.json` },
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${origin}${assetBase}/data/prompts.json` },
      ],
      keywords: catalog.presets.map((p) => `${p.nameEn} (${p.nameZh}) Three.js lighting preset`),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: ui.navBlog, item: new URL(blogHomeHref, origin).href },
        { '@type': 'ListItem', position: 2, name: ui.siteName, item: canonicalUrl },
      ],
    },
  ];

  const bootPayload = JSON.stringify({
    initialLang: lang,
    assetBase,
    trackUrl,
    videoUrl,
    downloadBase,
    langRoutes,
    ui: UI_STRINGS,
    presets: catalog.presets,
  }).replace(/</g, '\\u003c');

  const swatchesInitial: Array<[string, string]> = [
    [ui.pSunColor!, ap.sunColor],
    [ui.pAmbientColor!, ap.ambientColor],
    [ui.pGroundColor!, ap.groundColor],
    [ui.pFogColor!, ap.fogColor],
    [ui.pSkyZenith!, ap.skyZenith],
    [ui.pSkyHorizon!, ap.skyHorizon],
    [ui.pShadowTint!, ap.shadowTint],
  ];

  const paramRowsInitial: Array<[string, string]> = [
    [ui.pSunAzimuth!, `${ap.sunAzimuthDeg}°`],
    [ui.pSunElevation!, `${ap.sunElevationDeg}°`],
    [ui.pSunIntensity!, Number(ap.sunIntensity).toFixed(2)],
    [ui.pAmbientIntensity!, Number(ap.ambientIntensity).toFixed(2)],
    [ui.pFogDensity!, Number(ap.fogDensity).toFixed(3)],
    [ui.pExposure!, Number(ap.exposure).toFixed(2)],
    [ui.pBloom!, Number(ap.bloomStrength).toFixed(2)],
    [ui.pLampIntensity!, Number(ap.lampIntensity).toFixed(2)],
    [ui.pSaturation!, Number(ap.saturation).toFixed(2)],
    [ui.pFilmGrain!, Number(ap.filmGrain).toFixed(3)],
    [ui.pCloudCover!, Number(ap.cloudCover).toFixed(2)],
    [ui.pWeatherFlags!, 'Clear'],
  ];

  const langButtonsHtml = (
    [
      ['en', 'EN'],
      ['zh', '中文'],
      ['ja', '日本語'],
      ['ko', '한국어'],
    ] as const
  )
    .map(([code, label]) => {
      const isCur = code === lang;
      return `<button type="button" class="lang-switch__btn${isCur ? ' is-active' : ''}" data-lang="${code}" aria-current="${isCur ? 'true' : 'false'}">${label}</button>`;
    })
    .join('');

  const thumbButtonsHtml = catalog.presets
    .map((p) => {
      const loc = p.locales[lang];
      const isActive = p.slug === active.slug;
      const cls = ['thumb-btn', isActive ? 'is-active' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-slug="${p.slug}" aria-pressed="${isActive ? 'true' : 'false'}">
      <span class="thumb-btn__img-box">
        <img src="${assetBase}/thumbs/${p.fileSlug}.webp" alt="${esc(loc.name)} (${esc(p.nameEn)})" width="400" height="225" loading="eager" decoding="async">
        <span class="thumb-btn__dot" style="background:${p.params.sunColor}"></span>
        <span class="thumb-btn__key">${esc(p.key)}</span>
      </span>
      <span class="thumb-btn__label">${esc(loc.name)}</span>
      <span class="thumb-btn__bar"><i></i></span>
    </button>`;
    })
    .join('\n');

  const selectOptions = (selectedSlug: string): string =>
    catalog.presets
      .map((p) => {
        const loc = p.locales[lang];
        return `<option value="${p.slug}"${p.slug === selectedSlug ? ' selected' : ''}>${String(p.index).padStart(2, '0')} · ${esc(loc.name)}</option>`;
      })
      .join('');

  const catalogueRowsHtml = catalog.presets
    .map((p) => {
      const loc = p.locales[lang];
      const pr = p.params;
      return `<tr data-slug="${p.slug}"${p.slug === active.slug ? ' class="is-active"' : ''}>
      <td><button type="button" class="btn btn--sm" data-jump-preset="${p.slug}"><span class="mono">${String(p.index).padStart(2, '0')}</span> <span data-cat-name="${p.slug}">${esc(loc.name)}</span></button></td>
      <td><span class="mini-swatches"><span class="mini-swatch" style="background:${pr.sunColor}" title="Sun ${pr.sunColor}"></span><span class="mini-swatch" style="background:${pr.ambientColor}" title="Ambient ${pr.ambientColor}"></span><span class="mini-swatch" style="background:${pr.fogColor}" title="Fog ${pr.fogColor}"></span></span></td>
      <td class="mono">${pr.sunAzimuthDeg}° / ${pr.sunElevationDeg}° / ${Number(pr.sunIntensity).toFixed(2)}</td>
      <td class="mono">${pr.ambientColor} · ${Number(pr.ambientIntensity).toFixed(2)}</td>
      <td class="mono">${pr.fogColor} · ${Number(pr.fogDensity).toFixed(3)}</td>
      <td class="mono">${Number(pr.exposure).toFixed(2)} / ${Number(pr.bloomStrength).toFixed(2)}</td>
      <td data-cat-use="${p.slug}">${esc(loc.useCases[0] ?? '')}</td>
    </tr>`;
    })
    .join('\n');

  const staticArchiveHtml = catalog.presets
    .map((p) => {
      const loc = p.locales[lang];
      const pr = p.params;
      return `<article class="archive-entry" id="preset-${p.slug}">
      <h3>${String(p.index).padStart(2, '0')} · ${esc(loc.name)}${lang !== 'en' ? ` — ${esc(p.nameEn)}` : ` — ${esc(p.nameZh)}`}</h3>
      <p><em>${esc(loc.tagline)}</em></p>
      <p>${esc(loc.designNotes)}</p>
      <p class="mono">Sun ${pr.sunColor} (${pr.sunAzimuthDeg}° / ${pr.sunElevationDeg}°, int ${pr.sunIntensity}) · Ambient ${pr.ambientColor} / Ground ${pr.groundColor} (int ${pr.ambientIntensity}) · Fog ${pr.fogColor} (${pr.fogDensity}) · Exposure ${pr.exposure} · Bloom ${pr.bloomStrength} · ShadowTint ${pr.shadowTint}</p>
      <div class="archive-prompts">
        <div class="archive-prompt-box"><strong>Lighting Only Prompt (EN)</strong><pre>${esc(p.prompts.lightingOnly.en)}</pre></div>
        <div class="archive-prompt-box"><strong>AI Image Prompt (${lang.toUpperCase()})</strong><pre>${esc(p.prompts.image[lang])}</pre></div>
        <div class="archive-prompt-box"><strong>AI Coding Prompt (${lang.toUpperCase()})</strong><pre>${esc(p.prompts.coding[lang])}</pre></div>
      </div>
    </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#F7FAFF">
<title>${esc(ui.metaTitle!)}</title>
<meta name="description" content="${esc(ui.metaDesc!)}">
<link rel="canonical" href="${esc(canonicalUrl)}">
${hreflangs.map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${esc(u)}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lumio Games">
<meta property="og:locale" content="${ogLocale}">
<meta property="og:title" content="${esc(ui.metaTitle!)}">
<meta property="og:description" content="${esc(ui.metaDesc!)}">
<meta property="og:url" content="${esc(canonicalUrl)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ui.metaTitle!)}">
<meta name="twitter:description" content="${esc(ui.metaDesc!)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="${assetBase}/lighting.css?v=${assetVer}">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${UMAMI_SCRIPT}
</head>
<body>
<header class="folio-bar">
  <div class="wrap folio-bar__inner">
    <div class="folio-brand">
      <a class="folio-brand__mark" href="${esc(platformUrl)}" data-dest="platform" target="_blank" rel="noopener">
        ${lumioMark('lumio-hdr-mark', 30)}
        <span class="folio-brand__word">Lumio<span class="folio-brand__sub">GAMES</span></span>
      </a>
      <nav class="folio-brand__links" aria-label="Primary navigation">
        <a href="${esc(wikiUrl)}" target="_blank" rel="noopener" data-i18n="navWiki">${esc(ui.navWiki!)}</a>
        <a href="${esc(blogHomeHref)}" data-i18n="navBlog">${esc(ui.navBlog!)}</a>
        <a href="${esc(canonicalPath)}" class="is-current" aria-current="page" data-i18n="navLab">${esc(ui.navLab!)}</a>
        <a href="${esc(articleHref)}" data-i18n="navArticle">${esc(ui.navArticle!)}</a>
      </nav>
    </div>
    <div class="folio-nav">
      <button type="button" id="btn-toggle-audio" class="folio-audio" aria-pressed="true" disabled>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M9 18V5l11-2v13M9 9l11-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
          <ellipse cx="6" cy="18" rx="4" ry="3"/><ellipse cx="17" cy="16" rx="4" ry="3"/>
        </svg>
        <span>${esc(ui.soundOn!)}</span>
      </button>
      <div class="lang-switch" role="group" aria-label="Language switcher">${langButtonsHtml}</div>
      <a class="folio-studio-link" href="${esc(studioUrl)}" data-dest="studio" target="_blank" rel="noopener" data-i18n="navStudio">${esc(ui.navStudio!)}</a>
    </div>
  </div>
</header>

<main>
  <!-- Above-the-Fold V2 Bento Hero: Video-First Cinema + Live Inspector -->
  <section class="bento-hero">
    <div class="wrap bento-grid">
      <div class="theater-shell">
        <div class="theater-head">
          <div class="theater-title-group">
            <h1 class="theater-title" data-i18n="h1">${esc(ui.h1!)}</h1>
          </div>
          <div class="mode-tabs" role="group" aria-label="Viewer mode">
            <button type="button" class="mode-tab" data-mode="video" aria-pressed="true" data-i18n="modeVideo">${esc(ui.modeVideo!)}</button>
            <button type="button" class="mode-tab" data-mode="compare" aria-pressed="false" data-i18n="modeCompare">${esc(ui.modeCompare!)}</button>
            <button type="button" class="mode-tab" data-mode="live" aria-pressed="false" data-i18n="modeLive">${esc(ui.modeLive!)}</button>
          </div>
        </div>

        <div class="stage-frame">
          <div id="stage-video" class="stage-view">
            <video id="hero-video" src="${esc(videoUrl)}" poster="${assetBase}/scenes/${active.fileSlug}.webp" autoplay loop muted playsinline preload="auto"></video>
            <button type="button" id="btn-video-play" class="video-hud-btn" data-i18n="videoPause">${esc(ui.videoPause!)}</button>
          </div>

          <div id="stage-compare" class="stage-view compare-stage" style="--split:50%" hidden>
            <div class="compare-layer compare-layer--right">
              <img id="compare-img-right" src="${assetBase}/scenes/${defaultRight.fileSlug}.webp" alt="${esc(defaultRight.locales[lang].name)}" width="1440" height="810">
            </div>
            <div class="compare-layer compare-layer--left">
              <img id="compare-img-left" src="${assetBase}/scenes/${defaultLeft.fileSlug}.webp" alt="${esc(activeLoc.name)}" width="1440" height="810">
            </div>
            <span id="compare-badge-left" class="plate-badge plate-badge--left"><span class="plate-badge__num">03</span>${esc(activeLoc.name)}</span>
            <span id="compare-badge-right" class="plate-badge plate-badge--right"><span class="plate-badge__num">05</span>${esc(defaultRight.locales[lang].name)}</span>
            <div class="compare-divider" aria-hidden="true"></div>
            <button type="button" id="compare-handle" class="compare-handle" role="slider" aria-label="Comparison divider" aria-valuemin="2" aria-valuemax="98" aria-valuenow="50">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6"/></svg>
            </button>
          </div>

          <div id="stage-single" class="stage-view single-stage" hidden>
            <img id="single-img" src="${assetBase}/scenes/${active.fileSlug}.webp" alt="${esc(activeLoc.name)}" width="1440" height="810">
            <span id="single-badge" class="plate-badge plate-badge--left"><span class="plate-badge__num">03/10</span>${esc(activeLoc.name)}</span>
            <button type="button" id="btn-prev-preset" class="stage-nav-btn stage-nav-btn--prev" aria-label="Previous preset">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 6-6 6 6 6"/></svg>
            </button>
            <button type="button" id="btn-next-preset" class="stage-nav-btn stage-nav-btn--next" aria-label="Next preset">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 6 6 6-6 6"/></svg>
            </button>
          </div>

          <div id="stage-live" class="stage-view live-stage" hidden>
            <canvas id="live-canvas" width="1280" height="720"></canvas>
            <div id="live-overlay" class="live-overlay">
              <p id="live-overlay-title" class="live-overlay__title">${esc(ui.loadingEngineTitle!)}</p>
              <p id="live-overlay-text" class="live-overlay__text">${esc(ui.loadingEngineDesc!)}</p>
            </div>
          </div>

          <div class="video-progress"><i id="video-global-progress"></i></div>
        </div>

        <div id="compare-controls" class="stage-toolbar compare-controls" hidden>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label class="slot-picker">
              <button type="button" id="btn-target-left" class="slot-target-btn" aria-pressed="true">A</button>
              <span data-i18n="leftSlot">${esc(ui.leftSlot!)}</span>
              <select id="select-compare-left" aria-label="Left lighting preset">${selectOptions(defaultLeft.slug)}</select>
            </label>
            <button type="button" id="btn-swap-compare" class="btn btn--sm" data-i18n="swap">${esc(ui.swap!)}</button>
            <label class="slot-picker">
              <button type="button" id="btn-target-right" class="slot-target-btn" aria-pressed="false">B</button>
              <span data-i18n="rightSlot">${esc(ui.rightSlot!)}</span>
              <select id="select-compare-right" aria-label="Right lighting preset">${selectOptions(defaultRight.slug)}</select>
            </label>
          </div>
        </div>

        <div id="webgl-fallback-note" class="webgl-fallback-note" hidden data-i18n="webglFallbackBanner">${esc(ui.webglFallbackBanner!)}</div>

        <section id="tuning-panel" class="tuning-panel" hidden aria-label="Live Three.js Tuning Controls">
          <div class="tuning-panel__head">
            <h2 class="tuning-panel__title" data-i18n="tuningTitle">${esc(ui.tuningTitle!)}</h2>
            <div class="toolbar-actions">
              <button type="button" id="btn-reset-tune" class="btn btn--sm" data-i18n="resetPreset">${esc(ui.resetPreset!)}</button>
              <button type="button" id="btn-copy-tuned-json" class="btn btn--sm" data-i18n="copyTunedJson">${esc(ui.copyTunedJson!)}</button>
              <button type="button" id="btn-export-tuned-card" data-download="tuned_card" class="btn btn--sm btn--primary" data-i18n="exportTunedCard">${esc(ui.exportTunedCard!)}</button>
            </div>
          </div>
          <div class="tuning-grid">
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pSunColor">${esc(ui.pSunColor!)}</span><span class="ctrl-field__val" data-tune-val="sunColor">${ap.sunColor}</span></span><span class="ctrl-color-row"><input type="color" data-tune="sunColor" value="${ap.sunColor}"></span></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pSunAzimuth">${esc(ui.pSunAzimuth!)}</span><span class="ctrl-field__val" data-tune-val="sunAzimuthDeg">${ap.sunAzimuthDeg}°</span></span><input type="range" data-tune="sunAzimuthDeg" min="-180" max="180" step="1" value="${ap.sunAzimuthDeg}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pSunElevation">${esc(ui.pSunElevation!)}</span><span class="ctrl-field__val" data-tune-val="sunElevationDeg">${ap.sunElevationDeg}°</span></span><input type="range" data-tune="sunElevationDeg" min="1" max="85" step="0.5" value="${ap.sunElevationDeg}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pSunIntensity">${esc(ui.pSunIntensity!)}</span><span class="ctrl-field__val" data-tune-val="sunIntensity">${ap.sunIntensity}</span></span><input type="range" data-tune="sunIntensity" min="0" max="10" step="0.05" value="${ap.sunIntensity}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pAmbientColor">${esc(ui.pAmbientColor!)}</span><span class="ctrl-field__val" data-tune-val="ambientColor">${ap.ambientColor}</span></span><span class="ctrl-color-row"><input type="color" data-tune="ambientColor" value="${ap.ambientColor}"></span></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pGroundColor">${esc(ui.pGroundColor!)}</span><span class="ctrl-field__val" data-tune-val="groundColor">${ap.groundColor}</span></span><span class="ctrl-color-row"><input type="color" data-tune="groundColor" value="${ap.groundColor}"></span></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pAmbientIntensity">${esc(ui.pAmbientIntensity!)}</span><span class="ctrl-field__val" data-tune-val="ambientIntensity">${ap.ambientIntensity}</span></span><input type="range" data-tune="ambientIntensity" min="0.1" max="3" step="0.02" value="${ap.ambientIntensity}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pFogColor">${esc(ui.pFogColor!)}</span><span class="ctrl-field__val" data-tune-val="fogColor">${ap.fogColor}</span></span><span class="ctrl-color-row"><input type="color" data-tune="fogColor" value="${ap.fogColor}"></span></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pFogDensity">${esc(ui.pFogDensity!)}</span><span class="ctrl-field__val" data-tune-val="fogDensity">${ap.fogDensity}</span></span><input type="range" data-tune="fogDensity" min="0.002" max="0.09" step="0.001" value="${ap.fogDensity}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pExposure">${esc(ui.pExposure!)}</span><span class="ctrl-field__val" data-tune-val="exposure">${ap.exposure}</span></span><input type="range" data-tune="exposure" min="0.4" max="1.5" step="0.01" value="${ap.exposure}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pBloom">${esc(ui.pBloom!)}</span><span class="ctrl-field__val" data-tune-val="bloomStrength">${ap.bloomStrength}</span></span><input type="range" data-tune="bloomStrength" min="0" max="1.2" step="0.01" value="${ap.bloomStrength}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pLampIntensity">${esc(ui.pLampIntensity!)}</span><span class="ctrl-field__val" data-tune-val="lampIntensity">${ap.lampIntensity}</span></span><input type="range" data-tune="lampIntensity" min="0" max="2" step="0.02" value="${ap.lampIntensity}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span>Neon</span><span class="ctrl-field__val" data-tune-val="neon">${ap.neon}</span></span><input type="range" data-tune="neon" min="0" max="1" step="0.02" value="${ap.neon}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pSaturation">${esc(ui.pSaturation!)}</span><span class="ctrl-field__val" data-tune-val="saturation">${ap.saturation}</span></span><input type="range" data-tune="saturation" min="0.3" max="1.6" step="0.01" value="${ap.saturation}"></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pShadowTint">${esc(ui.pShadowTint!)}</span><span class="ctrl-field__val" data-tune-val="shadowTint">${ap.shadowTint}</span></span><span class="ctrl-color-row"><input type="color" data-tune="shadowTint" value="${ap.shadowTint}"></span></label>
            <label class="ctrl-field"><span class="ctrl-field__top"><span data-i18n="pFilmGrain">${esc(ui.pFilmGrain!)}</span><span class="ctrl-field__val" data-tune-val="filmGrain">${ap.filmGrain}</span></span><input type="range" data-tune="filmGrain" min="0" max="0.1" step="0.002" value="${ap.filmGrain}"></label>
          </div>
          <div class="ctrl-toggles">
            <label class="ctrl-toggle"><input type="checkbox" data-tune="rain"> <span>Rain</span></label>
            <label class="ctrl-toggle"><input type="checkbox" data-tune="snow"> <span>Snow</span></label>
            <label class="ctrl-toggle"><input type="checkbox" data-tune="moon"> <span>Moon Disc</span></label>
          </div>
        </section>

        <nav id="thumb-strip" class="thumb-strip" aria-label="10 lighting presets">${thumbButtonsHtml}</nav>
      </div>

      <!-- Right Live Inspector Rail -->
      <aside class="inspector-card" aria-label="Active lighting preset parameters">
        <div>
          <div class="inspector-head">
            <h2 id="dossier-title" class="dossier-title">${esc(activeLoc.name)}</h2>
            <span id="dossier-index" class="dossier-kicker">${esc(ui.plateLabel!)} 03 / 10</span>
          </div>
          <p id="dossier-subtitle" class="dossier-subtitle">${esc(lang === 'en' ? active.nameZh : active.nameEn)}</p>
          <p id="dossier-tagline" class="dossier-tagline">${esc(activeLoc.tagline)}</p>
        </div>

        <div id="swatch-grid" class="swatch-grid">
          ${swatchesInitial.map(([lbl, hex]) => `<button type="button" class="swatch-btn" data-copy-hex="${hex}"><span class="swatch-chip" style="background:${hex}"></span><span class="swatch-meta"><span class="swatch-name">${esc(lbl)}</span><span class="swatch-hex">${hex}</span></span></button>`).join('')}
        </div>

        <div id="param-table" class="param-table">
          ${paramRowsInitial.map(([k, v]) => `<div class="param-cell"><span class="param-cell__k">${esc(k)}</span><span class="param-cell__v">${esc(v)}</span></div>`).join('')}
        </div>

        <div>
          <div class="inspector-actions">
            <button type="button" id="btn-copy-preset-json" class="btn btn--sm" data-i18n="copyPresetJson">${esc(ui.copyPresetJson!)}</button>
            <a class="btn btn--sm btn--primary" href="#prompts" data-i18n="promptAnchorBtn">${esc(ui.promptAnchorBtn!)}</a>
          </div>
          <div class="inspector-sub-actions">
            <button type="button" id="btn-dl-current-card" data-download="card" data-i18n="downloadCardBtn">${esc(ui.downloadCardBtn!)}</button>
            <button type="button" id="btn-dl-preset-json" data-download="preset_json" data-i18n="downloadPresetJson">${esc(ui.downloadPresetJson!)}</button>
            <button type="button" id="btn-copy-share" data-i18n="copyShare">${esc(ui.copyShare!)}</button>
          </div>
        </div>
      </aside>
    </div>
  </section>

  <!-- Mid-Page: AI Prompt Studio + Native Lumio Creator Hub Card -->
  <section class="lower-section" id="prompts">
    <div class="wrap lower-grid">
      <div class="studio-card">
        <div class="studio-card__head">
          <h2 class="studio-card__title" data-i18n="promptsTitle">${esc(ui.promptsTitle!)}</h2>
          <div class="prompt-controls">
            <div id="prompt-lang-toggle" class="prompt-lang-toggle" role="group" aria-label="Prompt language">
              <button type="button" class="prompt-lang-btn" data-plang="en" aria-pressed="true">English</button>
              <button type="button" class="prompt-lang-btn" data-plang="local" aria-pressed="false"${lang === 'en' ? ' hidden' : ''}>${esc(ui.currentLangLabel!)}</button>
            </div>
            <button type="button" id="btn-copy-prompt" class="btn btn--sm btn--primary" data-i18n="copyPrompt">${esc(ui.copyPrompt!)}</button>
          </div>
        </div>

        <ul id="dossier-usecases" class="dossier-list">${activeLoc.useCases.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>
        <p id="dossier-design" class="dossier-prose">${esc(activeLoc.designNotes)}</p>

        <div class="prompt-shell__bar">
          <div class="prompt-tabs" role="tablist">
            <button type="button" class="prompt-tab" role="tab" data-ptype="lightingOnly" aria-selected="true">
              <span data-i18n="tabLightingOnly">${esc(ui.tabLightingOnly!)}</span>
              <span class="prompt-tab__star" data-i18n="tabRecommended">${esc(ui.tabRecommended!)}</span>
            </button>
            <button type="button" class="prompt-tab" role="tab" data-ptype="image" aria-selected="false" data-i18n="tabImage">${esc(ui.tabImage!)}</button>
            <button type="button" class="prompt-tab" role="tab" data-ptype="coding" aria-selected="false" data-i18n="tabCoding">${esc(ui.tabCoding!)}</button>
          </div>
        </div>

        <p id="prompt-meta-desc" class="prompt-meta-desc">${esc(ui.promptDescLightingOnly!)}</p>
        <pre id="prompt-pre" class="prompt-pre">${esc(active.prompts.lightingOnly.en)}</pre>

        <div class="prompt-foot">
          <p class="fact-note" data-i18n="disclaimerText">${esc(ui.disclaimerText!)}</p>
        </div>
      </div>

      <!-- Native Lumio Creator Hub Card (Identical to blog.lumiogames.cn) -->
      <aside class="hub-card" aria-label="Lumio Creator Studio">
        <div class="hub-card__eyebrow">
          ${lumioMark('lumio-hub-mark', 28)}
          <span data-i18n="hubTitle">${esc(ui.hubTitle!)}</span>
        </div>
        <h3 class="hub-card__title" data-i18n="hubTagline">${esc(ui.hubTagline!)}</h3>
        <p class="hub-card__desc" data-i18n="hubDesc">${esc(ui.hubDesc!)}</p>
        <div class="hub-card__chips">
          <a class="hub-chip" href="${esc(articleHref)}" data-i18n="hubChipArticle">${esc(ui.hubChipArticle!)}</a>
          <a class="hub-chip" href="${esc(wikiUrl)}" target="_blank" rel="noopener" data-i18n="hubChipWiki">${esc(ui.hubChipWiki!)}</a>
          <a class="hub-chip" href="${esc(communityUrl)}" target="_blank" rel="noopener" data-i18n="hubChipCommunity">${esc(ui.hubChipCommunity!)}</a>
          <a class="hub-chip" href="${esc(newsletterHref)}" data-i18n="hubChipSubscribe">${esc(ui.hubChipSubscribe!)}</a>
        </div>
        <a class="btn btn--primary hub-card__cta" href="${esc(studioUrl)}" data-dest="studio" target="_blank" rel="noopener" data-i18n="hubEnterStudio">${esc(ui.hubEnterStudio!)}</a>
      </aside>
    </div>
  </section>

  <!-- Clean Rounded Downloads Row -->
  <section class="download-section" id="downloads">
    <div class="wrap">
      <div class="section-head">
        <h2 class="section-title" data-i18n="downloadsTitle">${esc(ui.downloadsTitle!)}</h2>
        <p class="section-note" data-i18n="downloadsSubtitle">${esc(ui.downloadsSubtitle!)}</p>
      </div>
      <div class="download-grid">
        <div class="download-item">
          <div>
            <h3 class="download-item__title" data-i18n="dlCardTitle">${esc(ui.dlCardTitle!)}</h3>
            <p class="download-item__desc" data-i18n="dlCardDesc">${esc(ui.dlCardDesc!)}</p>
          </div>
          <div class="download-item__actions">
            <button type="button" id="btn-dl-current-card-2" data-download="card" class="btn btn--sm btn--primary" data-i18n="downloadCardBtn">${esc(ui.downloadCardBtn!)}</button>
          </div>
        </div>
        <div class="download-item">
          <div>
            <h3 class="download-item__title" data-i18n="dlZipTitle">${esc(ui.dlZipTitle!)}</h3>
            <p class="download-item__desc" data-i18n="dlZipDesc">${esc(ui.dlZipDesc!)}</p>
          </div>
          <div class="download-item__actions">
            <a id="dl-all-cards-en" data-download="cards_zip_en" class="btn btn--sm" href="${esc(downloadBase)}/LUMIO-Lighting-EN-Cards.zip" download data-i18n="dlBtnEnZip">${esc(ui.dlBtnEnZip!)}</a>
            <a id="dl-all-cards-zh" data-download="cards_zip_zh" class="btn btn--sm" href="${esc(downloadBase)}/LUMIO-Lighting-Cards.zip" download data-i18n="dlBtnZhZip">${esc(ui.dlBtnZhZip!)}</a>
          </div>
        </div>
        <div class="download-item">
          <div>
            <h3 class="download-item__title" data-i18n="dlJsonTitle">${esc(ui.dlJsonTitle!)}</h3>
            <p class="download-item__desc" data-i18n="dlJsonDesc">${esc(ui.dlJsonDesc!)}</p>
          </div>
          <div class="download-item__actions">
            <a id="dl-full-json-en" data-download="full_json_en" class="btn btn--sm" href="${assetBase}/data/LUMIO-Lighting-EN.json" download data-i18n="dlBtnEnJson">${esc(ui.dlBtnEnJson!)}</a>
            <a id="dl-full-json-zh" data-download="full_json_zh" class="btn btn--sm" href="${assetBase}/data/LUMIO-Lighting-ZH.json" download data-i18n="dlBtnZhJson">${esc(ui.dlBtnZhJson!)}</a>
            <a class="btn btn--sm" href="${assetBase}/data/prompts.json" data-download="prompts_json" download data-i18n="dlBtnPromptsJson">${esc(ui.dlBtnPromptsJson!)}</a>
          </div>
        </div>
        <div class="download-item">
          <div>
            <h3 class="download-item__title" data-i18n="dlHtmlTitle">${esc(ui.dlHtmlTitle!)}</h3>
            <p class="download-item__desc" data-i18n="dlHtmlDesc">${esc(ui.dlHtmlDesc!)}</p>
          </div>
          <div class="download-item__actions">
            <a id="dl-offline-en" class="btn btn--sm" href="${assetBase}/offline/LUMIO-Lighting-EN.html" download data-i18n="dlBtnEnHtml">${esc(ui.dlBtnEnHtml!)}</a>
            <a id="dl-offline-zh" class="btn btn--sm" href="${assetBase}/offline/LUMIO-Lighting-ZH.html" download data-i18n="dlBtnZhHtml">${esc(ui.dlBtnZhHtml!)}</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Full 10-Preset Reference Catalogue & Static SEO/GEO Archive -->
  <section class="catalogue-section" id="catalogue">
    <div class="wrap">
      <div class="section-head">
        <h2 class="section-title" data-i18n="catalogueTitle">${esc(ui.catalogueTitle!)}</h2>
        <p class="section-note" data-i18n="catalogueSubtitle">${esc(ui.catalogueSubtitle!)}</p>
      </div>
      <div class="catalogue-table-wrap">
        <table class="catalogue-table">
          <thead>
            <tr>
              <th data-i18n="colMood">${esc(ui.colMood!)}</th>
              <th data-i18n="colPalette">${esc(ui.colPalette!)}</th>
              <th data-i18n="colSun">${esc(ui.colSun!)}</th>
              <th data-i18n="colAmbient">${esc(ui.colAmbient!)}</th>
              <th data-i18n="colFog">${esc(ui.colFog!)}</th>
              <th data-i18n="colPost">${esc(ui.colPost!)}</th>
              <th data-i18n="colScene">${esc(ui.colScene!)}</th>
            </tr>
          </thead>
          <tbody>${catalogueRowsHtml}</tbody>
        </table>
      </div>
      <details class="catalogue-details">
        <summary data-i18n="archiveSummary">${esc(ui.archiveSummary!)}</summary>
        <div class="catalogue-archive-list">${staticArchiveHtml}</div>
      </details>
    </div>
  </section>
</main>

<footer class="folio-footer">
  <div class="wrap folio-footer__inner">
    <span data-i18n="footerNote">${esc(ui.footerNote!)}</span>
    <div class="folio-footer__links">
      <a href="${esc(articleHref)}" data-i18n="navArticle">${esc(ui.navArticle!)}</a>
      <a href="${esc(studioUrl)}" data-dest="studio" target="_blank" rel="noopener" data-i18n="navStudio">${esc(ui.navStudio!)}</a>
      <a href="${esc(wikiUrl)}" target="_blank" rel="noopener" data-i18n="navWiki">${esc(ui.navWiki!)}</a>
      <a href="https://github.com/LumioGames/lumio-lighting" data-dest="github" target="_blank" rel="noopener">GitHub (MIT)</a>
      <a href="${esc(platformUrl)}" data-dest="platform" target="_blank" rel="noopener">${esc(platformLabel)}</a>
    </div>
  </div>
</footer>

<div id="lighting-toast" class="toast" role="status" aria-live="polite"></div>
<script id="lumio-lighting-data" type="application/json">${bootPayload}</script>
<script defer src="${assetBase}/lighting-audio.js?v=${assetVer}"></script>
<script defer src="${assetBase}/lighting-app.js?v=${assetVer}"></script>
</body>
</html>
`;
}
