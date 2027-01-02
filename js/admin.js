/* ============================================================================
 * MSscan3D 官网 · 专属安全后台逻辑引擎 (js/admin.js)
 * ----------------------------------------------------------------------------
 * 安全红线：
 *   1. 前端绝不写死管理员密码！真实登录全部提交到 Cloudflare Worker 后端校验；
 *   2. 令牌仅存放在当前标签页的 sessionStorage 中（关闭浏览器即自动安全登出）；
 *   3. 所有从后端或外部接口拉取的访客/客户文本一律使用 textContent 渲染，100% 防 XSS；
 *   4. 即使暂未部署 Cloudflare 后端，也支持一键查看「实时 GitHub Releases 真实下载计数」
 *      及「演练演示模式」，部署完填入接口网址即无缝切为全量真实数据。
 * ============================================================================ */

(function () {
  "use strict";

  var TOKEN_KEY = "msscan3d_admin_token";
  var API_KEY = "msscan3d_admin_api";
  var cfg = window.MSSCAN_CONFIG || {};

  /* 事件英文代号 -> 中文友好名称映射表 */
  var EVENT_LABELS = {
    "gitee_downloader": "国内极速下载器 (Gitee · 367KB)",
    "github_downloader": "海外备用下载器 (GitHub · 367KB)",
    "sdk_zip": "C-SDK 开发套件 (.zip)",
    "manual_pdf": "使用与开发完全手册 v1.2 (PDF)",
    "taobao_store": "点击官方淘宝硬件店",
    "wangwang_chat": "点击旺旺咨询（历史）",
    "live_chat": "点击网页实时在线客服",
    "crisp_msg_sent": "访客在实时对话框发送了消息",
    "hero_download_cta": "首页顶部点击获取下载器"
  };

  var state = {
    demoMode: false,
    days: 7,
    apiBase: "",
    token: "",
    leads: []
  };

  function $(id) {
    return document.getElementById(id);
  }

  /* 友好格式化 UTC ISO 时间为北京时间短格式 */
  function fmtTime(iso) {
    if (!iso) return "-";
    try {
      var d = new Date(iso);
      return d.toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-");
    } catch (e) {
      return iso;
    }
  }

  function labelOf(name) {
    return EVENT_LABELS[name] || name || "-";
  }

  /* --------------------------------------------------------------------------
   * 安全 DOM 辅助函数：只用 textContent，杜绝任何访客输入的 HTML 注入风险
   * -------------------------------------------------------------------------- */
  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  /* --------------------------------------------------------------------------
   * 1. 拉取 GitHub Releases 真实历史下载次数（免登录直读公开 API，永远真实！）
   * -------------------------------------------------------------------------- */
  function loadGithubReleases() {
    var box = $("gh-release-list");
    if (!box) return;
    box.textContent = "";
    box.appendChild(makeEl("p", "body-muted", "正在拉取 GitHub 官方实时下载数据..."));

    var repo = cfg.githubRepo || "ouyangxing3623301986/MSscan3D";
    fetch("https://api.github.com/repos/" + repo + "/releases?per_page=6")
      .then(function (r) {
        if (!r.ok) throw new Error("GitHub API 状态 " + r.status);
        return r.json();
      })
      .then(function (releases) {
        box.textContent = "";
        var total = 0;
        var items = [];
        releases.forEach(function (rel) {
          (rel.assets || []).forEach(function (a) {
            var count = Number(a.download_count || 0);
            total += count;
            /* 优先展示核心安装包与开发包 (.exe / .zip)，避免旧模型附件刷屏撑长卡片 */
            if (/\.(exe|zip)$/i.test(a.name || "")) {
              items.push({
                tag: rel.tag_name,
                name: a.name,
                count: count,
                mb: (Number(a.size || 0) / (1024 * 1024)).toFixed(2)
              });
            }
          });
        });

        var totalEl = $("gh-total-downloads");
        if (totalEl) totalEl.textContent = total.toLocaleString();

        if (!items.length) {
          box.appendChild(makeEl("p", "body-muted", "暂无 Release 附件记录。"));
          return;
        }

        items.forEach(function (it) {
          var row = makeEl("div", "spec-row");
          var left = makeEl("span", "", it.tag + " · " + it.name + " (" + it.mb + " MB)");
          var right = makeEl("strong", "mono-num", it.count.toLocaleString() + " 次");
          row.appendChild(left);
          row.appendChild(right);
          box.appendChild(row);
        });
      })
      .catch(function () {
        box.textContent = "";
        box.appendChild(makeEl("p", "body-muted", "暂时无法直连 GitHub API（可能是当前网络受限或触发匿名限频），稍后点刷新重试即可。"));
      });
  }

  /* --------------------------------------------------------------------------
   * 2. 渲染整套数据看板（真实 Cloudflare 数据与演练预览共用同一套视图引擎）
   * -------------------------------------------------------------------------- */
  function renderDashboard(stats, leads) {
    state.leads = leads || [];
    var s = stats.summary || {};
    var range = s.range || {};
    var today = s.today || {};
    var total = s.total || {};

    $("kpi-pv").textContent = Number(range.pv || 0).toLocaleString();
    $("kpi-pv-sub").textContent = "今日 " + Number(today.pv || 0) + " · 累计 " + Number(total.pv || 0);

    $("kpi-uv").textContent = Number(range.uv || 0).toLocaleString();
    $("kpi-uv-sub").textContent = "今日 " + Number(today.uv || 0) + " · 累计 " + Number(total.uv || 0);

    $("kpi-dl").textContent = Number(range.downloads || 0).toLocaleString();
    $("kpi-dl-sub").textContent = "今日 " + Number(today.downloads || 0) + " · 累计 " + Number(total.downloads || 0);

    $("kpi-intent").textContent = Number(range.intents || 0).toLocaleString();
    $("kpi-intent-sub").textContent = "累计留资 " + Number(s.leadsTotal || 0) + " 条";

    var unreadBadge = $("kpi-unread-badge");
    if (unreadBadge) {
      var unread = Number(s.leadsUnread || 0);
      unreadBadge.textContent = unread + " 条待跟进";
      unreadBadge.style.display = unread > 0 ? "inline-flex" : "none";
    }

    renderTrendChart(stats.dailyTrend || []);
    renderRankList($("rank-downloads"), stats.downloadsByItem || [], function (r) { return labelOf(r.name); });
    renderRankList($("rank-pages"), stats.topPages || [], function (r) { return r.page; });
    renderRankList($("rank-cities"), stats.topCities || [], function (r) { return r.location; });
    renderRankList($("rank-intents"), stats.intentsByItem || [], function (r) { return labelOf(r.name); });
    renderRecentTable(stats.recentActions || []);
    renderLeadsTable(state.leads);
    renderConfigStatus();
  }

  function renderTrendChart(days) {
    var box = $("trend-chart");
    if (!box) return;
    box.textContent = "";
    if (!days.length) {
      box.appendChild(makeEl("p", "body-muted", "该时间范围内暂无浏览记录。"));
      return;
    }
    var maxVal = 1;
    days.forEach(function (d) {
      maxVal = Math.max(maxVal, Number(d.pv || 0), Number(d.downloads || 0));
    });

    days.forEach(function (d) {
      var col = makeEl("div", "trend-col");
      var stack = makeEl("div", "trend-bar-stack");

      var pvH = Math.max(6, Math.round((Number(d.pv || 0) / maxVal) * 100));
      var dlH = Math.max(4, Math.round((Number(d.downloads || 0) / maxVal) * 100));

      var barPv = makeEl("div", "bar-pv");
      barPv.style.height = pvH + "%";
      barPv.title = d.day + " 浏览: " + (d.pv || 0) + " / 独立访客: " + (d.uv || 0);

      var barDl = makeEl("div", "bar-dl");
      barDl.style.height = dlH + "%";
      barDl.title = d.day + " 下载点击: " + (d.downloads || 0);

      stack.appendChild(barPv);
      stack.appendChild(barDl);
      col.appendChild(stack);
      col.appendChild(makeEl("span", "trend-day", String(d.day || "").slice(5)));
      box.appendChild(col);
    });
  }

  function renderRankList(container, rows, labelFn) {
    if (!container) return;
    container.textContent = "";
    if (!rows.length) {
      container.appendChild(makeEl("p", "body-muted", "暂无记录"));
      return;
    }
    var maxCount = Math.max.apply(null, rows.map(function (r) { return Number(r.count || 0); })) || 1;
    rows.forEach(function (r) {
      var row = makeEl("div", "rank-row");
      var meta = makeEl("div", "rank-meta");
      meta.appendChild(makeEl("span", "", labelFn(r)));
      meta.appendChild(makeEl("strong", "mono-num", Number(r.count || 0).toLocaleString()));

      var track = makeEl("div", "rank-track");
      var fill = makeEl("div", "rank-fill");
      fill.style.width = Math.max(4, Math.round((Number(r.count || 0) / maxCount) * 100)) + "%";
      track.appendChild(fill);

      row.appendChild(meta);
      row.appendChild(track);
      container.appendChild(row);
    });
  }

  function renderRecentTable(rows) {
    var tbody = $("recent-events-tbody");
    if (!tbody) return;
    tbody.textContent = "";
    if (!rows.length) {
      var emptyTr = makeEl("tr");
      var td = makeEl("td", "body-muted", "暂无最近行为流水");
      td.colSpan = 5;
      emptyTr.appendChild(td);
      tbody.appendChild(emptyTr);
      return;
    }

    rows.forEach(function (r) {
      var tr = makeEl("tr");
      tr.appendChild(makeEl("td", "mono-num", fmtTime(r.created_at)));

      var tdType = makeEl("td");
      var pillClass = r.event_type === "download" ? "tag-pill tag-download"
        : (r.event_type === "intent" ? "tag-pill tag-intent" : "tag-pill tag-pageview");
      var pillText = r.event_type === "download" ? "下载点击"
        : (r.event_type === "intent" ? "商务意向" : "浏览页面");
      tdType.appendChild(makeEl("span", pillClass, pillText));
      tr.appendChild(tdType);

      tr.appendChild(makeEl("td", "", labelOf(r.event_name)));
      var loc = [r.country, r.region, r.city].filter(Boolean).join(" · ") || "未知";
      tr.appendChild(makeEl("td", "", loc));
      tr.appendChild(makeEl("td", "", r.device === "mobile" ? "手机" : "电脑"));
      tbody.appendChild(tr);
    });
  }

  function renderLeadsTable(rows) {
    var tbody = $("leads-tbody");
    if (!tbody) return;
    tbody.textContent = "";

    var kw = (($("lead-search") && $("lead-search").value) || "").trim().toLowerCase();
    var filtered = rows.filter(function (r) {
      if (!kw) return true;
      return (
        String(r.name || "").toLowerCase().includes(kw) ||
        String(r.contact || "").toLowerCase().includes(kw) ||
        String(r.part_desc || "").toLowerCase().includes(kw) ||
        String(r.city || "").toLowerCase().includes(kw)
      );
    });

    if (!filtered.length) {
      var emptyTr = makeEl("tr");
      var td = makeEl("td", "body-muted", "暂无符合条件的客户寄样/咨询记录");
      td.colSpan = 6;
      emptyTr.appendChild(td);
      tbody.appendChild(emptyTr);
      return;
    }

    filtered.forEach(function (lead) {
      var tr = makeEl("tr");
      tr.appendChild(makeEl("td", "mono-num", fmtTime(lead.created_at)));
      tr.appendChild(makeEl("td", "", lead.name));
      tr.appendChild(makeEl("td", "mono-num", lead.contact));
      tr.appendChild(makeEl("td", "", lead.part_desc));
      var loc = [lead.country, lead.region, lead.city].filter(Boolean).join(" · ") || "未知";
      tr.appendChild(makeEl("td", "", loc));

      var tdStatus = makeEl("td");
      var sel = makeEl("select", "status-select");
      [
        ["new", "待跟进"],
        ["contacted", "已联系"],
        ["closed", "已归档"]
      ].forEach(function (opt) {
        var o = document.createElement("option");
        o.value = opt[0];
        o.textContent = opt[1];
        if (lead.status === opt[0]) o.selected = true;
        sel.appendChild(o);
      });

      sel.addEventListener("change", function () {
        updateLeadStatus(lead.id, sel.value);
      });
      tdStatus.appendChild(sel);
      tr.appendChild(tdStatus);
      tbody.appendChild(tr);
    });
  }

  function renderConfigStatus() {
    var apiVal = state.apiBase || cfg.apiBase || "";
    var clarityVal = cfg.clarityId || "";
    if ($("cfg-api-status")) {
      $("cfg-api-status").textContent = apiVal ? ("已配置：" + apiVal) : "尚未绑定（请按部署指南完成 Cloudflare 部署后填入 js/site-config.js）";
    }
    if ($("cfg-clarity-status")) {
      $("cfg-clarity-status").textContent = clarityVal ? ("已激活：ID " + clarityVal) : "已预留开关（去 clarity.microsoft.com 获取 10 位 ID 填入即可开启热力图）";
    }
    var crispVal = cfg.crispWebsiteId || "";
    if ($("cfg-crisp-status")) {
      $("cfg-crisp-status").textContent = crispVal ? ("已激活实时对话框：" + crispVal) : "待填入 Website ID（去 app.crisp.chat 免费注册获取 UUID 填入 js/site-config.js 即刻弹出聊天泡泡）";
    }
  }

  /* --------------------------------------------------------------------------
   * 3. 后端通信：安全登录、拉取统计、更新客户跟进状态
   * -------------------------------------------------------------------------- */
  function fetchLiveAdminData() {
    if (state.demoMode) {
      renderDashboard(buildDemoStats(), buildDemoLeads());
      return;
    }

    var headers = { "Authorization": "Bearer " + state.token };
    Promise.all([
      fetch(state.apiBase + "/api/admin/stats?days=" + state.days, { headers: headers }),
      fetch(state.apiBase + "/api/admin/leads", { headers: headers })
    ])
      .then(function (resList) {
        if (resList[0].status === 401 || resList[1].status === 401) {
          logout("登录已过期，请重新输入管理员口令");
          throw new Error("unauthorized");
        }
        return Promise.all([resList[0].json(), resList[1].json()]);
      })
      .then(function (dataList) {
        renderDashboard(dataList[0], (dataList[1] && dataList[1].leads) || []);
      })
      .catch(function (err) {
        if (err && err.message !== "unauthorized" && window.MSscanToast) {
          window.MSscanToast("数据拉取失败，请检查 Worker 地址与网络");
        }
      });
  }

  function updateLeadStatus(leadId, nextStatus) {
    if (state.demoMode) {
      state.leads.forEach(function (l) { if (l.id === leadId) l.status = nextStatus; });
      if (window.MSscanToast) window.MSscanToast("演练模式：已切换状态");
      return;
    }
    fetch(state.apiBase + "/api/admin/leads/" + leadId, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + state.token
      },
      body: JSON.stringify({ status: nextStatus })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && window.MSscanToast) {
          window.MSscanToast("客户跟进状态已保存");
        }
      });
  }

  /* 导出客户留资为带 UTF-8 BOM 的 CSV（Excel 双击直接打开绝不中文乱码） */
  function exportLeadsCsv() {
    if (!state.leads.length) {
      if (window.MSscanToast) window.MSscanToast("当前没有可导出的客户记录");
      return;
    }
    var esc = function (v) {
      return '"' + String(v || "").replace(/"/g, '""') + '"';
    };
    var lines = ["时间,客户称呼,联系方式,待扫工件与需求,地区,跟进状态"];
    state.leads.forEach(function (l) {
      var loc = [l.country, l.region, l.city].filter(Boolean).join(" ");
      lines.push([fmtTime(l.created_at), l.name, l.contact, l.part_desc, loc, l.status].map(esc).join(","));
    });
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "MSscan3D_客户咨询留资_" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* --------------------------------------------------------------------------
   * 4. 演练预览数据（仅在用户主动点“演练体验”时展示，并明确亮出横幅提示）
   * -------------------------------------------------------------------------- */
  function buildDemoStats() {
    var today = new Date();
    var trend = [];
    var samplePv = [42, 58, 51, 76, 89, 104, 67];
    var sampleDl = [6, 9, 7, 14, 18, 22, 13];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today.getTime() - i * 86400 * 1000);
      trend.push({
        day: d.toISOString().slice(0, 10),
        pv: samplePv[6 - i],
        uv: Math.round(samplePv[6 - i] * 0.62),
        downloads: sampleDl[6 - i]
      });
    }
    return {
      summary: {
        range: { pv: 487, uv: 298, downloads: 89, intents: 34 },
        today: { pv: 67, uv: 41, downloads: 13, intents: 5 },
        total: { pv: 1240, uv: 742, downloads: 215, intents: 88 },
        leadsTotal: 2,
        leadsUnread: 1
      },
      dailyTrend: trend,
      downloadsByItem: [
        { name: "gitee_downloader", count: 58 },
        { name: "manual_pdf", count: 17 },
        { name: "github_downloader", count: 9 },
        { name: "sdk_zip", count: 5 }
      ],
      intentsByItem: [
        { name: "taobao_store", count: 21 },
        { name: "wangwang_chat", count: 13 }
      ],
      topPages: [
        { page: "/index.html", count: 245 },
        { page: "/gallery.html", count: 112 },
        { page: "/download.html", count: 81 },
        { page: "/specs.html", count: 49 }
      ],
      topCities: [
        { location: "浙江 · 杭州", count: 96 },
        { location: "江苏 · 苏州", count: 74 },
        { location: "广东 · 深圳", count: 68 },
        { location: "上海 · 上海", count: 51 }
      ],
      recentActions: [
        { created_at: new Date().toISOString(), event_type: "download", event_name: "gitee_downloader", country: "CN", region: "江苏", city: "南京", device: "desktop" },
        { created_at: new Date(Date.now() - 18 * 60000).toISOString(), event_type: "intent", event_name: "taobao_store", country: "CN", region: "浙江", city: "宁波", device: "mobile" },
        { created_at: new Date(Date.now() - 45 * 60000).toISOString(), event_type: "download", event_name: "manual_pdf", country: "CN", region: "广东", city: "东莞", device: "desktop" }
      ]
    };
  }

  function buildDemoLeads() {
    return [
      { id: 1, created_at: new Date(Date.now() - 3600 * 1000).toISOString(), name: "示例客户 · 李工", contact: "微信演示账号（演练数据）", part_desc: "压铸铝阀体逆向，尺寸约 180mm，需要导出 STEP 实体", country: "CN", region: "江苏", city: "苏州", status: "new" },
      { id: 2, created_at: new Date(Date.now() - 86400 * 1000).toISOString(), name: "示例客户 · 陈经理", contact: "138****0000（演练数据）", part_desc: "CNC 刀具刃口检测，想了解 1200C 旗舰版精度与寄样试扫", country: "CN", region: "广东", city: "深圳", status: "contacted" }
    ];
  }

  /* --------------------------------------------------------------------------
   * 5. 视图切换与事件绑定
   * -------------------------------------------------------------------------- */
  function showDashboardView(isDemo) {
    state.demoMode = !!isDemo;
    $("admin-login-view").style.display = "none";
    $("admin-dashboard-view").style.display = "block";
    $("demo-banner").style.display = state.demoMode ? "flex" : "none";
    fetchLiveAdminData();
    loadGithubReleases();
  }

  function logout(msg) {
    state.token = "";
    state.demoMode = false;
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
    $("admin-dashboard-view").style.display = "none";
    $("admin-login-view").style.display = "block";
    if (msg && $("login-status")) {
      $("login-status").textContent = msg;
      $("login-status").className = "form-status is-warn";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var savedApi = "";
    var savedToken = "";
    try {
      savedApi = sessionStorage.getItem(API_KEY) || "";
      savedToken = sessionStorage.getItem(TOKEN_KEY) || "";
    } catch (e) {}

    state.apiBase = String(cfg.apiBase || savedApi || "").replace(/\/+$/, "");
    if ($("input-api-base")) $("input-api-base").value = state.apiBase;

    /* 若当前标签页已存在有效令牌，直接进入看板 */
    if (savedToken && state.apiBase) {
      state.token = savedToken;
      showDashboardView(false);
    }

    /* 真实后端安全登录 */
    var loginForm = $("admin-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var apiInput = ($("input-api-base").value || "").trim().replace(/\/+$/, "");
        var pwdInput = ($("input-password").value || "");
        var statusEl = $("login-status");

        if (!apiInput) {
          statusEl.textContent = "请先填入已部署的 Cloudflare Worker 地址，或点下方「演练预览」先看后台界面。";
          statusEl.className = "form-status is-warn";
          return;
        }
        if (!pwdInput) {
          statusEl.textContent = "请输入管理员口令。";
          statusEl.className = "form-status is-error";
          return;
        }

        statusEl.textContent = "正在验证管理员口令...";
        statusEl.className = "form-status";

        fetch(apiInput + "/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: pwdInput })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (res.ok && res.data && res.data.token) {
              state.apiBase = apiInput;
              state.token = res.data.token;
              try {
                sessionStorage.setItem(API_KEY, apiInput);
                sessionStorage.setItem(TOKEN_KEY, res.data.token);
              } catch (err) {}
              $("input-password").value = "";
              showDashboardView(false);
            } else {
              statusEl.textContent = (res.data && res.data.error) || "登录失败，请检查口令";
              statusEl.className = "form-status is-error";
            }
          })
          .catch(function () {
            statusEl.textContent = "无法连接到统计后端，请确认 Worker 地址是否正确且已部署。";
            statusEl.className = "form-status is-error";
          });
      });
    }

    /* 一键进入演练预览（含真实 GitHub Releases 实时下载数） */
    if ($("btn-enter-demo")) {
      $("btn-enter-demo").addEventListener("click", function () {
        showDashboardView(true);
      });
    }

    /* 退出登录 / 切换时间范围 / 刷新 / 导出 CSV */
    if ($("btn-logout")) $("btn-logout").addEventListener("click", function () { logout("已安全退出后台"); });
    if ($("btn-exit-demo")) $("btn-exit-demo").addEventListener("click", function () { logout(""); });
    if ($("btn-refresh")) {
      $("btn-refresh").addEventListener("click", function () {
        fetchLiveAdminData();
        loadGithubReleases();
        if (window.MSscanToast) window.MSscanToast("数据已刷新");
      });
    }
    if ($("btn-export-csv")) $("btn-export-csv").addEventListener("click", exportLeadsCsv);
    if ($("lead-search")) {
      $("lead-search").addEventListener("input", function () { renderLeadsTable(state.leads); });
    }

    document.querySelectorAll("[data-range-days]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.days = Number(btn.getAttribute("data-range-days")) || 7;
        document.querySelectorAll("[data-range-days]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        fetchLiveAdminData();
      });
    });

    /* 后台内部三标签切换 */
    document.querySelectorAll("[data-admin-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var id = tab.getAttribute("data-admin-tab");
        document.querySelectorAll("[data-admin-tab]").forEach(function (t) {
          t.classList.toggle("is-active", t === tab);
        });
        document.querySelectorAll(".admin-pane").forEach(function (p) {
          p.classList.toggle("is-active", p.id === id);
        });
      });
    });
  });
})();
