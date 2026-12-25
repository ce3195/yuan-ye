/* 鸢野 · 纸鸢小史：数据统计栏数字滚动、项目编号落印 */
(function () {
  "use strict";
  const stats = document.querySelector(".history-stats");
  if (!stats) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const nums = Array.from(stats.querySelectorAll("[data-count]"));
  if (!nums.length) return;

  /* 减少动态：保留 HTML 里的最终数值，不做任何改写 */
  if (reduce.matches) return;

  const cells = nums.map((el) => {
    const to = Number(el.dataset.count);
    const plus = el.dataset.plus === "true";
    const val = document.createElement("span");
    val.className = "stat-val";
    val.textContent = "0";
    el.textContent = "";
    el.appendChild(val);
    if (plus) {
      const sup = document.createElement("sup");
      sup.textContent = "+";
      el.appendChild(sup);
    }
    return { el, val, to, delay: 0, dur: to < 10 ? 800 : 1500 };
  });
  const delays = [0, 160, 300];
  cells.forEach((c, i) => (c.delay = delays[i] ?? i * 140));

  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
  let played = false;

  const finish = () => {
    cells.forEach((c) => {
      c.val.textContent = String(c.to);
      c.el.classList.add("is-counted");
    });
    stats.classList.add("is-done");
  };

  const play = () => {
    if (played) return;
    played = true;
    stats.classList.add("is-live");
    const start = performance.now();
    const tick = (now) => {
      if (reduce.matches) {
        finish();
        return;
      }
      let done = true;
      cells.forEach((c) => {
        const p = Math.max(0, Math.min(1, (now - start - c.delay) / c.dur));
        if (p < 1) done = false;
        if (!c.el.classList.contains("is-counted")) {
          c.val.textContent = String(p >= 1 ? c.to : Math.round(c.to * easeOutQuart(p)));
          if (p >= 1) c.el.classList.add("is-counted");
        }
      });
      if (done) stats.classList.add("is-done");
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio >= 0.3) {
            io.disconnect();
            play();
          }
        });
      },
      { threshold: [0, 0.3, 0.6] },
    );
    io.observe(stats);
  } else play();
})();

/* 鸢野 · 纸鸢小史：形制图谱切换（点击 / 方向键 / Home / End） */
(function () {
  "use strict";
  const tablist = document.querySelector(".forms-tabs");
  if (!tablist) return;
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll("[data-form-panel]"));
  if (!tabs.length || !panels.length) return;

  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      p.hidden = p.dataset.formPanel !== tab.dataset.form;
    });
    if (focus) tab.focus();
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => select(tab, false));
    tab.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(tab);
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      select(next, true);
    });
  });

  const initial = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
  select(initial, false);
})();