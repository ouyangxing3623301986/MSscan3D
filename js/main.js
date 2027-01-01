/* ============================================================================
 * MSscan3D 官网 · 轻量原生交互引擎 (js/main.js)
 * ----------------------------------------------------------------------------
 * 作用说明（纯原生零依赖，全站 4 个页面共用）：
 *   1. 浅色/深色主题一键切换与本地记忆；
 *   2. 中/英文双语切换初始化联动（配合 js/i18n.js）；
 *   3. 手机端汉堡导航抽屉展开/收起；
 *   4. 滚轮丝滑浮现动画（IntersectionObserver）；
 *   5. 首页双皮肤左右拖拽对比滑块（Before / After）；
 *   6. 首页精选 3D 样件切换；
 *   7. 展厅页（gallery.html）巨幕 3D 主展台控制 + 10 件样件点选与分类筛选；
 *   8. SDK 多语言代码窗口切换与一键复制。
 * ============================================================================ */

(function () {
  "use strict";

  var THEME_KEY = "msscan3d_theme";

  /* --------------------------------------------------------------------------
   * 公共工具：底部 2 秒轻提示条（Toast）
   * -------------------------------------------------------------------------- */
  function showToast(message) {
    var toast = document.getElementById("site-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "site-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove("is-show");
    }, 2000);
  }
  window.MSscanToast = showToast;

  /* --------------------------------------------------------------------------
   * 1. 浅色 / 深色主题切换系统
   * -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    var isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(isDark));
    });
  }

  function initThemeToggle() {
    var saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (e) {
      saved = null;
    }
    applyTheme(saved === "dark" ? "dark" : "light");

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var isDark = document.documentElement.getAttribute("data-theme") === "dark";
        var next = isDark ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
        var isEn = document.documentElement.getAttribute("data-lang") === "en";
        showToast(
          next === "dark"
            ? (isEn ? "Switched to Darkroom Theme" : "已切换至深色工业皮肤")
            : (isEn ? "Switched to Light Gallery Theme" : "已切换至奶白画报皮肤")
        );
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 2. 手机端悬浮抽屉菜单
   * -------------------------------------------------------------------------- */
  function initMobileMenu() {
    var toggleBtn = document.querySelector("[data-menu-toggle]");
    var drawer = document.querySelector("[data-mobile-drawer]");
    if (!toggleBtn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle("is-open", open);
      toggleBtn.setAttribute("aria-expanded", String(open));
    }

    toggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!drawer.classList.contains("is-open"));
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("click", function (e) {
      if (!drawer.contains(e.target) && !toggleBtn.contains(e.target)) {
        setOpen(false);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* --------------------------------------------------------------------------
   * 3. 滚轮丝滑浮现动画
   * -------------------------------------------------------------------------- */
  function initScrollReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* --------------------------------------------------------------------------
   * 4. 双皮肤拖拽对比滑块（Before / After）
   * -------------------------------------------------------------------------- */
  function initCompareSliders() {
    document.querySelectorAll("[data-compare-box]").forEach(function (box) {
      var range = box.querySelector("[data-compare-range]");
      if (!range) return;
      var update = function () {
        box.style.setProperty("--split", range.value + "%");
      };
      range.addEventListener("input", update);
      update();
    });
  }

  /* --------------------------------------------------------------------------
   * 5. 首页精选 3D 样件切换（兼容中/英文双语）
   * -------------------------------------------------------------------------- */
  function initHeroModelSwitcher() {
    var viewer = document.getElementById("home-model-viewer");
    var titleEl = document.getElementById("home-model-title");
    var descEl = document.getElementById("home-model-desc");
    var tagEl = document.getElementById("home-model-tag");
    var tabs = document.querySelectorAll("[data-model-src]");
    if (!viewer || !tabs.length) return;

    function syncActiveText(tab) {
      var isEn = document.documentElement.getAttribute("data-lang") === "en";
      if (titleEl) titleEl.textContent = (isEn && tab.getAttribute("data-model-title-en")) || tab.getAttribute("data-model-title") || "";
      if (descEl) descEl.textContent = (isEn && tab.getAttribute("data-model-desc-en")) || tab.getAttribute("data-model-desc") || "";
      if (tagEl) tagEl.textContent = (isEn && tab.getAttribute("data-model-tag-en")) || tab.getAttribute("data-model-tag") || "";
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        viewer.setAttribute("src", tab.getAttribute("data-model-src"));
        syncActiveText(tab);
      });
    });

    /* 语言切换时同步刷新当前选中模型的说明文字 */
    document.addEventListener("msscan:langchange", function () {
      var active = document.querySelector("[data-model-src].is-active");
      if (active) syncActiveText(active);
    });
  }

  /* --------------------------------------------------------------------------
   * 6. 3D 展厅页（gallery.html）：巨幕单视窗引擎 + 10 件点选 + 分类筛选
   *    优势：全局仅维护 1 个 WebGL 上下文，永不掉帧白屏，且支持旋转/光效/全屏！
   * -------------------------------------------------------------------------- */
  function initCinemaGallery() {
    var viewer = document.getElementById("cinema-model-viewer");
    if (!viewer) return;

    var cards = document.querySelectorAll("[data-sample-card]");
    var filters = document.querySelectorAll("[data-filter]");
    var titleEl = document.getElementById("cinema-title");
    var catEl = document.getElementById("cinema-cat");
    var sizeEl = document.getElementById("cinema-size");
    var descEl = document.getElementById("cinema-desc");

    var btnRotate = document.getElementById("btn-toggle-rotate");
    var btnReset = document.getElementById("btn-reset-view");
    var btnLight = document.getElementById("btn-toggle-light");
    var btnFull = document.getElementById("btn-fullscreen");
    var stageBox = document.getElementById("cinema-stage-box");

    var brightLight = false;

    function renderCardToStage(card, shouldScroll) {
      cards.forEach(function (c) {
        c.classList.toggle("is-selected", c === card);
      });

      var isEn = document.documentElement.getAttribute("data-lang") === "en";
      var src = card.getAttribute("data-src");
      if (src && viewer.getAttribute("src") !== src) {
        viewer.setAttribute("src", src);
      }
      if (titleEl) titleEl.textContent = (isEn && card.getAttribute("data-title-en")) || card.getAttribute("data-title") || "";
      if (catEl) catEl.textContent = (isEn && card.getAttribute("data-cat-en")) || card.getAttribute("data-cat-label") || "";
      if (sizeEl) sizeEl.textContent = card.getAttribute("data-size") || "";
      if (descEl) descEl.textContent = (isEn && card.getAttribute("data-desc-en")) || card.getAttribute("data-desc") || "";

      if (shouldScroll && stageBox) {
        stageBox.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        renderCardToStage(card, true);
      });
    });

    /* 行业分类一键筛选 */
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-filter");
        filters.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        cards.forEach(function (card) {
          var cat = card.getAttribute("data-category");
          card.style.display = (target === "all" || cat === target) ? "" : "none";
        });
      });
    });

    /* 工具栏：自动旋转开关 */
    if (btnRotate) {
      btnRotate.addEventListener("click", function () {
        var on = viewer.hasAttribute("auto-rotate");
        if (on) {
          viewer.removeAttribute("auto-rotate");
          btnRotate.classList.remove("is-active");
        } else {
          viewer.setAttribute("auto-rotate", "");
          btnRotate.classList.add("is-active");
        }
      });
    }

    /* 工具栏：重置相机视角 */
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        viewer.cameraOrbit = "auto auto auto";
        viewer.fieldOfView = "auto";
        if (typeof viewer.jumpCameraToGoal === "function") {
          viewer.jumpCameraToGoal();
        }
        var isEn = document.documentElement.getAttribute("data-lang") === "en";
        showToast(isEn ? "Camera view reset" : "已重置 3D 视角");
      });
    }

    /* 工具栏：切换柔和画廊光 / 高对比工业光 */
    if (btnLight) {
      btnLight.addEventListener("click", function () {
        brightLight = !brightLight;
        viewer.setAttribute("exposure", brightLight ? "1.35" : "1.0");
        viewer.setAttribute("shadow-intensity", brightLight ? "1.1" : "0.7");
        btnLight.classList.toggle("is-active", brightLight);
      });
    }

    /* 工具栏：全屏沉浸检视 */
    if (btnFull && stageBox) {
      btnFull.addEventListener("click", function () {
        if (!document.fullscreenElement) {
          if (stageBox.requestFullscreen) stageBox.requestFullscreen();
        } else if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      });
    }

    /* 切换语言时同步更新巨幕标题与说明 */
    document.addEventListener("msscan:langchange", function () {
      var selected = document.querySelector("[data-sample-card].is-selected");
      if (selected) renderCardToStage(selected, false);
    });
  }

  /* --------------------------------------------------------------------------
   * 7. SDK 代码窗口：语言切换（Python / C++ / C#）与一键复制
   * -------------------------------------------------------------------------- */
  function initCodeWindows() {
    document.querySelectorAll("[data-code-window]").forEach(function (win) {
      var tabs = win.querySelectorAll("[data-code-lang]");
      var blocks = win.querySelectorAll("[data-code-block]");
      var copyBtn = win.querySelector("[data-code-copy]");

      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          var lang = tab.getAttribute("data-code-lang");
          tabs.forEach(function (t) {
            t.classList.toggle("is-active", t === tab);
          });
          blocks.forEach(function (b) {
            b.classList.toggle("is-active", b.getAttribute("data-code-block") === lang);
          });
        });
      });

      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          var active = win.querySelector(".code-pre.is-active");
          if (!active) return;
          var text = active.textContent.trim();
          var isEn = document.documentElement.getAttribute("data-lang") === "en";
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
              showToast(isEn ? "Code copied to clipboard" : "示例代码已复制到剪贴板");
            });
          } else {
            showToast(isEn ? "Press Ctrl+C to copy" : "请手动选中代码按 Ctrl+C 复制");
          }
        });
      }
    });
  }

  /* 页面加载完成后依次启动各模块 */
  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initMobileMenu();
    initScrollReveal();
    initCompareSliders();
    initHeroModelSwitcher();
    initCinemaGallery();
    initCodeWindows();
    if (window.MSscanI18n) {
      window.MSscanI18n.init();
    }
  });
})();
