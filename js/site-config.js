/* ============================================================================
 * MSscan3D 官网 · 统计后端与热力图统一配置 (js/site-config.js)
 * ----------------------------------------------------------------------------
 * 新手必读（只需改这两行，全站所有页面自动生效）：
 *   1. apiBase   : 你的 Cloudflare Worker 专属接口地址（部署完填进来，例如
 *                  "https://msscan3d-analytics.你的子域.workers.dev"；留空则安静不发请求）
 *   2. clarityId : 微软 Clarity 免费热力图/录屏项目 ID（去 clarity.microsoft.com
 *                  免费建项目即可拿到 10 位 ID；留空则不加载，绝不拖慢网页）
 *
 * 安全提醒：此文件会公开在前端，严禁在这里填写任何管理员密码或 API 私钥！
 * ============================================================================ */

window.MSSCAN_CONFIG = {
  apiBase: "https://msscan3d-analytics.msscan3d.workers.dev",
  clarityId: "",
  githubRepo: "ouyangxing3623301986/MSscan3D"
};
