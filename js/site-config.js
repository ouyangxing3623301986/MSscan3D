/* ============================================================================
 * MSscan3D 官网 · 统计后端、实时聊天与热力图统一配置 (js/site-config.js)
 * ----------------------------------------------------------------------------
 * 新手必读（只需改对应行，全站所有页面自动生效）：
 *   1. apiBase        : Cloudflare Worker 统计与留资接口地址（已上线生效）
 *   2. crispWebsiteId : Crisp 免费网页实时聊天 Website ID（去 app.crisp.chat 免费注册获取
 *                       UUID 填进来，全站自动出现右下角实时对话框并支持按钮一键弹出）
 *   3. clarityId      : 微软 Clarity 免费热力图/录屏项目 ID（留空则不加载）
 *
 * 安全提醒：此文件会公开在前端，严禁在这里填写任何管理员密码或 API 私钥！
 * ============================================================================ */

window.MSSCAN_CONFIG = {
  apiBase: "https://msscan3d-analytics.msscan3d.workers.dev",
  crispWebsiteId: "7562a842-a284-4378-b718-6f9544518a23",
  clarityId: "",
  githubRepo: "ouyangxing3623301986/MSscan3D"
};
