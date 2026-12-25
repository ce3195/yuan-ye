/* 四艺工坊 · 一屏一页强制吸附
   依赖 craft.html 的 html.craftfolio 与 5 个分屏节点：
   .mast / #popbook / #diy（studio.js 注入） / #workbook / footer
   与首页一划一页一致：滚轮一次只翻一屏，键盘可逐屏切换，遮罩打开时自动让出滚动。 */
(function () {
  const root = document.documentElement;
  if (!root.classList.contains("craftfolio") || !document.body.classList.contains("craft")) return;

  const pages = [
    { el: document.querySelector("main .mast"), label: "封面" },
    { el: document.getElementById("popbook"), label: "四艺立体书" },
    { el: document.getElementById("diy"), label: "DIY 风筝工坊" },
    { el: document.getElementById("workbook"), label: "四艺图解读本" },
    { el: document.querySelector("body > footer"), label: "尾声" },
  ].filter((p) => p.el);
  if (pages.length < 2) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  let current = -1;
  let locked = false;
  let lockTimer = 0;
  let armed = true;
  let wakeTimer = 0;
  let acc = 0;
  let lastWheel = 0;
  let scrollRaf = 0;

  const overlayOpen = () =>
    root.classList.contains("tour-lock") ||
    root.classList.contains("diy-lock") ||
    root.classList.contains("kite-show-lock") ||
    root.classList.contains("album-lock") ||
    root.classList.contains("veil-lock") ||
    !!document.querySelector("dialog[open], .diy-overlay.open");

  const tops = () => pages.map((p) => Math.round(p.el.getBoundingClientRect().top + scrollY));

  const nearest = () => {
    const ts = tops();
    let best = 0;
    let gap = Infinity;
    ts.forEach((y, i) => {
      const d = Math.abs(y - scrollY);
      if (d < gap) {
        gap = d;
        best = i;
      }
    });
    return best;
  };

  function setActive(i) {
    if (i === current) return;
    current = i;
    pages.forEach((p, k) => {
      p.el.classList.toggle("is-folio-active", k === i);
    });
  }

  function unlock() {
    if (!locked) return;
    locked = false;
    if (performance.now() - lastWheel < 120) {
      armed = false;
      clearTimeout(wakeTimer);
      wakeTimer = setTimeout(() => {
        armed = true;
        acc = 0;
      }, 160);
    }
  }

  function go(n, opts = {}) {
    n = Math.max(0, Math.min(pages.length - 1, n));
    const top = tops()[n];
    const instant = reduce.matches || opts.instant;
    if (Math.abs(scrollY - top) < 2) {
      setActive(n);
      return;
    }
    locked = true;
    clearTimeout(lockTimer);
    window.scrollTo({ top, behavior: instant ? "instant" : "smooth" });
    lockTimer = setTimeout(unlock, instant ? 80 : 940);
    setActive(n);
  }

  /* —— 滚动时同步页签与明暗主题 —— */
  window.addEventListener(
    "scroll",
    () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        setActive(nearest());
      });
    },
    { passive: true },
  );

  /* —— 滚轮：一次手势只翻一屏 —— */
  window.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      if (overlayOpen()) {
        // 导览 / 弹窗 / DIY 面板打开时，背景页面既不翻屏也不跟着滚
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const t = e.target;
      if (t && t.closest && t.closest(".ai-panel, dialog, .diy-panel")) return;
      e.preventDefault();

      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      if (!armed) {
        clearTimeout(wakeTimer);
        wakeTimer = setTimeout(() => {
          armed = true;
          acc = 0;
        }, 160);
        return;
      }
      if (locked) return;
      if (gap > 180) acc = 0;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      acc += e.deltaY * unit;
      if (Math.abs(acc) < 26) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      go(nearest() + dir);
    },
    { passive: false },
  );

  /* —— 键盘：上下键 / PageUp / PageDown 逐屏；Home / End 首尾 —— */
  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || overlayOpen()) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"], dialog, .ai-panel')) return;
    if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      go((current < 0 ? nearest() : current) + 1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      go((current < 0 ? nearest() : current) - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      go(pages.length - 1);
    }
  });

  /* —— 页内锚点（目录按钮、图解细读、回到封面）交给分页器 —— */
  const anchors = { "#popbook": 1, "#diy": 2, "#workbook": 3, "#folio-end": 4, "#top": 0 };
  document.addEventListener("click", (e) => {
    const a = e.target && e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = a.getAttribute("href");
    if (!(href in anchors)) return;
    e.preventDefault();
    if (href === "#popbook" && a.dataset.art != null && window.kiteFolio) {
      window.kiteFolio.go(Number(a.dataset.art));
    }
    go(anchors[href]);
    try {
      history.replaceState(null, "", href);
    } catch {
      /* 忽略 file:// 下的历史限制 */
    }
  });

  /* 初始高亮：支持直接带 #workbook 等锚点进入 */
  const start = nearest();
  setActive(start);

  // 带锚点直达时，等 #diy 等动态节点与字体排版稳定后重新对齐整屏
  const hashIndex = anchors[location.hash];
  if (hashIndex != null) {
    const align = () => {
      const t = tops()[hashIndex];
      if (Math.abs(scrollY - t) > 1) window.scrollTo(0, t);
      setActive(nearest());
    };
    align();
    requestAnimationFrame(align);
    window.addEventListener("load", align, { once: true });
    setTimeout(align, 320);
  }

  window.__craftPager = {
    pages: pages.map((p) => p.label),
    go,
    nearest,
    tops,
    get index() {
      return current;
    },
  };
})();