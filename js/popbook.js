/* ============================================================
   四艺立体书 · 翻页、拖拽、滑轨、纸声与细读弹窗
   依赖 craft.html 中的 #popbook 静态结构
   ============================================================ */
(() => {
  const root = document.getElementById("popbook");
  if (!root) return;

  const $ = (sel, scope = root) => scope.querySelector(sel);
  const $$ = (sel, scope = root) => Array.from(scope.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const pad = (n) => String(n).padStart(2, "0");
  const smooth = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.classList.add("bk-js");

  const SPREADS = [
    {
      key: "扎",
      folio: "第 1 艺 / 04 · 骨架",
      title: "给风一副骨架",
      sub: "选竹 · 劈篾 · 弯弧 · 扎线",
      hint: "按住纸页向左拖，给骨架上第一层纸衣。",
      note: "先选匀直竹条，从正中托起看两头是否平衡；再弯出相近的弧度，用细线扎牢交点。看似对称的翅膀，还要有相近的回弹。",
      lead: "扎，是四艺的起手。竹条选得匀、弯得顺、扎得牢，纸鸢迎风时才不会偏斜。",
      tools: "竹篾 · 棉线 · 剪刀 · 小刀",
      steps: [
        ["选竹", "挑匀直、无裂口的竹条，先看韧性，再看粗细。"],
        ["劈篾", "顺着竹纹劈开，把厚薄修得一致，左右才容易对称。"],
        ["弯弧", "从正中托起找平衡，再轻轻压弯，比较两端的回弹。"],
        ["扎牢", "依图样弯出弧线，用细线绕紧交点，打成不易松脱的结。"],
      ],
      tip: "骨架周正，左右均衡。看似对称的翅膀，还要有相近的弹性。",
    },
    {
      key: "糊",
      folio: "第 2 艺 / 04 · 纸衣",
      title: "给骨架穿纸衣",
      sub: "比形 · 留边 · 薄浆 · 绷平",
      hint: "再翻一页，看颜色怎样一点点爬上来。",
      note: "蒙面前先比一比轮廓，多留窄窄一圈；糨糊涂薄，纸边翻过竹条轻轻按住，等它自然干透。太紧会牵扯骨架，太松又容易兜出深褶。",
      lead: "糊，是给骨架上纸衣。纸面要平展，松紧要一致，风才会稳稳托住它。",
      tools: "绵纸 / 宣纸 · 糨糊 · 排刷 · 剪刀",
      steps: [
        ["比形", "把骨架平放在纸上，沿轮廓比一比大小与朝向。"],
        ["留边", "在轮廓外多留一圈窄边，用来翻过竹条包住骨架。"],
        ["薄浆", "糨糊涂薄、涂匀，纸边翻过竹条后轻轻按压贴合。"],
        ["绷平", "放在通风处自然阴干，避免暴晒；太紧或太松都要及时调整。"],
      ],
      tip: "贴合平展，松紧一致。纸边留得够，包过竹条才服帖。",
    },
    {
      key: "绘",
      folio: "第 3 艺 / 04 · 设色",
      title: "把花画给天空看",
      sub: "定主色 · 分远近 · 勾墨线 · 点花蕊",
      hint: "翻到最后一艺，把画好的纸鸢交给风。",
      note: "先用大块的红、黄、绿安排主次，再用墨线隔开颜色，最后添上翎毛和花蕊。有些工序也会先绘好纸面再裱糊。",
      lead: "绘，是替纸鸢点染神采。放在桌上看是一瓣花，升到天上，先要被看见的是色块与轮廓。",
      tools: "毛笔 · 国画颜料 · 墨 · 调色碟",
      steps: [
        ["定主色", "先选朱砂、石青、藤黄或松绿，用大色块分出主次。"],
        ["分远近", "重彩在前、淡色在后，让纹样升空后仍能一眼看清。"],
        ["勾墨线", "等底色干透，用墨线隔开相邻颜色，轮廓立刻精神起来。"],
        ["点花蕊", "最后添翎毛、花蕊与云纹，疏密有致，不必处处填满。"],
      ],
      tip: "轮廓鲜明，疏密有致。远看色块，近看笔意。",
    },
    {
      key: "放",
      folio: "第 4 艺 / 04 · 入云",
      title: "在风里找平衡",
      sub: "拴提线 · 辨风向 · 托纸面 · 渐放线",
      hint: "四艺已读完，可以去放飞场亲手试一次。",
      note: "选远离道路、电线和机场的开阔草地，感受风从背后吹来；等风托住纸面，再逐步放线。线松时收一收，风势过大或遇雷雨就停止放飞。",
      lead: "放，是四艺的收笔。好风、好线、好场地，再加一点耐心，纸鸢才会稳稳入云。",
      tools: "提线 · 线轮 · 开阔草地 · 合适风向",
      steps: [
        ["选场地", "远离道路、电线、人群和机场，留意并遵守当地放飞规定。"],
        ["辨风向", "背风而立，感受风从背后吹来；风太弱托不住，风太大先收线。"],
        ["托纸面", "让助手轻托纸鸢，等风把纸面托稳，再顺着风势逐步放线。"],
        ["稳收放", "线松时收一收，线紧时缓缓放；雷雨、大风或靠近障碍物立即收线。"],
      ],
      tip: "顺势收放，安全第一。风势过大或遇雷雨就停止放飞。",
    },
  ];

  const arena = $("#bkArena");
  const book = $("#bkBook");
  const leaves = $$(".bk-leaf", book).sort((a, b) => Number(a.dataset.leaf) - Number(b.dataset.leaf));
  const faces = $$(".bk-face", book);
  const baseLeftFace = $(".bk-base-l .bk-face", book);
  const baseRightFace = $(".bk-base-r .bk-face", book);
  const folioEl = $("#bkFolio");
  const titleEl = $("#bkTitle");
  const subEl = $("#bkSub");
  const hintEl = $("#bkHint");
  const noteTagEl = $("#bkNoteTag");
  const noteTextEl = $("#bkNoteText");
  const counterEl = $("#bkCounter");
  const turnHintEl = $("#bkTurnHint");
  const scrubEl = $("#bkScrub");
  const prevBtn = $("#bkPrev");
  const nextBtn = $("#bkNext");
  const jumps = $$(".bk-jump");
  const readBtn = $("#bkRead");
  const resetBtn = $("#bkReset");
  const soundBtn = $("#bkSound");
  const liveEl = $("#bkLive");
  const modal = $("#bkModal");
  const modalFolio = $("#bkModalFolio");
  const modalTitle = $("#bkModalTitle");
  const modalLead = $("#bkModalLead");
  const modalTools = $("#bkModalTools");
  const modalSteps = $("#bkModalSteps");
  const modalTip = $("#bkModalTip");
  const modalNext = $("#bkModalNext");
  const modalFly = $("#bkModalFly");
  const modalClose = $("#bkModalClose");

  const legacyTabs = $$(".workshop .tabs button", document);
  const legacyMethods = $$(".workshop .method", document);

  const state = {
    pos: 0,
    dir: 1,
    idx: -1,
    legacyIdx: -1,
    boot: 0,
    booted: false,
    bootRaf: 0,
    raf: 0,
    animTarget: null,
    sound: false,
    drag: null,
  };

  // 连点“下一艺/上一艺”时，从上一次翻页的目标继续数，而不是从半路重来
  function stepBase() {
    return state.raf && state.animTarget != null ? state.animTarget : Math.round(state.pos);
  }

  const announce = (text) => {
    if (liveEl) liveEl.textContent = text;
  };

  /* ---------------- 纸声（默认关闭；开启后才创建 AudioContext） ---------------- */
  let audioCtx = null;

  function getAudio() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch {
      return null;
    }
  }

  function rustle(kind) {
    if (!state.sound) return;
    const ctx = getAudio();
    if (!ctx) return;
    try {
      const t = ctx.currentTime;
      const out = ctx.createGain();
      out.connect(ctx.destination);
      out.gain.setValueAtTime(0.0001, t);
      if (kind === "turn") {
        const dur = 0.3;
        out.gain.exponentialRampToValueAtTime(0.075, t + 0.022);
        out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const u = i / len;
          data[i] = (Math.random() * 2 - 1) * (1 - u) * (0.45 + 0.55 * Math.sin(u * Math.PI * 6) ** 2);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = 0.8;
        filter.frequency.setValueAtTime(1450, t);
        filter.frequency.exponentialRampToValueAtTime(2700, t + dur);
        src.connect(filter);
        filter.connect(out);
        src.start(t);
      } else {
        out.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
        out.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
        [660, 990].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = freq;
          g.gain.setValueAtTime(i ? 0.32 : 0.58, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 0.64);
        });
      }
    } catch {
      /* 纸声不可用时静默降级 */
    }
  }

  /* ---------------- 渲染 ---------------- */
  const D = 1.5; // 每层纸的微小厚度（px）

  function applyMeta(i) {
    const d = SPREADS[i];
    folioEl.textContent = d.folio;
    titleEl.textContent = d.title;
    subEl.textContent = d.sub;
    hintEl.textContent = d.hint;
    noteTagEl.textContent = d.key;
    noteTextEl.textContent = d.note;
    jumps.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    root.dataset.page = String(i);
    arena.setAttribute(
      "aria-label",
      `四艺立体书，第 ${i + 1} 艺「${d.key}」：${d.title}。左右拖动纸页翻页，或使用下方滑轨与按钮。`,
    );
  }

  function syncLegacy(i) {
    legacyTabs.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    legacyMethods.forEach((m, j) => {
      m.hidden = j !== i;
    });
  }

  function paint() {
    const pos = clamp(state.pos, 0, 3);
    const idx = Math.round(pos);
    const turning = Math.abs(pos - idx) > 0.003;

    // 翻页叶片：右侧未翻的页在上；翻到左侧后，后翻的页在上
    const raws = [0, 1, 2].map((i) => clamp(pos - i, 0, 1));
    let leftTop = -1;
    for (let i = 0; i < 3; i++) if (raws[i] > 0.5) leftTop = i;
    let rightTop = -1;
    for (let i = 0; i < 3; i++) {
      if (raws[i] < 0.5) {
        rightTop = i;
        break;
      }
    }

    for (const leaf of leaves) {
      const i = Number(leaf.dataset.leaf);
      const raw = raws[i];
      const rad = raw * Math.PI;
      const angle = raw * 180;
      // 在 90° 侧立时切换叠放深度，保证翻过去的纸页压在已翻页之上
      const z = raw <= 0.5 ? (3 - i) * D : -(i + 1) * D;
      leaf.style.transform = `translateZ(${z.toFixed(2)}px) rotateY(${(-angle).toFixed(2)}deg)`;
      leaf.style.setProperty("--shade", Math.sin(rad).toFixed(3));
      const front = leaf.querySelector(".bk-front");
      const back = leaf.querySelector(".bk-back");

      const showFront = i === rightTop || (rightTop >= 0 && i === rightTop + 1 && raws[rightTop] > 0.001);
      const showBack = i === leftTop || (leftTop >= 0 && i === leftTop - 1 && raws[leftTop] < 0.999);
      front.classList.toggle("is-hidden", !showFront);
      back.classList.toggle("is-hidden", !showBack);
    }

    // 底页只在第一个 / 最后一个跨页露出来，避免与翻过来的叶片重影
    if (baseLeftFace) baseLeftFace.classList.toggle("is-hidden", leftTop >= 0);
    if (baseRightFace) baseRightFace.classList.toggle("is-hidden", rightTop >= 0);

    // 每个跨页的立体纸雕开合度
    const rises = [0, 1, 2, 3].map((i) => {
      const s = clamp(1 - Math.abs(pos - i) * 1.72, 0, 1);
      return smooth(s) * state.boot;
    });
    for (const face of faces) {
      face.style.setProperty("--rise", rises[Number(face.dataset.spread)].toFixed(3));
    }

    root.classList.toggle("is-turning", turning);

    if (idx !== state.idx) {
      state.idx = idx;
      applyMeta(idx);
    }

    // 只在一页完全停稳后同步下方读本页签，避免翻页途中把刚点选的页签改回中间页
    if (!turning && state.legacyIdx !== idx) {
      state.legacyIdx = idx;
      syncLegacy(idx);
    }

    const frac = pos - Math.floor(pos);
    if (turning) {
      const progress = state.dir < 0 ? 1 - frac : frac;
      if (state.dir < 0) {
        const from = clamp(Math.ceil(pos - 0.0001), 0, 3);
        counterEl.textContent = `${pad(from + 1)} → ${pad(Math.max(0, from - 1) + 1)}`;
      } else {
        const from = clamp(Math.floor(pos), 0, 2);
        counterEl.textContent = `${pad(from + 1)} → ${pad(from + 2)}`;
      }
      turnHintEl.textContent = `纸页翻动中 · ${Math.round(clamp(progress, 0, 1) * 100)}%`;
    } else {
      counterEl.textContent = `${pad(idx + 1)} / 04`;
      turnHintEl.textContent = "按住纸页左右拖动";
    }

    scrubEl.value = pos.toFixed(2);
    root.style.setProperty("--progress", `${((pos / 3) * 100).toFixed(1)}%`);
    prevBtn.disabled = pos <= 0.002;
    nextBtn.disabled = pos >= 2.998;
    scrubEl.setAttribute(
      "aria-valuetext",
      turning ? `正在翻到第 ${idx + 1} 艺：${SPREADS[idx].key}` : `第 ${idx + 1} 艺：${SPREADS[idx].key} · ${SPREADS[idx].title}`,
    );
  }

  function setPos(value) {
    state.pos = clamp(value, 0, 3);
    paint();
  }

  function cancelAnim() {
    if (state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
  }

  function finishBoot() {
    if (state.bootRaf) {
      cancelAnimationFrame(state.bootRaf);
      state.bootRaf = 0;
    }
    state.boot = 1;
    root.classList.add("is-inview");
  }

  /* ---------------- 翻到某一艺 ---------------- */
  function go(dest, opts = {}) {
    const target = clamp(Math.round(dest), 0, 3);
    cancelAnim();
    state.animTarget = null;
    if (state.boot < 0.55) finishBoot();
    const from = state.pos;
    if (Math.abs(from - target) < 0.002) {
      state.dir = target >= from ? 1 : -1;
      setPos(target);
      return;
    }
    state.dir = target > from ? 1 : -1;
    if (opts.sound !== false) rustle("turn");
    if (reduced.matches || opts.instant) {
      setPos(target);
      announce(`第 ${target + 1} 艺，${SPREADS[target].title}`);
      return;
    }
    const dist = Math.abs(target - from);
    const duration = clamp(500 + dist * 360, 500, 1400);
    const start = performance.now();
    state.animTarget = target;
    const tick = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setPos(from + (target - from) * e);
      if (t < 1) {
        state.raf = requestAnimationFrame(tick);
      } else {
        state.raf = 0;
        state.animTarget = null;
        setPos(target);
        announce(`第 ${target + 1} 艺，${SPREADS[target].title}`);
      }
    };
    state.raf = requestAnimationFrame(tick);
  }

  /* ---------------- 入场：滚动到视野时纸雕立起 ---------------- */
  function startBoot() {
    if (state.booted) return;
    state.booted = true;
    root.classList.add("is-inview");
    if (reduced.matches) {
      state.boot = 1;
      paint();
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / 1150, 0, 1);
      state.boot = 1 - Math.pow(1 - t, 3);
      paint();
      if (t < 1) state.bootRaf = requestAnimationFrame(tick);
      else state.bootRaf = 0;
    };
    state.bootRaf = requestAnimationFrame(tick);
  }

  /* ---------------- 视角回正与轻微视差 ---------------- */
  function resetTilt() {
    arena.style.removeProperty("--rx");
    arena.style.removeProperty("--rz");
    arena.style.removeProperty("--ry");
  }

  function parallax(e) {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    const r = arena.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = clamp((e.clientX - r.left) / r.width, 0, 1) - 0.5;
    const ny = clamp((e.clientY - r.top) / r.height, 0, 1) - 0.5;
    arena.style.setProperty("--ry", `${(nx * 7).toFixed(2)}deg`);
    arena.style.setProperty("--rx", `${(47 - ny * 5).toFixed(2)}deg`);
    arena.style.setProperty("--rz", `${(-6 - nx * 2).toFixed(2)}deg`);
  }

  /* ---------------- 拖动纸页 ---------------- */
  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    cancelAnim();
    state.animTarget = null;
    arena.focus({ preventScroll: true });
    state.drag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPos: state.pos,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
      moved: false,
    };
    try {
      arena.setPointerCapture(e.pointerId);
    } catch {
      /* 忽略 */
    }
  }

  function onPointerMove(e) {
    const d = state.drag;
    if (!d) {
      parallax(e);
      return;
    }
    if (e.pointerId !== d.id) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.4 && e.pointerType !== "mouse") {
        // 竖向手势交还给页面滚动
        state.drag = null;
        return;
      }
      d.moved = true;
      root.classList.add("is-dragging");
      rustle("turn");
    }
    const span = Math.min(720, Math.max(190, arena.clientWidth * 0.42));
    state.dir = dx < 0 ? 1 : -1;
    setPos(d.startPos - dx / span);
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.vx = (e.clientX - d.lastX) / dt;
    d.lastX = e.clientX;
    d.lastT = now;
    if (e.cancelable) e.preventDefault();
  }

  function onPointerUp(e) {
    const d = state.drag;
    if (!d || e.pointerId !== d.id) return;
    state.drag = null;
    root.classList.remove("is-dragging");
    try {
      if (arena.hasPointerCapture(e.pointerId)) arena.releasePointerCapture(e.pointerId);
    } catch {
      /* 忽略 */
    }
    if (!d.moved) return;
    let target = Math.round(state.pos);
    if (Math.abs(d.vx) > 0.45 && e.type === "pointerup") {
      const now = performance.now();
      if (now - d.lastT < 120) {
        target = d.vx < 0 ? Math.ceil(state.pos - 0.025) : Math.floor(state.pos + 0.025);
      }
    }
    go(target, { sound: false });
  }

  arena.addEventListener("pointerdown", onPointerDown);
  arena.addEventListener("pointermove", onPointerMove);
  arena.addEventListener("pointerup", onPointerUp);
  arena.addEventListener("pointercancel", onPointerUp);
  arena.addEventListener("lostpointercapture", () => {
    if (!state.drag) return;
    state.drag = null;
    root.classList.remove("is-dragging");
    go(Math.round(state.pos), { sound: false });
  });
  arena.addEventListener("pointerleave", () => {
    if (!state.drag) resetTilt();
  });

  /* ---------------- 滑轨、按钮、章节 ---------------- */
  let scrubbing = false;
  let scrubTimer = 0;

  function finishScrub() {
    if (!scrubbing) return;
    scrubbing = false;
    go(Math.round(state.pos), { sound: false });
  }

  scrubEl.addEventListener("pointerdown", () => {
    scrubbing = true;
    cancelAnim();
    if (state.boot < 0.55) finishBoot();
  });
  window.addEventListener("pointerup", finishScrub);
  window.addEventListener("pointercancel", finishScrub);
  scrubEl.addEventListener("input", () => {
    cancelAnim();
    if (state.boot < 0.55) finishBoot();
    const v = Number.parseFloat(scrubEl.value);
    if (!Number.isFinite(v)) return;
    state.dir = v >= state.pos ? 1 : -1;
    setPos(v);
    if (!scrubbing) {
      clearTimeout(scrubTimer);
      scrubTimer = window.setTimeout(() => {
        go(Math.round(state.pos), { sound: false });
      }, 320);
    }
  });

  prevBtn.addEventListener("click", () => go(stepBase() - 1));
  nextBtn.addEventListener("click", () => go(stepBase() + 1));
  jumps.forEach((b, i) => b.addEventListener("click", () => go(i)));

  resetBtn.addEventListener("click", () => {
    resetTilt();
    rustle("chime");
    announce("立体书视角已回正");
  });

  soundBtn.addEventListener("click", () => {
    state.sound = !state.sound;
    soundBtn.setAttribute("aria-pressed", String(state.sound));
    soundBtn.setAttribute("aria-label", state.sound ? "关闭翻页纸声" : "开启翻页纸声");
    if (state.sound) rustle("chime");
    announce(state.sound ? "翻页纸声已开启" : "翻页纸声已关闭");
  });

  // 与下方「图解读本」的四个页签双向联动
  legacyTabs.forEach((b, i) => {
    b.addEventListener("click", () => {
      go(i);
    });
  });

  root.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (modal.open) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(stepBase() + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(stepBase() - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      go(3);
    }
  });

  /* ---------------- 细读弹窗 ---------------- */
  let modalFocus = null;

  function openModal() {
    const d = SPREADS[state.idx < 0 ? 0 : state.idx];
    modalFocus = document.activeElement;
    modalFolio.textContent = `${d.folio} · 细读`;
    modalTitle.textContent = d.title;
    modalLead.textContent = d.lead;
    modalTools.innerHTML = `<b>材料与工具</b><span>${d.tools}</span>`;
    modalSteps.innerHTML = d.steps.map(([t, s]) => `<li><b>${t}</b><span>${s}</span></li>`).join("");
    modalTip.textContent = d.tip;
    modalFly.hidden = state.idx !== 3;
    modalNext.hidden = state.idx === 3;
    if (typeof modal.showModal === "function") {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    if (modalClose) modalClose.focus({ preventScroll: true });
  }

  function closeModal() {
    if (typeof modal.close === "function" && modal.open) modal.close();
    else modal.removeAttribute("open");
  }

  readBtn.addEventListener("click", openModal);
  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  modal.addEventListener("close", () => {
    if (readBtn) readBtn.focus({ preventScroll: true });
    else if (modalFocus && typeof modalFocus.focus === "function") modalFocus.focus({ preventScroll: true });
  });
  modalNext.addEventListener("click", () => {
    const target = clamp((state.idx < 0 ? 0 : state.idx) + 1, 0, 3);
    closeModal();
    go(target);
  });

  /* ---------------- 初始化 ---------------- */
  paint();

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startBoot();
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.18 },
    );
    io.observe(root);
  } else {
    window.setTimeout(startBoot, 260);
  }

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth <= 760 && !state.drag) resetTilt();
    },
    { passive: true },
  );

  // 供课堂演示 / 调试使用
  window.kiteFolio = Object.freeze({
    go,
    getState: () => ({ pos: Number(state.pos.toFixed(3)), page: state.idx, sound: state.sound }),
    openRead: openModal,
  });
})();