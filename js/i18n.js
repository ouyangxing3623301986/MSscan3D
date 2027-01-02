/* ============================================================================
 * MSscan3D 官网 · 中/英双语一键切换词典引擎 (js/i18n.js)
 * ----------------------------------------------------------------------------
 * 作用说明（新手友好设计）：
 *   1. 默认网页源码为地道中文，零延迟直接渲染；
 *   2. 点击右上角「EN / 中文」时，系统自动把页面上所有带 data-i18n="键名" 的文字
 *      瞬间切换为英文或恢复中文，并记住用户选择（跨 4 个页面自动保持同步）；
 *   3. 以后你想改某句英文翻译，直接在这个字典里找到对应键名改文字即可！
 * ============================================================================ */

(function () {
  "use strict";

  var LANG_KEY = "msscan3d_lang";

  /* 英文词典表（键名与各 HTML 元素的 data-i18n 一一对应；中文保留在 HTML 原文中自动缓存） */
  var EN = {
    /* 全站顶栏与页脚 */
    "nav.home": "Overview",
    "nav.gallery": "3D Gallery",
    "nav.specs": "Hardware & SDK",
    "nav.download": "Downloads",
    "nav.cta": "Downloader",
    "nav.themeDark": "Dark",
    "nav.themeLight": "Light",
    "nav.mobileHome": "Overview Home",
    "nav.mobileGallery": "3D Sample Gallery",
    "nav.mobileSpecs": "Hardware & C-SDK v1.2",
    "nav.mobileDownload": "Downloads & Changelog",

    "footer.tagline": "Pure C++17 / Qt6 + proprietary native 3D engine structured-light scanning suite for micron-level reverse engineering and metrology.",
    "footer.colProduct": "Navigation",
    "footer.colSoftware": "Software & SDK",
    "footer.colSupport": "Support & Store",
    "footer.linkOnline": "MSscan3D Downloader (367 KB)",
    "footer.linkSdk": "C-SDK v1.2 Dev Kit",
    "footer.linkManual": "Full User & Dev Manual (PDF)",
    "footer.linkTaobao": "Official Taobao Store",
    "footer.linkWangwang": "Online Technical Support",
    "footer.linkGithub": "GitHub Official Releases",
    "footer.copy": "© 2027 MSscan3D · Optical Metrology Systems",
    "footer.note": "Gallery Light & Dark Modular Architecture · v1.3.3.11",

    /* 首页 Hero */
    "home.eyebrow": "MSscan3D v1.3.3.11 · Pure C++17 / Qt6 + Native 3D Engine",
    "home.title": "Micron Precision. Effortlessly Realized.",
    "home.lead": "Next-generation structured-light 3D scanning powered by our proprietary native 3D engine. From dual-camera hardware-triggered capture and one-click NURBS exact surfacing to Scan-to-CAD metrology and C-SDK v1.2.",
    "home.btnDownload": "Get Official Downloader (367 KB)",
    "home.btnGallery": "Explore 3D Samples",
    "home.btnSpecs": "Hardware & SDK",
    "home.stagePill": "Try Light / Dark Toggle ↗",
    "home.m1Label": "1200C Flagship Peak Accuracy (5 μm)",
    "home.m2Label": "2-in-1 Downloader (Online Install / Offline Save)",
    "home.m3Value": "6.59M Tris",
    "home.m3Label": "0.36s Smart Selection on Native 3D Engine",
    "home.m4Value": "8 Languages",
    "home.m4Label": "61 C-SDK APIs + 87+ Automation Scripts",

    /* 首页 Bento 核心能力 */
    "home.capEyebrow": "Native 3D Engine · v1.3.3.11",
    "home.capTitle": "A Complete 3D Metrology Lab,\nRefined into One Fluid Workspace.",
    "home.capLead": "Rebuilt on a lightweight native 3D engine with 80% smaller footprint, studio 3-point lighting, one-click NURBS surfacing, and built-in incremental updates.",
    "home.b1Title": "Dual-Camera Phase-Shift · Anti-Glare HDR",
    "home.b1Desc": "Microsecond TTL hardware sync with overexposure-healing phase unwrapping and distortion-free HDR captures coin micro-reliefs, cutting edges, and dark metal cleanly.",
    "home.b2Title": "One-Click Exact NURBS & Reverse CAD",
    "home.b2Desc": "Pure-quad G1 smooth B-spline surfacing, automatic Mesh Doctor repair, multi-slice 2D sketching, and 6-DOF gizmo with direct STEP / IGES / DXF export.",
    "home.b3Title": "Scan-to-CAD & Ballbar Metrology",
    "home.b3Desc": "Import native STEP/IGES CAD models for deviation color maps, fit spheres/cylinders/planes, and run VDI 2634 ballbar verification.",
    "home.b4Title": "Zero-App Mobile Wireless Remote",
    "home.b4Desc": "Scan a QR code via WeChat or browser to focus, tune exposure, jog rotary tables, and trigger scans wirelessly.",
    "home.b5Title": "Projector Pattern Editor & C-SDK v1.2",
    "home.b5Desc": "Edit and flash 7 structured-light patterns visually, run 87+ automation commands, and integrate 61 C APIs across 8 UI languages.",

    /* 首页双皮肤对比 */
    "home.skinEyebrow": "Dual Studio Themes · Day & Darkroom",
    "home.skinTitle": "Crisp Paper by Day.\nFocused Obsidian by Night.",
    "home.skinLead": "Switch effortlessly between bright lab light mode and glare-free darkroom mode with vector icons, 4K HiDPI sharpness, and global session undo/redo.",
    "home.skinBadgeL": "Light Studio Workspace",
    "home.skinBadgeR": "Darkroom Workspace",

    /* 首页 3D 精选与收口 */
    "home.s3dEyebrow": "Real Scan Samples · 360° Interactive",
    "home.s3dTitle": "Skip Fake Renders. Inspect Real Meshes.",
    "home.s3dLead": "Every sample below is a real lightweight scan captured by MSscan3D. Drag to rotate and scroll to inspect fine geometry.",
    "home.s3dAll": "Open Cinema Gallery (10 Samples)",
    "home.s3dHint": "Left Drag Rotate · Scroll Zoom · Right Drag Pan",
    "home.ctaEyebrow": "Ready for Micron-Level 3D Digitization?",
    "home.ctaTitle": "Grab the 367 KB Downloader or Customize Hardware.",
    "home.ctaLead": "One tiny downloader supports both 1-click online installation and saving the verified offline package for air-gapped factory PCs.",
    "home.ctaBtn1": "Go to Download Center",
    "home.ctaBtn2": "Official Hardware Store",
    "home.ctaBtn3": "Consult an Engineer",

    /* 3D 展厅页 */
    "gal.eyebrow": "10 Verified Real Scans · Cinema Single-Viewport Engine",
    "gal.title": "3D Scan Sample Gallery",
    "gal.lead": "One dedicated cinema 3D viewport keeps every device smooth with zero blank cards. Filter by industry and click any sample below to inspect.",
    "gal.fAll": "All (10)",
    "gal.fInd": "Industrial",
    "gal.fPre": "Micro & Dental",
    "gal.fCon": "Consumer & Art",
    "gal.ctrlRotate": "Auto-Rotate",
    "gal.ctrlReset": "Reset View",
    "gal.ctrlLight": "Studio Light",
    "gal.ctrlFull": "Fullscreen",
    "gal.listTitle": "Select a Sample to Load in Cinema Stage",

    /* 硬件与 SDK 页 */
    "spec.eyebrow": "Optical Hardware & Industrial C-SDK v1.2",
    "spec.title": "Engineered for Every Micron.",
    "spec.lead": "Built on the same high-rigidity CNC optical frame, choose between the value-packed Standard Edition or the 12MP 1200C Flagship.",
    "spec.stdTag": "Standard Edition · High Value",
    "spec.stdName": "MSscan Standard",
    "spec.stdDesc": "Ideal for makers, university teaching labs, medium-sized mechanical reverse engineering, and 3D printing.",
    "spec.proTag": "Flagship · Commercial Metrology",
    "spec.proName": "MSscan 1200C Flagship",
    "spec.proDesc": "Built for precision molds, CNC inserts, dental labs, automotive parts, and automated production inspection.",
    "spec.btnBuyStd": "View Taobao Kit",
    "spec.btnQuote": "Request Quote →",
    "spec.btnBuyPro": "Order 1200C Flagship",
    "spec.btnTrial": "Book Free Sample Scan",
    "spec.sdkEyebrow": "C-SDK v1.2 · 61 Pure C APIs + 87+ Scripts",
    "spec.sdkTitle": "Integrate Robots & Production Lines in 10 Lines.",
    "spec.sdkLead": "Single zero-dependency MSscan3D_SDK.dll supports 4 connection modes (attach live GUI or headless daemon), zero-copy shared-memory mesh reads, and 87+ automation scripts.",
    "spec.sdkBtn": "Download C-SDK Package",
    "spec.copyBtn": "Copy Code",

    /* 下载与更新日志页 */
    "dl.eyebrow": "v1.3.3.11 Official Channel · Verified by SHA-256 & Ed25519",
    "dl.title": "Downloads & Release Notes",
    "dl.lead": "Start with our ultra-light 367 KB Official Downloader — choose 1-click online installation or save the verified offline package for air-gapped computers.",
    "dl.heroTag": "Recommended · Only 367.5 KB · 2-in-1 Modes",
    "dl.heroTitle": "MSscan3D Official Downloader (v1.3.3.11)",
    "dl.heroDesc": "Automatically fetches the latest verified release chunks with resume support, SHA-256 + Ed25519 integrity verification, and built-in incremental updates.",
    "dl.mode1Title": "Mode 1 · 1-Click Online Install",
    "dl.mode1Desc": "Double-click to stream high-speed chunks and install directly. Includes MSscan3D_Updater for future delta updates.",
    "dl.mode2Title": "Mode 2 · Save Offline Installer",
    "dl.mode2Desc": "Switch to offline download mode to assemble and save the verified full installer (~177.9 MB) for offline factory PCs.",
    "dl.btnGitee": "China High-Speed Mirror (Gitee · 367 KB)",
    "dl.btnGithub": "Global Mirror (GitHub · 367 KB)",
    "dl.sdkTitle": "MSscan3D C-SDK Dev Kit",
    "dl.sdkDesc": "Includes MSscan3D_SDK.dll (61 C APIs), headers, and ready-to-run Python / C++ / C# automation projects.",
    "dl.sdkBtn": "Download SDK (.zip)",
    "dl.docTitle": "Complete User & Dev Manual v1.2",
    "dl.docDesc": "Comprehensive illustrated guide covering setup, calibration, scanning, NURBS reverse engineering, and scripting.",
    "dl.docBtn": "Open / Download Manual (PDF)",
    "dl.logEyebrow": "Native Engine Milestones",
    "dl.logTitle": "v1.3.3.11 Release Changelog",
    "dl.faqEyebrow": "Quick Answers",
    "dl.faqTitle": "Installation & Usage FAQ",

    /* 在线寄样试扫与咨询留资表单 */
    "lead.title": "Book a Free Sample Scan / Hardware Consultation",
    "lead.sub": "Leave your contact and part details — an engineer will reach out to arrange a free test scan and send raw 3D mesh data.",
    "lead.nameLabel": "Your Name / Company",
    "lead.contactLabel": "WeChat / Phone / Email",
    "lead.descLabel": "Part Dimensions, Material & Accuracy Target",
    "lead.submit": "Submit Request"
  };

  /* 保存 HTML 原始中文文本，切回中文时 100% 精准复原 */
  var zhCache = new Map();

  function getSavedLang() {
    try {
      return localStorage.getItem(LANG_KEY) === "en" ? "en" : "zh";
    } catch (e) {
      return "zh";
    }
  }

  function applyLanguage(lang) {
    var isEn = lang === "en";
    document.documentElement.setAttribute("lang", isEn ? "en" : "zh-CN");
    document.documentElement.setAttribute("data-lang", isEn ? "en" : "zh");

    /* 1. 遍历页面所有带 data-i18n 属性的文本节点 */
    var nodes = document.querySelectorAll("[data-i18n]");
    nodes.forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!zhCache.has(el)) {
        zhCache.set(el, el.innerHTML);
      }
      if (isEn && EN[key]) {
        /* 保留换行符为 <br />，兼顾多行大标题排版 */
        el.innerHTML = EN[key].replace(/\n/g, "<br />");
      } else {
        el.innerHTML = zhCache.get(el);
      }
    });

    /* 2. 更新右上角语言按钮文字（中文模式下显示 "EN"，英文模式下显示 "中文"） */
    var toggles = document.querySelectorAll("[data-lang-toggle]");
    toggles.forEach(function (btn) {
      btn.textContent = isEn ? "中文" : "EN";
      btn.setAttribute("aria-label", isEn ? "Switch to Chinese" : "Switch to English");
    });

    /* 3. 派发自定义事件，通知 3D 展厅等动态模块同步语言状态 */
    document.dispatchEvent(new CustomEvent("msscan:langchange", { detail: { lang: lang } }));
  }

  /* 暴露轻量方法供 main.js 调用 */
  window.MSscanI18n = {
    getLang: getSavedLang,
    applyLanguage: applyLanguage,
    init: function () {
      var initial = getSavedLang();
      applyLanguage(initial);

      document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var next = document.documentElement.getAttribute("data-lang") === "en" ? "zh" : "en";
          try {
            localStorage.setItem(LANG_KEY, next);
          } catch (e) {}
          applyLanguage(next);
          if (typeof window.MSscanToast === "function") {
            window.MSscanToast(next === "en" ? "Switched to English" : "已切换为简体中文");
          }
        });
      });
    }
  };
})();
