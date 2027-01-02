/* ============================================================================
 * MSscan3D 官网 · 零卡顿浏览/下载埋点 & 留资提交引擎 (js/tracker.js)
 * ----------------------------------------------------------------------------
 * 作用说明：
 *   1. 页面加载完毕自动安静上报一次浏览事件（pageview），使用 sendBeacon / keepalive，
 *      绝不拖慢首屏 1 毫秒，也绝不阻塞下载链接跳转；
 *   2. 自动监听所有带 data-track="类型:名称" 的按钮（如下载器、SDK、手册、淘宝、旺旺），
 *      点击瞬间自动给后台记账 +1；
 *   3. 若 site-config.js 中填入了 clarityId，自动异步接入微软 Clarity 热力图与录屏；
 *   4. 接管页面上的「免费寄样试扫 / 在线咨询」表单，安全校验后提交到云端数据库。
 * ============================================================================ */

(function () {
  "use strict";

  var cfg = window.MSSCAN_CONFIG || {};
  var apiBase = String(cfg.apiBase || "").replace(/\/+$/, "");

  /* 获取干净的当前页面路径（如 /index.html、/gallery.html） */
  function currentPath() {
    var p = window.location.pathname || "/";
    if (p === "/" || p.endsWith("/MSscan3D/")) return "/index.html";
    return p.replace(/^\/MSscan3D/, "");
  }

  /* --------------------------------------------------------------------------
   * 1. 上报单条行为事件（若 apiBase 未配置则静默跳过，0 控制台报错）
   *    使用 text/plain + credentials: omit + keepalive: true：
   *    既无需额外的 OPTIONS 预检请求（速度翻倍、绝不触发 CORS 凭据报错），
   *    又能在页面跳转或点下载瞬间稳稳送达云端！
   * -------------------------------------------------------------------------- */
  function sendEvent(type, name) {
    if (!apiBase || !type || !name) return;

    var payload = JSON.stringify({
      type: type,
      name: name,
      page: currentPath(),
      referrer: document.referrer || ""
    });

    var endpoint = apiBase + "/api/collect";

    try {
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: payload,
        keepalive: true,
        credentials: "omit"
      }).catch(function () {});
    } catch (e) {}
  }

  /* --------------------------------------------------------------------------
   * 2. 自动监听所有带 data-track 属性的下载/意向/3D 交互元素
   *    示例写法：data-track="download:gitee_downloader"
   * -------------------------------------------------------------------------- */
  function bindTrackClicks() {
    document.addEventListener("click", function (e) {
      var target = e.target && e.target.closest ? e.target.closest("[data-track]") : null;
      if (!target) return;

      var raw = target.getAttribute("data-track") || "";
      var sep = raw.indexOf(":");
      if (sep <= 0) return;

      var type = raw.slice(0, sep).trim();
      var name = raw.slice(sep + 1).trim();
      sendEvent(type, name);
    });
  }

  /* --------------------------------------------------------------------------
   * 3. 按需挂载微软 Clarity 免费热力图与会话回放（仅当配置了 clarityId 时激活）
   * -------------------------------------------------------------------------- */
  function initClarity() {
    var cid = String(cfg.clarityId || "").trim();
    if (!cid || !/^[a-zA-Z0-9_-]{6,32}$/.test(cid)) return;

    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", cid);
  }

  /* --------------------------------------------------------------------------
   * 3.1 按需加载 Crisp 免费网页实时聊天对话框（仅当配置了 crispWebsiteId 时激活）
   *     访客免登淘宝，直接在官网右下角或点「在线咨询」按钮即可实时打字发图！
   * -------------------------------------------------------------------------- */
  function initCrispChat() {
    var wid = String(cfg.crispWebsiteId || "").trim();
    if (wid && /^[0-9a-fA-F-]{32,40}$/.test(wid)) {
      window.$crisp = window.$crisp || [];
      window.CRISP_WEBSITE_ID = wid;

      /* 只要访客在 Crisp 聊天框内发出真实消息，自动向专属后台记一笔「客户发起了实时对话」 */
      window.$crisp.push(["on", "message:sent", function () {
        sendEvent("intent", "crisp_msg_sent");
      }]);

      var s = document.createElement("script");
      s.src = "https://client.crisp.chat/l.js";
      s.async = 1;
      document.head.appendChild(s);
    }

    /* 拦截所有带 data-open-chat 的“在线咨询”按钮：
       注意 Crisp 加载后会把 window.$crisp 替换为内置对象，因此必须检测 push 方法而非 Array.isArray */
    document.querySelectorAll("[data-open-chat]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        if (wid && window.$crisp && typeof window.$crisp.push === "function") {
          e.preventDefault();
          window.$crisp.push(["do", "chat:open"]);
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 4. 接管「在线寄样试扫 / 咨询留资」表单提交
   * -------------------------------------------------------------------------- */
  function initLeadForms() {
    document.querySelectorAll("[data-lead-form]").forEach(function (form) {
      var statusEl = form.querySelector("[data-lead-status]");
      var submitBtn = form.querySelector("button[type='submit']");

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var isEn = document.documentElement.getAttribute("data-lang") === "en";

        var name = (form.querySelector("[name='name']")?.value || "").trim();
        var contact = (form.querySelector("[name='contact']")?.value || "").trim();
        var partDesc = (form.querySelector("[name='part_desc']")?.value || "").trim();
        var honeypot = (form.querySelector("[name='website_url']")?.value || "").trim();

        if (!name || contact.length < 5 || !partDesc) {
          if (statusEl) {
            statusEl.textContent = isEn
              ? "Please fill in your name, contact, and scanning requirements."
              : "请完整填写称呼、手机号/微信号以及想扫描的工件需求。";
            statusEl.className = "form-status is-error";
          }
          return;
        }

        /* 若尚未部署 Cloudflare 后端，温柔提示并引导一键直达旺旺 */
        if (!apiBase) {
          if (statusEl) {
            statusEl.textContent = isEn
              ? "Online form backend is not connected yet — please click Online Support to chat directly."
              : "提示：云端统计后端尚未绑定网址（部署后填进 js/site-config.js 即刻生效），当前可直接点上方「旺旺在线咨询」联系我们。";
            statusEl.className = "form-status is-warn";
          }
          return;
        }

        if (submitBtn) submitBtn.disabled = true;
        if (statusEl) {
          statusEl.textContent = isEn ? "Submitting securely..." : "正在安全提交需求...";
          statusEl.className = "form-status";
        }

        fetch(apiBase + "/api/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name,
            contact: contact,
            part_desc: partDesc,
            website_url: honeypot,
            page: currentPath()
          })
        })
          .then(function (res) { return res.json().then(function (d) { return { ok: res.ok, data: d }; }); })
          .then(function (result) {
            if (result.ok && result.data && result.data.ok) {
              form.reset();
              if (statusEl) {
                statusEl.textContent = isEn
                  ? "Submitted! Our engineer will contact you shortly."
                  : "已成功登记！技术工程师会尽快通过您留下的方式联系您。";
                statusEl.className = "form-status is-ok";
              }
              if (typeof window.MSscanToast === "function") {
                window.MSscanToast(isEn ? "Inquiry submitted" : "咨询需求已提交到后台");
              }
            } else {
              throw new Error((result.data && result.data.error) || "提交失败");
            }
          })
          .catch(function (err) {
            if (statusEl) {
              statusEl.textContent = err.message || (isEn ? "Network error, please try again." : "网络异常，请稍后再试或直接旺旺联系。");
              statusEl.className = "form-status is-error";
            }
          })
          .finally(function () {
            if (submitBtn) submitBtn.disabled = false;
          });
      });
    });
  }

  /* 避免后台管理页自身污染前台访客数据 */
  document.addEventListener("DOMContentLoaded", function () {
    if (document.body.hasAttribute("data-no-track")) return;
    sendEvent("pageview", currentPath());
    bindTrackClicks();
    initClarity();
    initCrispChat();
    initLeadForms();
  });
})();
