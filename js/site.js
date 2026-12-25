"use strict";
const $ = (s, base = document) => base.querySelector(s);
const $$ = (s, base = document) => Array.from(base.querySelectorAll(s));
let timer;
function message(text) {
  const box = $("#notice");
  box.textContent = text;
  box.classList.add("visible");
  clearTimeout(timer);
  timer = setTimeout(() => box.classList.remove("visible"), 3200);
}
function pressed(button, on) {
  button.setAttribute("aria-pressed", String(on));
}
const menu = $(".menu"),
  nav = $("nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("header")) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});
/* 点击左上角 Logo：进入首页并重播开场动画（写入一次性重播标记，由首页开场脚本读取后立即清除） */
const INTRO_REPLAY = "yuanye-overture-replay-v1";
const brandLink = $("header .brand");
if (brandLink) {
  brandLink.title = "鸢野首页 · 点击重播开场";
  brandLink.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try {
      sessionStorage.setItem(INTRO_REPLAY, "1");
    } catch {}
  });
}
const audio = $("#wind"),
  sound = $(".sound");
const WIND_OFF = "yuanye-wind-off-v2";
let soundTouched = false;
const windIsOff = () => {
  try {
    return localStorage.getItem(WIND_OFF) === "1";
  } catch {
    return false;
  }
};
const rememberWind = (off) => {
  try {
    if (off) localStorage.setItem(WIND_OFF, "1");
    else localStorage.removeItem(WIND_OFF);
  } catch {}
};
const syncSoundUI = () => {
  const on = !audio.paused;
  pressed(sound, on);
  $("span", sound).textContent = on ? "关风声" : "开风声";
  sound.setAttribute("aria-label", on ? "关闭风声" : "开启风声");
  if (on) document.body.classList.remove("wind-blocked");
};
async function startWind(report) {
  if (!audio.paused) return true;
  try {
    audio.volume = 0.9;
    await audio.play();
    syncSoundUI();
    return true;
  } catch {
    if (report) message("风声未能播放，请点一下页面或检查设备音量。");
    return false;
  }
}
sound.onclick = async () => {
  soundTouched = true;
  if (!audio.paused) {
    audio.pause();
    rememberWind(true);
    syncSoundUI();
    return;
  }
  if (await startWind(true)) rememberWind(false);
};
for (const type of ["play", "pause"]) audio.addEventListener(type, syncSoundUI);
syncSoundUI();
/* 风声按需加载：浏览器明确允许自动播放时才进页即播；否则先显示提示，首次轻触/按键/滚轮再加载并播放。只有手动点“关风声”才会关闭 */
if (!windIsOff()) {
  const gestures = ["pointerdown", "pointerup", "mousedown", "keydown", "touchstart", "touchend", "click", "wheel"],
    stopWaiting = () => gestures.forEach((t) => removeEventListener(t, retry, true)),
    blocked = () => {
      if (!windIsOff() && audio.paused && !soundTouched) document.body.classList.add("wind-blocked");
    };
  function retry(e) {
    if (soundTouched || windIsOff()) return stopWaiting();
    if (e && e.target && e.target.closest && e.target.closest(".sound")) return;
    startWind(false).then((ok) => {
      if (ok) {
        document.body.classList.remove("wind-blocked");
        stopWaiting();
      }
    });
  }
  gestures.forEach((t) => addEventListener(t, retry, true));
  let autoplay = "disallowed";
  try {
    if (navigator.getAutoplayPolicy) autoplay = navigator.getAutoplayPolicy("mediaelement");
  } catch {}
  if (autoplay === "allowed") startWind(false).then((ok) => (ok ? stopWaiting() : blocked()));
  else blocked();
}
if ($(".hero")) {
  const air = $(".air"),
    slides = $$(".slide"),
    nameTag = $(".current");
  let idx = 0;
  function show(n) {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, i) => (s.hidden = i !== idx));
    $(".silk").hidden = idx !== 0;
    $(".silk").style.display = idx ? "none" : "";
    $(".count b").textContent = String(idx + 1).padStart(2, "0");
    $(".count i").style.setProperty("--part", ((idx + 1) * 100) / slides.length + "%");
    nameTag.firstChild.nodeValue = slides[idx].dataset.name + " ";
    nameTag.href = slides[idx].getAttribute("href");
    $(".game-link").href = "game.html?k=" + nameTag.getAttribute("href").split(".")[0];
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      air.animate(
        [
          { opacity: 0.15, transform: "translate(4%,3%) rotate(4deg)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 520, easing: "ease-out" },
      );
  }
  $(".prev").onclick = () => show(idx - 1);
  $(".next").onclick = () => show(idx + 1);
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || scrollY > innerHeight * 0.65) return;
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });
  let x = 0,
    y = 0;
  air.addEventListener(
    "touchstart",
    (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    { passive: true },
  );
  air.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y))
      show(idx + (dx < 0 ? 1 : -1));
  });
}
const filters = $$(".filters button");
filters.forEach(
  (b, i) =>
    (b.onclick = () => {
      filters.forEach((el) => pressed(el, b === el));
      let n = 0;
      $$(".card").forEach((card) => {
        card.hidden = i > 0 && card.dataset.kind !== b.textContent.trim();
        if (!card.hidden) n++;
      });
      $(".filters span").textContent = `共 ${n} 只`;
    }),
);
const tabs = $$(".tabs button");
tabs.forEach(
  (b, i) =>
    (b.onclick = () => {
      tabs.forEach((el) => pressed(el, b === el));
      $$(".method").forEach((m, j) => (m.hidden = i !== j));
    }),
);
$$(".advance").forEach(
  (b, j) =>
    (b.onclick = () => {
      tabs[j + 1].click();
      tabs[j + 1].focus({ preventScroll: true });
      if ($(".tabs").getBoundingClientRect().top < 0) $(".tabs").scrollIntoView({ block: "start" });
    }),
);
const ink = $("#ink");
if (ink) {
  ink.oninput = () => {
    $(".paint").style.setProperty("--tone", `${ink.value}%`);
    $("output[for=ink]").textContent = `${ink.value}%`;
  };
}
const dialog = $("dialog");
if (dialog) {
  const zoom = $(".zoom");
  if (zoom) zoom.onclick = () => dialog.showModal();
  dialog.onclick = () => dialog.close();
}
/* 首页开场动画：分栏切片换字，横向裂隙揭开首页 */
(function () {
  const veil = $("#overture");
  if (!veil) return;
  const root = document.documentElement;
  const timers = [];
  const anims = [];
  let raf = 0,
    ended = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const play = (el, frames, opts) => {
    const a = el.animate(frames, Object.assign({ fill: "both" }, opts));
    anims.push(a);
    return a;
  };
  const finish = () => {
    if (ended) return;
    ended = true;
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    anims.forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    veil.remove();
    root.classList.remove("veil-lock");
  };
  /* 首次进入自动播一遍，同一标签页会话再回首页直接进入；点击左上角 Logo 会写入重播标记，可随时重播 */
  const SEEN_KEY = "yuanye-overture-seen-v1";
  let seen = false,
    replay = false;
  try {
    replay = sessionStorage.getItem(INTRO_REPLAY) === "1";
    if (replay) sessionStorage.removeItem(INTRO_REPLAY);
    seen = sessionStorage.getItem(SEEN_KEY) === "1";
    if (!seen) sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}
  if (seen && !replay) {
    document.body.classList.add("veil-lifted");
    finish();
    return;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return;
  }
  const cut = 320,
    morph = 1080,
    stagger = 26,
    exit = 660,
    enterDelay = 80,
    enter = 700,
    grow = 2050,
    line = 2750,
    lineDur = 420,
    gapStart = 3140,
    gapDur = 1260,
    liftAt = 3360;
  const COLS = 12,
    ORDER = [4, 9, 1, 11, 6, 0, 8, 3, 10, 2, 7, 5],
    smooth = "cubic-bezier(.76,0,.24,1)",
    out = "cubic-bezier(.22,1,.36,1)";
  function slice(layer) {
    const markup = layer.innerHTML,
      cols = [];
    layer.innerHTML = "";
    for (let i = 0; i < COLS; i++) {
      const col = document.createElement("div");
      col.className = "kcol";
      col.style.left = (i * 100) / COLS + "%";
      col.style.width = 100 / COLS + "%";
      const inner = document.createElement("div");
      inner.className = "kcol-in";
      inner.style.left = -i * 100 + "%";
      inner.style.width = COLS * 100 + "%";
      inner.innerHTML = `<div class="kfit">${markup}</div>`;
      col.appendChild(inner);
      layer.appendChild(col);
      cols.push(inner);
    }
    layer.style.visibility = "visible";
    return cols;
  }
  const oldLayer = $(".layer-old", veil),
    markLayer = $(".layer-mark", veil),
    black = $(".overture-black", veil),
    seams = $$(".overture-seam", veil),
    skip = $(".overture-skip", veil);
  const oldCols = slice(oldLayer),
    markCols = slice(markLayer);
  oldCols.forEach((el, i) => {
    const dir = i % 2 ? -1 : 1;
    play(el, [{ transform: "translateY(0)" }, { transform: `translateY(${dir * 102}%)` }], {
      duration: exit,
      delay: morph + ORDER.indexOf(i) * stagger,
      easing: smooth,
    });
  });
  markCols.forEach((el, i) => {
    const dir = i % 2 ? -1 : 1;
    play(el, [{ transform: `translateY(${-dir * 102}%)` }, { transform: "translateY(0)" }], {
      duration: enter,
      delay: morph + enterDelay + ORDER.indexOf(i) * stagger,
      easing: smooth,
    });
  });
  play(oldLayer, [{ transform: "scale(1.035)" }, { transform: "scale(1)" }], {
    duration: 1500,
    delay: cut,
    easing: "cubic-bezier(.16,1,.3,1)",
  });
  $$(".overture-meta", veil).forEach((el, i) => {
    play(el, [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], {
      duration: 520,
      delay: cut + 80 + i * 70,
      easing: out,
    });
  });
  play(markLayer, [{ transform: "scale(1)" }, { transform: "scale(1.045)" }], {
    duration: 780,
    delay: grow,
    easing: "cubic-bezier(.22,.6,.3,1)",
  });
  play(skip, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: line, easing: "ease-out" });
  at(cut, () => black.remove());
  at(line, () => {
    if (ended) return;
    seams.forEach((s) =>
      play(
        s,
        [
          { transform: "translateY(-50%) scaleX(0)" },
          { transform: "translateY(-50%) scaleX(1)" },
        ],
        { duration: lineDur, easing: out },
      ),
    );
  });
  at(gapStart, () => {
    if (ended) return;
    veil.classList.add("is-slit");
    const h = innerHeight,
      t0 = performance.now();
    const ease = (p) => (p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2);
    const tick = (now) => {
      if (ended) return;
      const p = Math.min(1, (now - t0) / gapDur);
      veil.style.setProperty("--gap", ease(p) * h * 1.06 + "px");
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        document.body.classList.add("veil-lifted");
        finish();
      }
    };
    raf = requestAnimationFrame(tick);
  });
  at(liftAt, () => {
    if (!ended) document.body.classList.add("veil-lifted");
  });
  const bail = () => {
    document.body.classList.add("veil-lifted");
    finish();
  };
  skip.addEventListener("click", bail);
  document.addEventListener("keydown", (e) => {
    if (!ended && e.key === "Escape") bail();
  });
})();
/* 首页一划一页：一次滚轮手势只翻一页，键盘同步逐页，窄屏恢复自然滚动 */
(function () {
  const hero = $(".hero"),
    sel = $("#selection"),
    teaser = $(".teaser"),
    story = $(".home-story"),
    film = $(".home-film"),
    end = $(".index-end");
  if (!document.body.classList.contains("index") || !hero || !sel || !teaser || !story) return;
  const root = document.documentElement,
    nodes = [hero, sel, teaser, story, film, end].filter(Boolean),
    wide = () => matchMedia("(min-width: 761px)").matches,
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let idx = 0,
    locked = false,
    lockTimer = 0,
    armed = true,
    wakeTimer = 0,
    acc = 0,
    lastWheel = 0,
    idleTimer = 0;
  const stops = () => {
    const max = Math.max(0, root.scrollHeight - innerHeight);
    return nodes.map((el, i) =>
      i === nodes.length - 1
        ? Math.round(max)
        : Math.round(el.getBoundingClientRect().top + scrollY),
    );
  };
  const nearest = () => {
    const s = stops();
    let best = 0,
      gap = Infinity;
    s.forEach((y, i) => {
      const d = Math.abs(y - scrollY);
      if (d < gap) {
        gap = d;
        best = i;
      }
    });
    return best;
  };
  const unlock = () => {
    if (!locked) return;
    locked = false;
    root.classList.remove("is-paging");
    if (performance.now() - lastWheel < 120) {
      armed = false;
      clearTimeout(wakeTimer);
      wakeTimer = setTimeout(() => {
        armed = true;
        acc = 0;
      }, 140);
    }
  };
  function go(n) {
    if (!wide()) return;
    const s = stops();
    n = Math.max(0, Math.min(s.length - 1, n));
    if (n === idx && Math.abs(scrollY - s[n]) < 2) return;
    idx = n;
    acc = 0;
    locked = true;
    root.classList.add("is-paging");
    window.scrollTo({
      top: s[n],
      behavior: reduce.matches ? "auto" : "smooth",
    });
    clearTimeout(lockTimer);
    lockTimer = setTimeout(unlock, reduce.matches ? 60 : 820);
  }
  const syncSnap = () => root.classList.toggle("snap-on", wide());
  syncSnap();
  window.__yuanyePager = { stops, go, nearest, wide };
  if (wide() && "scrollRestoration" in history) history.scrollRestoration = "manual";
  idx = location.hash === "#selection" ? 1 : nearest();
  addEventListener("resize", () => {
    syncSnap();
    if (!wide()) {
      clearTimeout(lockTimer);
      locked = false;
      root.classList.remove("is-paging");
      return;
    }
    clearTimeout(lockTimer);
    locked = false;
    idx = nearest();
    window.scrollTo({ top: stops()[idx], behavior: "auto" });
  });
  addEventListener(
    "wheel",
    (e) => {
      if (!wide() || root.classList.contains("veil-lock") || root.classList.contains("is-progress-dragging") || root.classList.contains("album-lock") || root.classList.contains("diy-lock") || root.classList.contains("kite-show-lock") || root.classList.contains("tour-lock")) return;
      if (e.target.closest && e.target.closest(".ai")) {
        if (!e.target.closest(".ai-log")) e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || e.ctrlKey) return;
      e.preventDefault();
      const now = performance.now(),
        gap = now - lastWheel,
        unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1,
        dy = e.deltaY * unit;
      lastWheel = now;
      if (!armed) {
        clearTimeout(wakeTimer);
        wakeTimer = setTimeout(() => {
          armed = true;
          acc = 0;
        }, 140);
        return;
      }
      if (gap > 160) acc = 0;
      acc += dy;
      if (locked || Math.abs(acc) < 24) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      go(idx + dir);
    },
    { passive: false },
  );
  addEventListener(
    "keydown",
    (e) => {
      if (!wide() || root.classList.contains("veil-lock") || root.classList.contains("is-progress-dragging") || root.classList.contains("album-lock") || root.classList.contains("diy-lock") || root.classList.contains("kite-show-lock") || root.classList.contains("tour-lock")) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target,
        tag = t && t.tagName;
      if (t && t.closest && t.closest(".ai")) return;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      const k = e.key;
      if ((k === " " || k === "Spacebar") && (tag === "BUTTON" || tag === "A")) return;
      const nav =
        k === "ArrowDown" ||
        k === "PageDown" ||
        k === " " ||
        k === "Spacebar" ||
        k === "ArrowUp" ||
        k === "PageUp" ||
        k === "Home" ||
        k === "End";
      if (!nav) return;
      e.preventDefault();
      if (locked) return;
      armed = true;
      if (k === "Home") go(0);
      else if (k === "End") go(stops().length - 1);
      else if (k === "ArrowUp" || k === "PageUp") go(idx - 1);
      else go(idx + 1);
    },
    { passive: false },
  );
  addEventListener(
    "scroll",
    () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (locked || !wide() || root.classList.contains("veil-lock") || root.classList.contains("is-progress-dragging") || root.classList.contains("album-lock") || root.classList.contains("diy-lock") || root.classList.contains("kite-show-lock") || root.classList.contains("tour-lock")) return;
        const i = nearest(),
          s = stops()[i];
        idx = i;
        if (Math.abs(scrollY - s) > 2) window.scrollTo({ top: s, behavior: reduce.matches ? "auto" : "smooth" });
      }, 160);
    },
    { passive: true },
  );
})();
/* 首页尾部短片：进入视野才自动播放，离开即暂停；减少动态时保持静止 */
(function () {
  const video = $("#filmVideo");
  if (!video) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  const sync = () => {
    if (reduce.matches) {
      video.pause();
      return;
    }
    if (visible) {
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    } else video.pause();
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          visible = e.isIntersecting && e.intersectionRatio > 0.35;
          sync();
        });
      },
      { threshold: [0, 0.35, 0.6] },
    ).observe(video);
  } else {
    visible = true;
    sync();
  }
  if (reduce.addEventListener) reduce.addEventListener("change", sync);
})();
/* 鼠标拖尾：宣纸金粉与细小纸鸢随指针划过消散（仅桌面指针，减少动态时停用） */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(hover: none)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "cursor-trail";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let w = 0,
    h = 0,
    dpr = Math.min(devicePixelRatio || 1, 2),
    raf = 0;
  const resize = () => {
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener("resize", resize);
  const colors = ["#b72816", "#d4492b", "#e0a43c", "#2f5a4e", "#c98a2e"];
  const parts = [],
    ribbon = [];
  let px = -1,
    py = -1,
    stamp = 0,
    lastFrame = 0;
  const spawn = (x, y, dx, dy, size, kind) => {
    if (parts.length > 150) parts.shift();
    const life = 560 + Math.random() * 560;
    parts.push({
      x,
      y,
      vx: dx * 0.12 + (Math.random() - 0.5) * 28,
      vy: dy * 0.12 + (Math.random() - 0.5) * 28 - 12,
      r: size,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 4.2,
      life,
      max: life,
      color: colors[(Math.random() * colors.length) | 0],
      kind,
    });
  };
  function tick(now) {
    const dt = Math.min(40, lastFrame ? now - lastFrame : 16);
    lastFrame = now;
    ctx.clearRect(0, 0, w, h);
    /* 一缕淡墨风线 */
    while (ribbon.length && now - ribbon[0].t > 240) ribbon.shift();
    if (ribbon.length > 1) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < ribbon.length; i++) {
        const a = ribbon[i - 1],
          b = ribbon[i],
          life = 1 - (now - b.t) / 240;
        if (life <= 0) continue;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(183, 40, 22, ${(life * 0.34).toFixed(3)})`;
        ctx.lineWidth = 0.6 + life * 1.8;
        ctx.stroke();
      }
    }
    const k = dt / 16;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) {
        parts.splice(i, 1);
        continue;
      }
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.vx *= Math.pow(0.955, k);
      p.vy = p.vy * Math.pow(0.955, k) + 0.05 * k;
      p.rot += p.vr * (dt / 1000);
      const a = Math.min(1, p.life / p.max) * 0.92;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (p.kind === "kite") {
        const r = p.r;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.72, 0);
        ctx.lineTo(0, r * 1.35);
        ctx.lineTo(-r * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = a * 0.65;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(0, r * 1.35);
        ctx.moveTo(-r * 0.72, 0);
        ctx.lineTo(r * 0.72, 0);
        ctx.stroke();
      } else if (p.kind === "ring") {
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (parts.length || ribbon.length) raf = requestAnimationFrame(tick);
    else {
      raf = 0;
      lastFrame = 0;
    }
  }
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const x = e.clientX,
        y = e.clientY,
        t = performance.now();
      if (px < 0) {
        px = x;
        py = y;
        ribbon.push({ x, y, t });
        return;
      }
      const dx = x - px,
        dy = y - py,
        dist = Math.hypot(dx, dy);
      if (dist < 1.5) return;
      ribbon.push({ x, y, t });
      if (ribbon.length > 26) ribbon.shift();
      stamp += dist;
      const n = Math.min(5, Math.max(1, Math.floor(dist / 11)));
      for (let i = 0; i < n; i++) {
        const f = (i + 1) / n,
          sx = px + dx * f + (Math.random() - 0.5) * 5,
          sy = py + dy * f + (Math.random() - 0.5) * 5;
        const kite = stamp > 52 && Math.random() < 0.3;
        if (kite) stamp = Math.random() * 22;
        spawn(
          sx,
          sy,
          dx,
          dy,
          kite ? 5.5 + Math.random() * 4 : 1.3 + Math.random() * 2.2,
          kite ? "kite" : Math.random() < 0.24 ? "ring" : "dot",
        );
      }
      px = x;
      py = y;
      if (!raf) raf = requestAnimationFrame(tick);
    },
    { passive: true },
  );
  addEventListener("pointerdown", (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    for (let i = 0; i < 5; i++) {
      const ang = (Math.PI * 2 * i) / 5 + Math.random() * 0.5;
      spawn(e.clientX, e.clientY, Math.cos(ang) * 190, Math.sin(ang) * 190, 2 + Math.random() * 2, i === 0 ? "kite" : "dot");
    }
    if (!raf) raf = requestAnimationFrame(tick);
  });
})();
/* AI 助手：小猫样式全站悬浮入口，本地知识库回答潍坊风筝相关问题 */
(function () {
  if ($(".ai-fab")) return;
  const CAT = `<svg class="cat-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g class="cat-ear cat-ear-l"><path d="M14 29 10.5 12.5c-.4-2.4 1.6-4.2 3.9-3.3L29 16.5" fill="#f7e3c2" stroke="#3b2a20" stroke-width="2.6" stroke-linejoin="round"/><path d="M15.5 23.5 13.7 14c-.1-1 .7-1.7 1.6-1.3l8 4.1" fill="#e7a28c"/></g><g class="cat-ear cat-ear-r"><path d="M50 29 53.5 12.5c.4-2.4-1.6-4.2-3.9-3.3L35 16.5" fill="#f7e3c2" stroke="#3b2a20" stroke-width="2.6" stroke-linejoin="round"/><path d="M48.5 23.5 50.3 14c.1-1-.7-1.7-1.6-1.3l-8 4.1" fill="#e7a28c"/></g><path d="M12.5 33c0-12.8 8.2-20 19.5-20s19.5 7.2 19.5 20c0 12.5-8.4 20.8-19.5 20.8S12.5 45.5 12.5 33Z" fill="#fbf0d9" stroke="#3b2a20" stroke-width="2.6"/><path d="M32 13.5c-3.2 0-6 .9-8.2 2.4 1.7-.3 3.2.1 4.2 1.2 1.2-.9 2.6-1.4 4-1.4s2.8.5 4 1.4c1-1.1 2.5-1.5 4.2-1.2-2.2-1.5-5-2.4-8.2-2.4Z" fill="#e79a5b" opacity=".9"/><path d="M25.5 21.5c1.4 2.2 1.6 4.2 1.4 5.8M32 19.8v7.6M38.5 21.5c-1.4 2.2-1.6 4.2-1.4 5.8" stroke="#cf6b32" stroke-width="2.4" stroke-linecap="round" fill="none"/><g class="cat-eyes"><ellipse cx="23" cy="34" rx="3.4" ry="4" fill="#2e2a24"/><circle cx="24.1" cy="32.6" r="1.2" fill="#fff8e8"/><ellipse cx="41" cy="34" rx="3.4" ry="4" fill="#2e2a24"/><circle cx="42.1" cy="32.6" r="1.2" fill="#fff8e8"/></g><ellipse cx="18" cy="40.5" rx="3.4" ry="2.1" fill="#f3b79a" opacity=".75"/><ellipse cx="46" cy="40.5" rx="3.4" ry="2.1" fill="#f3b79a" opacity=".75"/><path d="M32 39.2c-1.5 0-2.9.9-2.9 1.8 0 .9 1.8 1.8 2.9 1.8s2.9-.9 2.9-1.8c0-.9-1.4-1.8-2.9-1.8Z" fill="#c9503c"/><path d="M32 42.8c0 2.3-2.5 3.3-4.4 2.3M32 42.8c0 2.3 2.5 3.3 4.4 2.3" stroke="#3b2a20" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M8.5 35.5 16 37M8 42l7.8-1.8M55.5 35.5 48 37M56 42l-7.8-1.8" stroke="#3b2a20" stroke-width="1.6" stroke-linecap="round" opacity=".65"/><path d="M20 49.5c3.8 2.4 8 3.6 12 3.6s8.2-1.2 12-3.6" stroke="#b72816" stroke-width="3.8" stroke-linecap="round" fill="none"/><circle cx="32" cy="55.2" r="3.8" fill="#e7b04a" stroke="#9a6a22" stroke-width="1.4"/><circle cx="32" cy="53.8" r="1" fill="#fff2c6"/></svg>`;
  const PAW = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><ellipse cx="6.8" cy="9.2" rx="2.1" ry="2.8"/><ellipse cx="11.8" cy="5.9" rx="2.1" ry="2.9"/><ellipse cx="17.2" cy="9.2" rx="2.1" ry="2.8"/><path d="M12 11.6c-3.4 0-6.2 3-6.2 5.6 0 1.8 1.4 2.9 3.2 2.9 1.2 0 2.1-.5 3-.5s1.8.5 3 .5c1.8 0 3.2-1.1 3.2-2.9 0-2.6-2.8-5.6-6.2-5.6Z"/></svg>`;
  const CAT_FULL = `<svg class="cat-full" viewBox="0 0 100 106" aria-hidden="true" focusable="false"><path class="cat-tail" d="M68 88c12 6 23 1 25-10 1.5-8-2-14-8-14" fill="none" stroke="#3b2a20" stroke-width="9" stroke-linecap="round"/><path d="M68 88c12 6 23 1 25-10 1.5-8-2-14-8-14" fill="none" stroke="#f3dcc0" stroke-width="4.4" stroke-linecap="round"/><path d="M31 92c-4-13 1-25 11-31 5 3 11 4.5 16 4.5s11-1.5 16-4.5c10 6 15 18 11 31-2 7-9 10-15 10H46c-6 0-13-3-15-10Z" fill="#fbf0d9" stroke="#3b2a20" stroke-width="2.8" stroke-linejoin="round"/><path d="M64 66c6 7 8 16 5 25-3 4-7 6-11 7 2-11 1-23 6-32Z" fill="#e79a5b" opacity=".88"/><path d="M44 78c3 6 9 6 12 0-2 10-4 18-6 22-2-4-4-12-6-22Z" fill="#fffaf0" opacity=".7"/><ellipse cx="40" cy="98" rx="8" ry="4.8" fill="#fbf0d9" stroke="#3b2a20" stroke-width="2.6"/><ellipse cx="60" cy="98" rx="8" ry="4.8" fill="#fbf0d9" stroke="#3b2a20" stroke-width="2.6"/><path d="M37.5 100.5v2M41.5 100.5v2M58.5 100.5v2M62.5 100.5v2" stroke="#3b2a20" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><path d="M30 65c12.5 7.5 27.5 7.5 40 0" stroke="#b72816" stroke-width="5.4" stroke-linecap="round" fill="none"/><circle cx="50" cy="72.5" r="4.6" fill="#e7b04a" stroke="#9a6a22" stroke-width="1.5"/><circle cx="50" cy="71" r="1.1" fill="#fff2c6"/><path d="M50 79.5l4.2 4.8-4.2 6-4.2-6Z" fill="#fff2c6" stroke="#9a6a22" stroke-width="1.3" stroke-linejoin="round"/><path d="M50 82l2 2.4-2 3-2-3Z" fill="#b72816"/><g class="cat-ear cat-ear-l"><path d="M22 36 15 12c-.7-3.5 2.2-6 5.4-4.4L44 20" fill="#fbf0d9" stroke="#3b2a20" stroke-width="2.8" stroke-linejoin="round"/><path d="M23.5 28.5 20 17c-.3-1.4 1-2.4 2.2-1.7l10.6 5.4" fill="#e7a28c"/></g><g class="cat-ear cat-ear-r"><path d="M78 36 85 12c.7-3.5-2.2-6-5.4-4.4L56 20" fill="#fbf0d9" stroke="#3b2a20" stroke-width="2.8" stroke-linejoin="round"/><path d="M76.5 28.5 80 17c.3-1.4-1-2.4-2.2-1.7l-10.6 5.4" fill="#e7a28c"/></g><path d="M19 42c0-14.5 12.6-25 31-25s31 10.5 31 25c0 15.6-13.4 26.5-31 26.5S19 57.6 19 42Z" fill="#fbf0d9" stroke="#3b2a20" stroke-width="2.8"/><path d="M50 17c-8.6 0-16.2 2.4-22 7.4 4.3-.4 7.6.4 10 2.5 3.4-2.4 7.6-3.7 12-3.7s8.6 1.3 12 3.7c2.4-2.1 5.7-2.9 10-2.5-5.8-5-13.4-7.4-22-7.4Z" fill="#e79a5b" opacity=".9"/><path d="M41.5 25.5c1.5 3.2 1.8 5.8 1.6 8M50 23.5v10M58.5 25.5c-1.5 3.2-1.8 5.8-1.6 8" stroke="#cf6b32" stroke-width="2.6" stroke-linecap="round" fill="none"/><g class="cat-eyes"><ellipse cx="36.5" cy="43.5" rx="4.4" ry="5.2" fill="#2e2a24"/><circle cx="38" cy="41.6" r="1.6" fill="#fff8e8"/><ellipse cx="63.5" cy="43.5" rx="4.4" ry="5.2" fill="#2e2a24"/><circle cx="65" cy="41.6" r="1.6" fill="#fff8e8"/></g><ellipse cx="29" cy="52" rx="4.8" ry="2.7" fill="#f3b79a" opacity=".8"/><ellipse cx="71" cy="52" rx="4.8" ry="2.7" fill="#f3b79a" opacity=".8"/><path d="M50 49.5c-1.8 0-3.4 1-3.4 2.1 0 1 2.1 2.1 3.4 2.1s3.4-1.1 3.4-2.1c0-1.1-1.6-2.1-3.4-2.1Z" fill="#c9503c"/><path d="M50 53.7c0 2.8-3.1 4-5.6 2.8M50 53.7c0 2.8 3.1 4 5.6 2.8" stroke="#3b2a20" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M12 44.5l10.5 2M11 51.5l11.5-1.8M88 44.5 77.5 46.5M89 51.5 77.5 49.7" stroke="#3b2a20" stroke-width="1.8" stroke-linecap="round" opacity=".65"/></svg>`;
  const DEFAULT_CHIPS = ["潍坊风筝的来历", "四艺是哪四门？", "哪只风筝适合我？", "小游戏怎么玩？", "趣味问答怎么玩？"];
  const KB = [
    {
      k: ["潍坊风筝", "纸鸢", "介绍", "简介", "非遗", "非物质文化遗产", "由来", "起源", "为什么是潍坊", "文化馆", "鸢野"],
      a: `<p>鸢野是一座关于<strong>潍坊风筝</strong>的小小文化馆。潍坊地处山东半岛中部，春多风、雨少；杨家埠的木版年画给了纸鸢最初的颜色，明初风筝从年画铺里飞出。</p><p>2006 年，<strong>风筝制作技艺（潍坊风筝）</strong>列入第一批国家级非物质文化遗产名录（编号 Ⅷ-88）。馆里有五只风筝图鉴、四艺工坊、纸鸢小史、小游戏和趣味问答，可以慢慢逛。</p>`,
      go: [["逛逛风筝图鉴", "gallery.html"], ["读纸鸢小史", "history.html"]],
      s: ["潍坊风筝有哪些种类？", "四艺是哪四门？", "哪只风筝适合我？"],
    },
    {
      k: ["历史", "小史", "纸鸢小史", "什么时候", "年代", "明初", "乾隆", "2006", "沿革", "发展", "年画", "杨家埠", "木版年画", "年画和风筝", "年画与风筝"],
      a: `<p>潍坊风筝兴于<strong>杨家埠</strong>：明初，村里刻版印年画的纸、颜料和画笔在春天有了新用场；<strong>清乾隆年间</strong>，风筝成了当地重要的手工业产品；<strong>2006 年</strong>，「风筝制作技艺（潍坊风筝）」列入第一批国家级非遗名录，项目编号 Ⅷ-88。</p><p>早期流行平展的板子风筝，后来长出硬翅、软翅、立体的筒子，还能把一节节小风筝连成蜈蚣一样的长串。</p>`,
      go: [["去读纸鸢小史", "history.html"]],
      s: ["年画和风筝有什么关系？", "潍坊风筝有哪些类型？"],
    },
    {
      k: ["种类", "类型", "分类", "几种", "几类", "哪些类型", "什么类型", "哪些风筝", "有什么风筝", "潍坊风筝有哪些种类", "硬翅", "软翅", "立体", "板子", "筒子", "蜈蚣", "长串", "骨架", "结构"],
      a: `<p>按骨架和造型，潍坊风筝常见这几类：</p><ul><li><strong>硬翅</strong>：两翼挺括，如牡丹沙燕；</li><li><strong>软翅</strong>：只撑前缘、后缘灵动，如花间彩蝶、锦尾金鱼、碧翼鸣蝉；</li><li><strong>立体</strong>：撑出空间，如莲纹宫灯；</li><li>此外还有平展的<strong>板子风筝</strong>和连缀成串的<strong>蜈蚣长串</strong>。</li></ul>`,
      go: [["打开风筝图鉴", "gallery.html"]],
      s: ["硬翅和软翅有什么区别？", "牡丹沙燕是什么风筝？"],
    },
    {
      k: ["四艺", "扎糊绘放", "四门", "工坊", "制作", "怎么做风筝", "手艺", "工序", "步骤"],
      a: `<p>潍坊风筝的<strong>四艺</strong>是：</p><ul><li><strong>扎</strong>——选竹劈篾，扎出周正均衡的骨架；</li><li><strong>糊</strong>——绵纸覆面，松紧一致、贴合平展；</li><li><strong>绘</strong>——墨线定轮廓，重彩分远近；</li><li><strong>放</strong>——拴好提线，顺势收放。</li></ul><p>在「四艺工坊」里可以逐艺细看，还能拖动滑块给风筝上色。</p>`,
      go: [["走进四艺工坊", "craft.html"]],
      s: ["「扎」有什么讲究？", "怎么安全地放风筝？"],
    },
    {
      k: ["扎骨架", "怎么扎", "扎", "竹篾", "选竹", "绑骨架"],
      a: `<p><strong>扎</strong>：选竹、劈篾，先让两边的力气相等。把竹条从正中托起，看看两头是否平衡；再轻轻压弯，比较两端的回弹。艺人照图样把竹篾弯成弧线，用细线扎牢交点——对称的翅膀，还要有相近的弹性。</p>`,
      go: [["去四艺工坊看「扎」", "craft.html"]],
      s: ["「糊」要注意什么？", "「绘」怎么配色？"],
    },
    {
      k: ["糊", "糨糊", "绵纸", "蒙面", "裱糊", "糊纸"],
      a: `<p><strong>糊</strong>：蒙面前先把骨架放在纸上比一比，沿轮廓多留出一圈包边；糨糊涂薄，纸边翻过竹条按住，等它自然干透。绷得太紧会牵扯骨架，太松又容易兜出深褶。</p>`,
      go: [["去四艺工坊看「糊」", "craft.html"]],
      s: ["「绘」怎么配色？", "四艺是哪四门？"],
    },
    {
      k: ["绘", "上色", "画", "颜料", "毛笔", "配色", "染色", "着色"],
      a: `<p><strong>绘</strong>：墨线定轮廓，重彩分远近。先用大块的红、黄、绿安排主次，再用墨线隔开颜色，最后添上翎毛与花蕊——这样升到天上，隔着线也能认出画里的模样。工坊里还可以拖动滑块给风筝上色。</p>`,
      go: [["去四艺工坊看「绘」", "craft.html"]],
      s: ["「扎」有什么讲究？", "怎么安全地放风筝？"],
    },
    {
      k: ["牡丹沙燕", "沙燕", "燕子", "牡丹"],
      a: `<img class="ai-pic" src="images/swallow.webp" alt="牡丹沙燕"><p><strong>牡丹沙燕</strong> · 硬翅风筝<br>配色：朱砂红 · 石青 · 松烟黑；意趣：燕归花开。</p><p>两翼横展、燕尾深叉，一朵饱满的牡丹正好填在两翼交接处；退后几十步，仍能认出燕子的剪影和胸前那团红。硬翅靠横向竹条撑住翅面上下边，两翼不光要一样长，弯起来的劲儿也要相近。</p>`,
      go: [["看牡丹沙燕图鉴", "swallow.html"]],
      s: ["硬翅和软翅有什么区别？", "推荐一只喜庆的风筝"],
    },
    {
      k: ["花间彩蝶", "彩蝶", "蝴蝶"],
      a: `<img class="ai-pic" src="images/butterfly.webp" alt="花间彩蝶"><p><strong>花间彩蝶</strong> · 软翅风筝<br>配色：藤黄 · 朱砂 · 孔雀蓝；意趣：蝶恋春光。</p><p>前翅放一朵盛开的花，后翅落下水滴状眼斑。软翅只用竹条撑起前缘，把柔软的后缘留给风；飞起来时身体像停在空中，两只翅膀却还在轻轻拍动。</p>`,
      go: [["看花间彩蝶图鉴", "butterfly.html"]],
      s: ["软翅风筝还有哪些？", "推荐一只春天的风筝"],
    },
    {
      k: ["锦尾金鱼", "金鱼", "锦尾", "鱼"],
      a: `<img class="ai-pic" src="images/fish.webp" alt="锦尾金鱼"><p><strong>锦尾金鱼</strong> · 软翅风筝<br>配色：朱砂 · 胭脂 · 金黄；意趣：年年有余。</p><p>把鱼身缩短、鱼尾拉宽，圆眼叠鳞，长尾像一蓬散开的水波；「鱼」与「余」同音，寄托着对丰足生活的盼望。</p>`,
      go: [["看锦尾金鱼图鉴", "fish.html"]],
      s: ["软翅风筝还有哪些？", "推荐一只讨彩头的风筝"],
    },
    {
      k: ["碧翼鸣蝉", "鸣蝉", "蝉"],
      a: `<img class="ai-pic" src="images/cicada.webp" alt="碧翼鸣蝉"><p><strong>碧翼鸣蝉</strong> · 软翅风筝<br>配色：石绿 · 赭石 · 米白；意趣：一鸣惊人。</p><p>翅面留出大片浅色，借天空做出透明的感觉；深绿细线顺着竹骨分叉，体量集中在头胸，两边翅膀尽量轻巧，柔软的后缘才会在风里轻轻变化。</p>`,
      go: [["看碧翼鸣蝉图鉴", "cicada.html"]],
      s: ["软翅风筝还有哪些？", "推荐一只夏天的风筝"],
    },
    {
      k: ["莲纹宫灯", "宫灯", "莲纹", "灯笼", "莲花"],
      a: `<img class="ai-pic" src="images/lantern.webp" alt="莲纹宫灯"><p><strong>莲纹宫灯</strong> · 立体风筝<br>配色：绛红 · 赤金 · 石绿；意趣：花灯映春。</p><p>借的是灯笼的外形：挑出的檐角、画着莲花的灯面、垂落的流苏。立体风筝让几片画幅围着一根看不见的轴立起来彼此支撑，转过角度仍是一面完整的画。莲与「连」谐音，也有团圆之意。</p>`,
      go: [["看莲纹宫灯图鉴", "lantern.html"]],
      s: ["什么是立体风筝？", "推荐一只节日感的风筝"],
    },
    {
      k: ["放飞", "怎么放", "放风筝", "放飞纸鸢", "安全", "风向", "提线", "许愿", "心愿", "明信片", "寄语"],
      a: `<p>想亲手放一只？可以先在「放飞纸鸢」里挑一只喜欢的纸鸢，写下一句<strong>最多 16 字</strong>的心愿，拖动或按方向键带它看风景，最后保存成明信片。</p><p>实地放飞请选<strong>远离道路、电线和机场的开阔草地</strong>，遵守当地规定；感受风从背后吹来，等风托住纸面再逐步放线，线松就收一收，风势过大或遇雷雨立即停止。</p>`,
      go: [["去放飞纸鸢", "fly.html"], ["看「放」的要领", "craft.html"]],
      s: ["许愿纸鸢怎么玩？", "小游戏怎么玩？"],
    },
    {
      k: ["游戏", "小游戏", "挑战", "金花", "印章", "通关", "得分", "雷云", "护盾", "纸鸢逐春"],
      a: `<p>「纸鸢逐春」是 <strong>45 秒挑战</strong>：用 ← →（或 A D、点击、拖动）切换风道，接住 <strong>12 朵金花</strong>。每朵 10 分，连击最高 20 分；每接 3 朵得一枚印章，集齐<strong>扎、糊、绘、放</strong>四枚并坚持到 45 秒就能通关。</p><p>你有 3 条命，碰到雷云失去 1 条；碧色护盾能挡一次雷云，不能叠加。每过 15 秒风速会加快，记得提前换道。</p>`,
      go: [["去玩小游戏", "game.html"]],
      s: ["四艺是哪四门？", "怎么放飞纸鸢？"],
    },
    {
      k: ["趣味问答", "问答", "答题", "题目", "测验", "quiz", "考考", "猜题", "知识竞赛", "打分", "几道题"],
      a: `<p>「趣味问答」每局从图鉴、四艺、纸鸢小史和放飞常识里随机抽 <strong>10 道</strong>四选一小题。点选就判对错，答完立刻看解析；答对一题，旁边的纸鸢就飞高一截。</p><p>满分 100 分，答完会给出称号与错题回顾，还会在本地记录你的最佳成绩。最高称号是「鸢野大学士」，来试试能答对几题吧。</p>`,
      go: [["去趣味问答", "quiz.html"]],
      s: ["四艺是哪四门？", "小游戏怎么玩？"],
    },
    {
      k: ["听风", "音乐", "声音", "风声", "风铃", "静音", "音频"],
      a: `<p>风声随页面自动响起；如果浏览器拦截了自动播放，点一下页面任意处就会补播。想关闭或重新开启全凭手动：点页面右上角的<strong>听风</strong>按钮即可（播放时显示「静音」），关闭后再次进入页面也会保持静音，直到你再次点开。这段风声与铃音是合成音效，并非现场录音。</p>`,
      go: [],
      s: ["潍坊风筝的来历", "小游戏怎么玩？"],
    },
    {
      k: ["资料", "来源", "创作说明", "版权", "依据", "参考"],
      a: `<p>图鉴名称与纹样解读为本站创作，并非馆藏实物著录；历史信息依据中国非物质文化遗产网《风筝制作技艺（潍坊风筝）》（项目序号 438）。画面采用 AI 辅助绘制与数字再设计，题字以马善政毛笔楷书为基础制作，听风为合成风声与铃音。</p>`,
      go: [["查看资料与创作说明", "history.html#source"]],
      s: ["潍坊风筝的历史", "小游戏怎么玩？"],
    },
    {
      k: ["图鉴", "五只风筝", "几只风筝"],
      a: `<p>「风筝图鉴」收录了五只风筝：<strong>牡丹沙燕</strong>（硬翅）、<strong>花间彩蝶</strong>、<strong>锦尾金鱼</strong>、<strong>碧翼鸣蝉</strong>（软翅）和<strong>莲纹宫灯</strong>（立体）。可以按骨架类型筛选，点进去还能看造型巧思、受风原理和吉祥寓意。</p>`,
      go: [["打开风筝图鉴", "gallery.html"]],
      s: ["牡丹沙燕是什么风筝？", "推荐一只风筝"],
    },
    {
      k: ["导航", "有哪些页面", "怎么逛", "栏目", "网站", "能看什么", "首页有什么", "网站地图"],
      a: `<p>网站里有这些去处：</p><ul><li><strong>首页</strong>——五只风筝的画卷</li><li><strong>风筝图鉴</strong>——按硬翅 / 软翅 / 立体筛选</li><li><strong>四艺工坊</strong>——扎、糊、绘、放</li><li><strong>纸鸢小史</strong>——杨家埠与潍坊风筝往事</li><li><strong>风筝小游戏</strong>——45 秒接金花</li><li><strong>趣味问答</strong>——十道纸鸢小题，答对让风筝飞高</li><li><strong>放飞纸鸢</strong>——写心愿、做明信片</li></ul>`,
      go: [["风筝图鉴", "gallery.html"], ["四艺工坊", "craft.html"], ["纸鸢小史", "history.html"], ["小游戏", "game.html"], ["趣味问答", "quiz.html"], ["放飞纸鸢", "fly.html"]],
      s: ["四艺是哪四门？", "趣味问答怎么玩？"],
    },
  ];
  const RECS = [
    { name: "牡丹沙燕", type: "硬翅风筝", img: "images/swallow.webp", href: "swallow.html", desc: "朱砂红配石青，寓意「燕归花开」，是最经典、最喜庆的一只。" },
    { name: "花间彩蝶", type: "软翅风筝", img: "images/butterfly.webp", href: "butterfly.html", desc: "藤黄、朱砂与孔雀蓝，飞起来后翅像还在轻轻拍动，适合喜欢春天与花的人。" },
    { name: "锦尾金鱼", type: "软翅风筝", img: "images/fish.webp", href: "fish.html", desc: "圆眼叠鳞、长尾如水波，「鱼」与「余」同音，讨个年年有余的好彩头。" },
    { name: "碧翼鸣蝉", type: "软翅风筝", img: "images/cicada.webp", href: "cicada.html", desc: "石绿配米白，翅薄如纱，把夏天的第一声蝉鸣送上天空。" },
    { name: "莲纹宫灯", type: "立体风筝", img: "images/lantern.webp", href: "lantern.html", desc: "绛红与赤金勾出一盏不点灯的宫灯，莲纹寓意团圆，最适合节日。" },
  ];
  let recPtr = 0;
  const norm = (q) =>
    String(q || "")
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[，。！？、,.!?~～：:；;“”"'‘’]/g, "");
  const build = (it) => ({
    html: it.a + (it.go || []).map(([label, href]) => `<a class="ai-go" href="${href}">${label}</a>`).join(""),
    chips: it.s || DEFAULT_CHIPS,
  });
  function recommend(q) {
    let pick;
    const cycle = (arr) => arr[recPtr++ % arr.length];
    if (/硬翅|沙燕|燕/.test(q)) pick = RECS[0];
    else if (/立体|宫灯|灯笼|莲|团圆/.test(q)) pick = RECS[4];
    else if (/软翅|灵动/.test(q)) pick = cycle([RECS[1], RECS[2], RECS[3]]);
    else if (/蝉|夏/.test(q)) pick = RECS[3];
    else if (/鱼|余|富足/.test(q)) pick = RECS[2];
    else if (/蝶|蝴蝶|花|春/.test(q)) pick = RECS[1];
    else if (/喜庆|过年|新春|富贵|归家|吉祥|节日/.test(q)) pick = RECS[0];
    else pick = cycle(RECS);
    return {
      html: `<img class="ai-pic" src="${pick.img}" alt="${pick.name}"><p>给你推荐 <strong>${pick.name}</strong>（${pick.type}）：${pick.desc}</p><a class="ai-go" href="${pick.href}">看${pick.name}图鉴</a>`,
      chips: ["还有别的好看的吗？", "怎么放飞纸鸢？"],
    };
  }
  function reply(text) {
    const q = norm(text);
    if (/^(你好|您好|hi|hello|嗨|哈喽|在吗|早上好|中午好|下午好|晚上好|yo)/i.test(q))
      return {
        html: `<p>你好呀，我是<strong>纸鸢小猫</strong>。想了解哪只风筝、哪门手艺，还是想知道怎么把纸鸢放上天？</p>`,
        chips: DEFAULT_CHIPS,
      };
    if (/谢谢|感谢|多谢|辛苦|thx|thanks/i.test(q))
      return { html: `<p>不客气喵～ 还想逛逛的话，可以让我推荐一只风筝，或者带你去四艺工坊看看。</p>`, chips: ["推荐一只风筝", "四艺是哪四门？", "小游戏怎么玩？"] };
    if (/你是谁|你叫什么|能做什么|会做什么|会什么|怎么用|使用帮助|^帮助/.test(q))
      return {
        html: `<p>我是<strong>纸鸢小猫</strong>，鸢野的 AI 小猫助手，比较懂潍坊风筝：造型图鉴、四艺工坊、纸鸢小史、放飞安全、站内小游戏和趣味问答都可以问我。</p><p>也可以直接说「推荐一只风筝」「带我逛一圈」或「带我去图鉴」，我会带你一站一站逛。</p>`,
        chips: DEFAULT_CHIPS,
      };
    if (/继续带逛|继续逛|接着逛/.test(q)) return { tour: "resume" };
    if (/带逛|带我逛|带我走|带我转|带我看看|导览|逛一圈|领我逛/.test(q)) return { tour: "start" };
    if (/带我去|带我到|领我去/.test(q)) {
      const stops = [
        [/图鉴|gallery/, 1],
        [/放飞|fly/, 3],
        [/工坊|四艺|上色|craft/, 4],
        [/小史|历史|时间线|history/, 5],
        [/词典|术语|glossary/, 6],
        [/首页|画卷|index/, 0],
      ];
      for (const [re, idx] of stops) if (re.test(q)) return { tour: "go", idx };
    }
    if (/推荐|帮我选|选哪|挑哪|适合我|哪只.*好|哪只好看|还有别的|换一只/.test(q)) return recommend(q);
    let best = null,
      score = 0;
    for (const it of KB) {
      let s = 0;
      for (const w of it.k) if (q.includes(w)) s += w.length >= 4 ? 4 : w.length >= 2 ? 2 : 1;
      if (s > score) {
        score = s;
        best = it;
      }
    }
    if (best) return build(best);
    return {
      html: `<p>这个问题小猫还没学会呢。我更熟悉<strong>潍坊风筝</strong>的图鉴、四艺、历史和站内玩法，可以换个说法问我：</p>`,
      chips: ["潍坊风筝的来历", "牡丹沙燕是什么风筝？", "四艺是哪四门？", "小游戏怎么玩？"],
    };
  }
  const wrap = document.createElement("div");
  wrap.className = "ai";
  wrap.innerHTML = `<button type="button" class="ai-fab" aria-label="打开 AI 小猫助手" aria-expanded="false" aria-controls="aiPanel" title="小猫助手"><span class="ai-fab-cat" aria-hidden="true">${CAT_FULL}</span></button><section class="ai-panel" id="aiPanel" role="dialog" aria-modal="false" aria-labelledby="aiTitle" aria-hidden="true"><div class="ai-head"><span class="ai-seal ai-cat" aria-hidden="true">${CAT}</span><div class="ai-title"><b id="aiTitle">纸鸢小猫<span class="ai-tag">AI</span></b><small><span>鸢野知识库 · 小猫守馆中，喵～</span></small></div><button type="button" class="ai-tour-btn" title="让小猫带你逛 7 站"><span class="ai-tour-ic" aria-hidden="true">${PAW}</span><span>带逛</span></button><button type="button" class="ai-close" aria-label="关闭 AI 小猫助手"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div><div class="ai-log" role="log" aria-live="polite" aria-relevant="additions text"></div><div class="ai-chips" role="group" aria-label="推荐问题"></div><form class="ai-form" autocomplete="off"><input id="aiInput" type="text" maxlength="80" placeholder="问问小猫：风筝、四艺或小游戏…" aria-label="输入问题" /><button type="submit" class="ai-send" aria-label="发送">${PAW}</button></form></section>`;
  document.body.appendChild(wrap);
  const fab = $(".ai-fab", wrap),
    panel = $(".ai-panel", wrap),
    closeBtn = $(".ai-close", wrap),
    log = $(".ai-log", wrap),
    chipsEl = $(".ai-chips", wrap),
    form = $(".ai-form", wrap),
    input = $(".ai-form input", wrap),
    sendBtn = $(".ai-send", wrap),
    tourBtn = $(".ai-tour-btn", wrap);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const STORE = "yuanye-ai-log-v1";
  const tourApi = () => window.__yuanyeTour;
  const tourChip = () => (tourApi() && tourApi().resumable() ? "继续上次的带逛" : "带我逛一圈");
  let isOpen = false,
    busy = false,
    hydrated = false,
    logData = [];
  const saveLog = () => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(logData.slice(-40)));
    } catch {}
  };
  function el(role, content) {
    const msg = document.createElement("div");
    msg.className = "ai-msg " + (role === "u" ? "user" : "assistant");
    const b = document.createElement("div");
    b.className = "ai-bub";
    if (role === "u") b.textContent = content;
    else {
      const av = document.createElement("span");
      av.className = "ai-ava";
      av.setAttribute("aria-hidden", "true");
      av.innerHTML = CAT;
      b.innerHTML = content;
      msg.appendChild(av);
    }
    msg.appendChild(b);
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
  }
  function push(role, content) {
    el(role, content);
    logData.push({ r: role === "u" ? "u" : "a", h: content });
    saveLog();
  }
  function setChips(list) {
    chipsEl.innerHTML = "";
    const base = list && list.length ? list : DEFAULT_CHIPS;
    const items = base.slice();
    if (base === DEFAULT_CHIPS && !items.some((q) => /带逛/.test(q))) items.unshift(tourChip());
    items.forEach((q) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ai-chip";
      b.textContent = q;
      b.addEventListener("click", () => ask(q));
      chipsEl.appendChild(b);
    });
    chipsEl.scrollLeft = 0;
  }
  function showTyping() {
    const msg = document.createElement("div");
    msg.className = "ai-msg assistant";
    msg.innerHTML = `<span class="ai-ava" aria-hidden="true">${CAT}</span><div class="ai-bub"><span class="ai-dots" role="status" aria-label="小猫正在思考"><i></i><i></i><i></i></span></div>`;
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
  }
  function ask(text) {
    text = String(text || "").trim();
    if (!text || busy) return;
    busy = true;
    sendBtn.disabled = true;
    setChips([]);
    push("u", text);
    const typing = showTyping();
    const wait = reduce.matches ? 60 : 420 + Math.random() * 240;
    setTimeout(() => {
      typing.remove();
      const res = reply(text);
      if (res.tour) {
        busy = false;
        sendBtn.disabled = false;
        const api = tourApi();
        const words =
          res.tour === "go"
            ? "好呀，跟小猫来，我们这就去那一站喵～"
            : res.tour === "resume"
              ? "好呀，接着上次的路线继续逛喵～"
              : "好呀，跟紧小猫，我们出发喵～";
        push("a", `<p>${words}</p>`);
        setChips(DEFAULT_CHIPS);
        if (api) {
          setOpen(false);
          setTimeout(() => {
            if (res.tour === "go") api.goStop(res.idx);
            else if (res.tour === "resume") api.resume();
            else api.start();
          }, 220);
        }
        return;
      }
      push("a", res.html);
      setChips(res.chips);
      busy = false;
      sendBtn.disabled = false;
      if (isOpen) input.focus({ preventScroll: true });
    }, wait);
  }
  function hydrate() {
    if (hydrated) return;
    hydrated = true;
    let saved = [];
    try {
      saved = JSON.parse(sessionStorage.getItem(STORE) || "[]");
    } catch {}
    if (Array.isArray(saved) && saved.length) {
      logData = saved.filter((m) => m && (m.r === "u" || m.r === "a") && typeof m.h === "string");
      logData.forEach((m) => el(m.r === "u" ? "u" : "a", m.h));
      setChips(DEFAULT_CHIPS);
    } else {
      push("a", `<p>你好，我是<strong>纸鸢小猫</strong>～ 关于潍坊风筝的图鉴、四艺、历史和站内玩法，都可以问我；也可以点右上角「带逛」，让我带你逛一圈喵。</p>`);
      setChips(DEFAULT_CHIPS);
    }
  }
  function setOpen(v) {
    if (isOpen === v) return;
    isOpen = v;
    panel.classList.toggle("open", v);
    panel.setAttribute("aria-hidden", String(!v));
    fab.setAttribute("aria-expanded", String(v));
    fab.setAttribute("aria-label", v ? "收起 AI 小猫助手" : "打开 AI 小猫助手");
    if (v) {
      hydrate();
      log.scrollTop = log.scrollHeight;
      setTimeout(() => {
        if (isOpen) input.focus({ preventScroll: true });
      }, 140);
    } else {
      fab.focus({ preventScroll: true });
    }
  }
  fab.addEventListener("click", () => setOpen(!isOpen));
  closeBtn.addEventListener("click", () => setOpen(false));
  tourBtn.addEventListener("click", () => {
    const api = tourApi();
    if (!api) return;
    setOpen(false);
    setTimeout(() => (api.resumable() ? api.resume() : api.start()), 180);
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && isOpen) {
        e.stopPropagation();
        setOpen(false);
      }
    },
    true,
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    const v = input.value.trim();
    if (!v) return;
    input.value = "";
    ask(v);
  });
})();
/* 右侧滑动进度条：随页面滚动同步，可拖动跳转；首页桌面端按屏吸附，键盘也可逐屏 */
(function () {
  if (!document.body) return;
  const body = document.body,
    root = document.documentElement,
    isIndex = body.classList.contains("index"),
    isCraft = root.classList.contains("craftfolio") || body.classList.contains("craft"),
    prog = document.createElement("div");
  prog.className = "scroll-prog";
  prog.setAttribute("role", "slider");
  prog.setAttribute("tabindex", "0");
  prog.setAttribute("aria-label", "页面滚动进度");
  prog.setAttribute("aria-valuemin", "0");
  prog.setAttribute("aria-valuemax", "100");
  prog.setAttribute("aria-valuenow", "0");
  const names = ["首页", "图鉴精选", "四艺工坊", "纸鸢小史", "鸢野影像", "尾声"];
  let pageLabels = null,
    indexLabels = null;
  if (isIndex) {
    const secs = [".hero", "#selection", ".teaser", ".home-story", ".home-film", ".index-end"].map((s) => $(s)).filter(Boolean);
    if (secs.length) {
      indexLabels = secs.map((el, i) => names[i] || el.getAttribute("aria-label") || `第 ${i + 1} 屏`);
    }
  }
  prog.innerHTML = `<div class="prog-rail"><span class="prog-fill"></span><i class="prog-ticks" aria-hidden="true"></i><span class="prog-thumb" aria-hidden="true"></span></div><span class="prog-tip" aria-hidden="true">0%</span>`;
  body.appendChild(prog);
  const rail = $(".prog-rail", prog),
    ticks = $(".prog-ticks", prog),
    tip = $(".prog-tip", prog);
  const addTicks = (labels) => {
    if (!ticks || pageLabels || !labels || labels.length < 2) return false;
    pageLabels = labels.slice();
    prog.classList.add("has-ticks");
    ticks.innerHTML = "";
    pageLabels.forEach((name, i) => {
      const t = document.createElement("span");
      t.className = "prog-tick";
      t.style.setProperty("--t", pageLabels.length > 1 ? i / (pageLabels.length - 1) : 0);
      t.title = name;
      ticks.appendChild(t);
    });
    return true;
  };
  if (indexLabels) addTicks(indexLabels);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const maxScroll = () => Math.max(0, root.scrollHeight - innerHeight);
  const activePager = () => (isIndex ? window.__yuanyePager : isCraft ? window.__craftPager : null);
  const pagerWide = () => {
    const p = activePager();
    if (!p) return false;
    if (isIndex) return !!(p.wide && p.wide());
    return isCraft && innerWidth > 760;
  };
  let current = 0,
    drag = null,
    rect = null,
    queued = false;
  const paint = () => {
    queued = false;
    const max = maxScroll();
    current = max ? clamp(scrollY / max) : 0;
    const pct = Math.round(current * 100);
    const pageNo = pageLabels ? Math.round(current * (pageLabels.length - 1)) + 1 : 0;
    prog.style.setProperty("--p", current);
    tip.textContent = pageLabels
      ? `${String(pageNo).padStart(2, "0")}/${String(pageLabels.length).padStart(2, "0")} · ${pct}%`
      : `${pct}%`;
    prog.setAttribute("aria-valuenow", String(pct));
    prog.setAttribute("aria-valuetext", pageLabels ? `第 ${pageNo} 屏，共 ${pageLabels.length} 屏，${pct}%` : `${pct}%`);
    if (pageLabels && ticks) Array.from(ticks.children).forEach((t, i) => t.classList.toggle("is-on", i === pageNo - 1));
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  };
  const scrollToRatio = (p) => window.scrollTo({ top: clamp(p) * maxScroll(), behavior: "auto" });
  const ratioAt = (clientY, r) => clamp((clientY - r.top) / Math.max(1, r.height));
  const finishDrag = (e) => {
    if (!drag) return;
    const paged = pagerWide();
    drag = null;
    rect = null;
    prog.classList.remove("is-dragging");
    root.classList.remove("is-progress-dragging");
    if (e && e.pointerId != null) {
      try {
        if (prog.hasPointerCapture(e.pointerId)) prog.releasePointerCapture(e.pointerId);
      } catch {}
    }
    if (paged) {
      const p = activePager();
      p.go(p.nearest());
    } else schedule();
  };
  // 四艺工坊：等分页器脚本就绪后，沿用首页同款的分屏刻度与「02/05 · 25%」提示
  const initCraftTicks = () => {
    if (!isCraft) return;
    const p = window.__craftPager;
    if (!p || !p.pages) return;
    if (addTicks(p.pages)) paint();
  };
  if (isCraft) {
    document.addEventListener("DOMContentLoaded", initCraftTicks, { once: true });
    window.addEventListener("load", initCraftTicks, { once: true });
    setTimeout(initCraftTicks, 420);
  }
  prog.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    rect = rail.getBoundingClientRect();
    const onThumb = !!(e.target.closest && e.target.closest(".prog-thumb"));
    drag = { relative: onThumb, y: e.clientY, r: current, h: Math.max(1, rect.height) };
    prog.classList.add("is-dragging");
    root.classList.add("is-progress-dragging");
    if (!onThumb) {
      scrollToRatio(ratioAt(e.clientY, rect));
      paint();
    }
    try {
      prog.setPointerCapture(e.pointerId);
    } catch {}
  });
  prog.addEventListener("pointermove", (e) => {
    if (!drag || !rect) return;
    const r = drag.relative ? drag.r + (e.clientY - drag.y) / drag.h : ratioAt(e.clientY, rect);
    scrollToRatio(r);
    paint();
  });
  prog.addEventListener("pointerup", finishDrag);
  prog.addEventListener("pointercancel", finishDrag);
  prog.addEventListener("lostpointercapture", () => {
    if (drag) finishDrag();
  });
  prog.addEventListener("keydown", (e) => {
    const k = e.key;
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "PageDown", "PageUp", "Home", "End"].includes(k)) return;
    e.preventDefault();
    e.stopPropagation();
    if (pagerWide()) {
      const p = activePager(),
        total = isIndex ? p.stops().length : p.pages.length,
        cur = p.nearest();
      if (k === "Home") p.go(0);
      else if (k === "End") p.go(total - 1);
      else if (k === "ArrowUp" || k === "ArrowLeft" || k === "PageUp") p.go(cur - 1);
      else p.go(cur + 1);
      return;
    }
    const max = maxScroll(),
      page = innerHeight * 0.85;
    let top = scrollY;
    if (k === "Home") top = 0;
    else if (k === "End") top = max;
    else if (k === "ArrowDown" || k === "ArrowRight") top = scrollY + innerHeight * 0.12;
    else if (k === "ArrowUp" || k === "ArrowLeft") top = scrollY - innerHeight * 0.12;
    else if (k === "PageDown") top = scrollY + page;
    else if (k === "PageUp") top = scrollY - page;
    window.scrollTo({ top: clamp(top, 0, max), behavior: "smooth" });
  });
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("load", schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule).catch(() => {});
  paint();
})();
/* AI 小猫 · 带逛模式：7 站主线导览，聚光灯高亮 + 小任务 + 跨页续逛 + 导览章 */
(function () {
  if (!document.body) return;
  const root = document.documentElement,
    body = document.body,
    reduce = matchMedia("(prefers-reduced-motion: reduce)"),
    KEY = "yuanye-tour-v1",
    STAMP_KEY = "yuanye-tour-stamp-v1",
    file = (location.pathname.split("/").pop() || "index.html").toLowerCase() || "index.html",
    DETAIL = /^(swallow|butterfly|fish|cicada|lantern)\.html$/,
    PAW =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><ellipse cx="6.8" cy="9.2" rx="2.1" ry="2.8"/><ellipse cx="11.8" cy="5.9" rx="2.1" ry="2.9"/><ellipse cx="17.2" cy="9.2" rx="2.1" ry="2.8"/><path d="M12 11.6c-3.4 0-6.2 3-6.2 5.6 0 1.8 1.4 2.9 3.2 2.9 1.2 0 2.1-.5 3-.5s1.8.5 3 .5c1.8 0 3.2-1.1 3.2-2.9 0-2.6-2.8-5.6-6.2-5.6Z"/></svg>';
  const TOUR = [
    {
      id: "hero",
      name: "首页画卷",
      short: "首页",
      href: "index.html",
      match: (f) => f === "index.html",
      target: ".hero .control",
      place: "top",
      say: "先看这幅会动的风筝画卷——五只纸鸢轮着飞。点「下一只」，或按键盘 ← →，换一只看看喵。",
      task: { type: "carousel", text: "切换一次轮播" },
    },
    {
      id: "gallery",
      name: "风筝图鉴",
      short: "图鉴",
      href: "gallery.html",
      match: (f) => f === "gallery.html",
      target: ".cards",
      place: "float",
      say: "这里是五只纸鸢的图鉴，还能按硬翅、软翅、立体来筛。挑一只最顺眼的，翻开它的展页吧。",
      task: { type: "card", text: "打开任意一只图鉴" },
    },
    {
      id: "detail",
      name: "图鉴展页",
      short: "展页",
      href: "swallow.html",
      match: (f) => DETAIL.test(f),
      target: ".bio",
      place: "left",
      say: "每只纸鸢都有一页展页：造型里的巧思、风怎么托起它、画里的好彩头，都写在下面。看够了，就点「放飞这一只」。",
      task: { type: "fly-cta", text: "点一下「放飞这一只」" },
    },
    {
      id: "fly",
      name: "放飞纸鸢",
      short: "放飞",
      href: "fly.html",
      match: (f) => f === "fly.html",
      target: ".play .btn",
      place: "right",
      say: "挑一只纸鸢，写一句心愿，再点「放飞纸鸢」。升空以后，拖动它或按方向键，带它去看风景。",
      task: { type: "fly", text: "放飞一次纸鸢" },
    },
    {
      id: "craft",
      name: "四艺工坊",
      short: "工坊",
      href: "craft.html",
      match: (f) => f === "craft.html",
      target: ".workshop .tabs",
      place: "bottom",
      say: "四艺是扎、糊、绘、放。先点一下「03 绘」，看看颜色怎么画到纸面上。",
      task: { type: "craft", text: "切到「绘」，拖一拖滑块" },
      phases: {
        ink: {
          target: ".ink-row",
          place: "top",
          say: "拖动滑块，给这只沙燕从墨线染上颜色——颜色会一点点爬上去喵。",
          task: { type: "ink", text: "拖动一次上色滑块" },
        },
      },
    },
    {
      id: "history",
      name: "纸鸢小史",
      short: "小史",
      href: "history.html",
      match: (f) => f === "history.html",
      target: ".timeline",
      place: "float",
      say: "从明初杨家埠的年画铺，到 2006 年列入国家级非遗，一条时间线讲完潍坊风筝的来路。往下读到「2006 年」那一节。",
      task: { type: "scroll2006", text: "滚到 2006 年那一节" },
    },
    {
      id: "glossary",
      name: "术语词典",
      short: "词典",
      href: "glossary.html",
      match: (f) => f === "glossary.html",
      target: ".gloss-tools",
      place: "top",
      say: "最后一站，来翻翻纸鸢行话。在搜索框里搜个词试试，比如「提线」「软翅」或「哨口」。",
      task: { type: "gloss", text: "在搜索框里搜一个词" },
    },
  ];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const read = () => {
    let s = {};
    try {
      s = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {};
    } catch {}
    return {
      on: !!s.on,
      step: Number.isInteger(s.step) ? clamp(s.step, 0, TOUR.length - 1) : 0,
      done: !!s.done,
      invited: !!s.invited,
      tasks: s.tasks && typeof s.tasks === "object" ? s.tasks : {},
      note: !!s.note,
    };
  };
  const state = read();
  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  };
  let active = false,
    phase = null,
    tickTimer = 0,
    placeRaf = 0,
    inviteTries = 0,
    inviteDelayTimer = 0,
    autoTries = 0,
    settleTimer = 0,
    userMoved = false,
    seenTarget = false;
  /* 首页：带逛邀请不在首屏自动弹出，等用户动到第二屏（#selection）停稳后再弹出 */
  const secondScreen = file === "index.html" ? document.getElementById("selection") : null;
  const atSecondScreen = () => {
    if (!secondScreen) return false;
    return secondScreen.getBoundingClientRect().top <= (innerHeight || 1) * 0.55;
  };
  const resumable = () => !state.on && !state.done && (state.step > 0 || Object.keys(state.tasks || {}).length > 0);
  const cur = () => TOUR[state.step] || TOUR[0];
  const view = (stop) => {
    const ph = phase && stop.phases && stop.phases[phase];
    return ph ? Object.assign({}, stop, ph) : stop;
  };
  const catMarkup = ($(".ai-fab-cat") || {}).innerHTML || "";
  const tour = document.createElement("div");
  tour.className = "tour";
  tour.hidden = true;
  tour.innerHTML = `<div class="tour-spot" aria-hidden="true"><i class="tour-shade s-top"></i><i class="tour-shade s-right"></i><i class="tour-shade s-bottom"></i><i class="tour-shade s-left"></i><span class="tour-ring"></span></div><div class="tour-bubble" role="dialog" aria-modal="false" aria-labelledby="tourBubbleTitle"><span class="tour-cat" aria-hidden="true">${catMarkup}</span><div class="tour-bubble-main"><b class="tour-bubble-title" id="tourBubbleTitle"></b><p class="tour-say"></p><div class="tour-task"><i aria-hidden="true"></i><span class="tour-task-text"></span></div><div class="tour-bubble-actions"><button type="button" class="tour-next">下一站 →</button></div></div></div><div class="tour-bar" role="region" aria-label="小猫带逛导览条"><span class="tour-bar-cat" aria-hidden="true">${catMarkup}</span><div class="tour-bar-info"><b class="tour-bar-title"></b><div class="tour-paws" aria-hidden="true">${TOUR.map((_, i) => `<span class="tour-paw" data-i="${i}">${PAW}</span>`).join("")}</div></div><div class="tour-bar-btns"><button type="button" class="tour-prev" aria-label="上一站">‹</button><button type="button" class="tour-bar-next">下一站</button><button type="button" class="tour-exit">退出</button></div></div><div class="tour-flight"><span>纸鸢飞起来啦！</span><button type="button" class="tour-flight-next">下一站 →</button></div><div class="tour-finale"><div class="tour-finale-card" role="dialog" aria-modal="false" aria-labelledby="tourFinaleTitle"><span class="tour-finale-cat" aria-hidden="true">${catMarkup}</span><span class="tour-finale-kicker">小猫带逛 · 七站走完</span><h2 id="tourFinaleTitle">你已经是小猫的学徒啦</h2><p>从首页画卷到术语词典，七站都走过了。这枚「导览章 · 小猫学徒」已经盖进你的集章册。</p><div class="tour-finale-seal" aria-hidden="true"><span>导览章</span><b>小猫学徒</b></div><div class="tour-finale-actions"><button type="button" class="tour-finale-album">翻开集章册</button><button type="button" class="tour-finale-close">收下，继续自己逛</button></div></div></div><span class="tour-live" role="status" aria-live="polite"></span>`;
  body.appendChild(tour);
  const q = (s) => tour.querySelector(s);
  const shades = { top: q(".s-top"), right: q(".s-right"), bottom: q(".s-bottom"), left: q(".s-left") },
    ring = q(".tour-ring"),
    bubble = q(".tour-bubble"),
    bTitle = q(".tour-bubble-title"),
    bSay = q(".tour-say"),
    bTask = q(".tour-task"),
    bTaskText = q(".tour-task-text"),
    bNext = q(".tour-next"),
    bar = q(".tour-bar"),
    barTitle = q(".tour-bar-title"),
    pawEls = $$(".tour-paw", tour),
    barPrev = q(".tour-prev"),
    barNext = q(".tour-bar-next"),
    barExit = q(".tour-exit"),
    flightNext = q(".tour-flight-next"),
    live = q(".tour-live");

  const invite = document.createElement("div");
  invite.className = "tour-invite";
  invite.hidden = true;
  invite.setAttribute("role", "dialog");
  invite.setAttribute("aria-label", "纸鸢小猫邀请带逛");
  invite.innerHTML = `<span class="tour-invite-cat" aria-hidden="true">${catMarkup}</span><div class="tour-invite-body"><b>纸鸢小猫</b><p>第一次来鸢野？我带你逛 7 站，每站一个小任务，走完还有一枚导览章喵。</p><div class="tour-invite-actions"><button type="button" class="tour-invite-go">开始带逛</button><button type="button" class="tour-invite-no">自己逛逛</button></div></div>`;
  body.appendChild(invite);
  const hideInvite = () => {
    invite.hidden = true;
  };
  $(".tour-invite-go", invite).addEventListener("click", () => {
    hideInvite();
    start();
  });
  $(".tour-invite-no", invite).addEventListener("click", () => {
    state.invited = true;
    save();
    hideInvite();
  });

  function findTarget(sel) {
    if (!sel) return null;
    const list = $$(sel);
    for (let i = 0; i < list.length; i++) {
      const r = list[i].getBoundingClientRect();
      if (r.width > 2 && r.height > 2) return list[i];
    }
    return null;
  }
  function drawSpot(x, y, w, h) {
    const vw = innerWidth,
      vh = innerHeight;
    Object.assign(shades.top.style, { left: "0px", top: "0px", width: vw + "px", height: Math.max(0, y) + "px" });
    Object.assign(shades.bottom.style, {
      left: "0px",
      top: y + h + "px",
      width: vw + "px",
      height: Math.max(0, vh - y - h) + "px",
    });
    Object.assign(shades.left.style, { left: "0px", top: y + "px", width: Math.max(0, x) + "px", height: h + "px" });
    Object.assign(shades.right.style, {
      left: x + w + "px",
      top: y + "px",
      width: Math.max(0, vw - x - w) + "px",
      height: h + "px",
    });
    Object.assign(ring.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
  }
  function setBubble(left, top) {
    bubble.style.left = Math.round(left) + "px";
    bubble.style.top = Math.round(top) + "px";
  }
  function placeBubble(prefer, r, bw, bh, vw, minTop, barTop) {
    const maxTop = barTop - bh - 12,
      gap = 16;
    const fitX = (x) => clamp(x, 10, Math.max(10, vw - bw - 10));
    const fitY = (y) => clamp(y, minTop, Math.max(minTop, maxTop));
    const tries = {
      top: () => (r.top - bh - gap >= minTop ? { x: fitX(r.left + r.width / 2 - bw / 2), y: r.top - bh - gap } : null),
      bottom: () => (r.bottom + gap <= maxTop ? { x: fitX(r.left + r.width / 2 - bw / 2), y: r.bottom + gap } : null),
      left: () => (r.left - bw - gap >= 10 ? { x: r.left - bw - gap, y: fitY(r.top) } : null),
      right: () => (r.right + gap + bw <= vw - 10 ? { x: r.right + gap, y: fitY(r.top) } : null),
    };
    const order = { top: ["top", "bottom"], bottom: ["bottom", "top"], left: ["left", "right"], right: ["right", "left"] }[
      prefer
    ] || [];
    for (const k of order) {
      const p = tries[k]();
      if (p) {
        setBubble(p.x, p.y);
        return true;
      }
    }
    return false;
  }
  function scrollToStop(v) {
    const t = findTarget(v.target);
    if (!t) return;
    const r = t.getBoundingClientRect(),
      vh = innerHeight,
      y = r.top + scrollY;
    let top;
    if (state.step === 0) top = 0;
    else top = r.height > vh * 0.62 ? y - 104 : y - Math.max(96, (vh - r.height) * 0.4);
    window.scrollTo({ top: Math.max(0, top), behavior: reduce.matches ? "auto" : "smooth" });
  }
  /* 图片、字体加载完页面会变高，首次滚动可能落空；布局稳定后再校准一次（用户自己滚动过就不打扰） */
  function settleScroll(delay) {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (!active || userMoved) return;
      const s = cur();
      if (s) scrollToStop(view(s));
    }, delay);
  }
  function checkScrollTask(stop, v) {
    if (!v.task || v.task.type !== "scroll2006" || state.tasks[stop.id]) return;
    const secs = $$(".timeline section"),
      last = secs[secs.length - 1];
    if (!last) return;
    const r = last.getBoundingClientRect();
    if (r.top < innerHeight * 0.82 && r.bottom > 80) completeTask();
  }
  function place() {
    if (!active || tour.hidden || tour.classList.contains("is-finale") || tour.classList.contains("is-elsewhere")) return;
    if (root.classList.contains("album-lock") || root.classList.contains("diy-lock") || root.classList.contains("kite-show-lock"))
      return;
    const stop = cur();
    if (!stop) return;
    const v = view(stop);
    checkScrollTask(stop, v);
    const vw = innerWidth,
      vh = innerHeight,
      header = $("header"),
      headBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0,
      minTop = clamp(Math.max(headBottom + 10, 12), 12, vh * 0.35),
      barRect = bar.getBoundingClientRect(),
      barTop = barRect.height ? barRect.top : vh;
    const t = findTarget(v.target);
    let rect = null;
    if (t) {
      const r = t.getBoundingClientRect();
      if (r.bottom > 4 && r.top < vh - 4 && r.right > 4 && r.left < vw - 4) rect = r;
    }
    if (rect) seenTarget = true;
    else if (!seenTarget && autoTries < 4) {
      /* 图片或字体尚未撑开页面时首次滚动可能被截断，目标还看不见就再滚一次 */
      autoTries++;
      scrollToStop(v);
    }
    const bw = bubble.offsetWidth || Math.min(340, vw - 24),
      bh = bubble.offsetHeight || 190;
    let hasSpot = false,
      anchored = false;
    if (rect) {
      const pad = 10,
        x = Math.max(0, rect.left - pad),
        y = Math.max(0, rect.top - pad),
        w = Math.min(vw, rect.right + pad) - x,
        h = Math.min(vh, rect.bottom + pad) - y;
      if (w > 8 && h > 8) {
        drawSpot(x, y, w, h);
        hasSpot = true;
        if (v.place !== "float") anchored = placeBubble(v.place, rect, bw, bh, vw, minTop, barTop);
      }
    }
    tour.classList.toggle("no-spot", !hasSpot);
    if (!anchored) {
      let top = minTop;
      if (top + bh > barTop - 10) top = Math.max(10, barTop - bh - 10);
      setBubble(clamp((vw - bw) / 2, 10, Math.max(10, vw - bw - 10)), top);
    }
  }
  const onMove = () => {
    if (!active || placeRaf) return;
    placeRaf = requestAnimationFrame(() => {
      placeRaf = 0;
      place();
    });
  };
  function updatePaws() {
    pawEls.forEach((p, i) => {
      p.classList.toggle("is-now", i === state.step);
      p.classList.toggle("is-done", i < state.step || (i === state.step && !!state.tasks[TOUR[i].id]));
    });
  }
  function updateTaskUI(v, done) {
    bTask.classList.toggle("is-done", done);
    bTaskText.textContent = (done ? "小任务完成 · " : "小任务 · ") + v.task.text;
  }
  function completeTask() {
    if (!active) return;
    const stop = cur();
    if (!stop || state.tasks[stop.id]) return;
    state.tasks[stop.id] = true;
    save();
    const v = view(stop),
      last = state.step === TOUR.length - 1;
    updateTaskUI(v, true);
    bNext.textContent = last ? "任务完成 · 领导览章" : "下一站 →";
    bNext.classList.add("is-ready");
    updatePaws();
    live.textContent = "小任务完成。" + (last ? "可以领取导览章了。" : "可以前往下一站了。");
    tour.classList.remove("task-pop");
    void tour.offsetWidth;
    tour.classList.add("task-pop");
  }
  function showStop(stop, scroll) {
    phase = null;
    const v = view(stop),
      done = !!state.tasks[stop.id],
      last = state.step === TOUR.length - 1;
    tour.classList.remove("is-elsewhere", "no-spot", "task-pop");
    bTitle.textContent = `第 ${state.step + 1} 站 · ${stop.name}`;
    bSay.textContent = v.say;
    updateTaskUI(v, done);
    bNext.textContent = last ? (done ? "任务完成 · 领导览章" : "完成带逛 · 领导览章") : "下一站 →";
    bNext.classList.toggle("is-ready", done);
    barTitle.innerHTML = `<span class="tour-bar-step">第 ${state.step + 1}/${TOUR.length} 站 · </span>${stop.name}`;
    barNext.textContent = last ? "领章" : "下一站";
    barPrev.disabled = state.step === 0;
    flightNext.textContent = last ? "完成带逛 →" : `下一站 · ${TOUR[state.step + 1].name} →`;
    updatePaws();
    live.textContent = `第 ${state.step + 1} 站，${stop.name}。${v.say}`;
    autoTries = 0;
    seenTarget = false;
    userMoved = false;
    if (scroll) {
      scrollToStop(v);
      settleScroll(680);
    }
    place();
  }
  function setPhase(p) {
    const stop = cur();
    if (!stop || !stop.phases || phase === p) return;
    phase = p;
    autoTries = 0;
    seenTarget = false;
    userMoved = false;
    const v = view(stop);
    bSay.textContent = v.say;
    updateTaskUI(v, !!state.tasks[stop.id]);
    live.textContent = v.say;
    if (p) {
      scrollToStop(v);
      settleScroll(680);
    }
    setTimeout(place, 60);
    setTimeout(place, 420);
  }
  function activate() {
    active = true;
    tour.hidden = false;
    tour.classList.remove("is-finale", "is-elsewhere", "is-paused");
    body.classList.add("tour-on");
    root.classList.add("tour-lock");
    if (!tickTimer) tickTimer = setInterval(place, 400);
  }
  function stopTicking() {
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = 0;
    }
  }
  function showElsewhere(stop) {
    active = false;
    stopTicking();
    tour.hidden = false;
    tour.classList.remove("is-finale", "is-paused");
    tour.classList.add("is-elsewhere");
    body.classList.add("tour-on");
    root.classList.remove("tour-lock");
    barTitle.innerHTML = `<span class="tour-bar-step">第 ${state.step + 1}/${TOUR.length} 站 · </span>${stop.name}`;
    barNext.textContent = `去「${stop.short}」→`;
    barPrev.disabled = state.step === 0;
    updatePaws();
    live.textContent = `带逛进行中，第 ${state.step + 1} 站「${stop.name}」在「${stop.short}」页面，点导览条前往。`;
  }
  function begin(i, opts) {
    opts = opts || {};
    hideInvite();
    if (opts.resetTasks) state.tasks = {};
    state.invited = true;
    state.on = true;
    state.note = false;
    state.step = clamp(i, 0, TOUR.length - 1);
    save();
    const stop = TOUR[state.step];
    if (!stop.match(file)) {
      location.href = stop.href;
      return;
    }
    activate();
    showStop(stop, true);
  }
  function start(opts) {
    opts = opts || {};
    if (state.on) return begin(state.step);
    if (opts.resume && resumable()) return begin(state.step);
    if (opts.fresh) return begin(0, { resetTasks: true });
    const here = TOUR.findIndex((s) => s.match(file));
    return begin(here >= 0 ? here : 0, { resetTasks: true });
  }
  function resume() {
    if (state.on || resumable()) return begin(state.step);
    return start();
  }
  function goStop(idx) {
    if (typeof idx !== "number" || !isFinite(idx)) idx = 0;
    return begin(clamp(Math.round(idx), 0, TOUR.length - 1));
  }
  function go(i) {
    if (i >= TOUR.length) return finish();
    i = clamp(i, 0, TOUR.length - 1);
    state.on = true;
    state.step = i;
    save();
    const stop = TOUR[i];
    if (!stop.match(file)) {
      location.href = stop.href;
      return;
    }
    activate();
    showStop(stop, true);
  }
  function exit(viaNav) {
    if (!state.on && !active) return;
    state.on = false;
    if (viaNav) state.note = true;
    save();
    active = false;
    stopTicking();
    body.classList.remove("tour-on");
    root.classList.remove("tour-lock");
    tour.hidden = true;
    tour.classList.remove("is-finale", "is-elsewhere", "no-spot", "is-paused");
    if (!viaNav) message("已退出带逛，想继续时点小猫的「带逛」喵～");
    const pager = window.__yuanyePager;
    if (pager && pager.wide && pager.wide()) pager.go(pager.nearest());
  }
  function finish() {
    state.on = false;
    state.done = true;
    state.step = TOUR.length - 1;
    state.note = false;
    save();
    active = false;
    stopTicking();
    body.classList.remove("tour-on");
    root.classList.remove("tour-lock");
    let first = false;
    try {
      if (!sessionStorage.getItem(STAMP_KEY)) {
        sessionStorage.setItem(STAMP_KEY, String(Date.now()));
        first = true;
      }
    } catch {}
    if (typeof window.__yuanyeTourStamp === "function") window.__yuanyeTourStamp();
    else if (first) message("已盖下「导览章 · 小猫学徒」");
    tour.hidden = false;
    tour.classList.remove("is-elsewhere", "no-spot", "is-paused");
    tour.classList.add("is-finale");
    live.textContent = "七站走完啦，导览章已经盖进集章册。";
    const btn = $(".tour-finale-album", tour);
    if (btn) setTimeout(() => btn.focus({ preventScroll: true }), 80);
    const pager = window.__yuanyePager;
    if (pager && pager.wide && pager.wide()) pager.go(pager.nearest());
  }
  function closeFinale() {
    tour.classList.remove("is-finale");
    tour.hidden = true;
  }
  $(".tour-finale-album", tour).addEventListener("click", () => {
    closeFinale();
    const fab = $(".album-fab");
    if (fab) fab.click();
  });
  $(".tour-finale-close", tour).addEventListener("click", closeFinale);

  barPrev.addEventListener("click", () => go(state.step - 1));
  barNext.addEventListener("click", () => {
    if (tour.classList.contains("is-elsewhere")) {
      location.href = cur().href;
      return;
    }
    go(state.step + 1);
  });
  barExit.addEventListener("click", () => exit(false));
  bNext.addEventListener("click", () => go(state.step + 1));
  flightNext.addEventListener("click", () => go(state.step + 1));

  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : e.target && e.target.parentElement;
    if (!t) return;
    if (state.on) {
      const navLink = t.closest("header nav a[href]:not([href^='#']), header .brand, footer a[href]:not([href^='#'])");
      if (navLink && !t.closest(".tour")) {
        exit(true);
        return;
      }
    }
    if (!active) return;
    const stop = cur();
    if (!stop) return;
    const plain = !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0;
    if (stop.id === "gallery") {
      if (t.closest("a.card")) {
        completeTask();
        if (plain) {
          state.step = 2;
          state.on = true;
          save();
        }
      }
    } else if (stop.id === "detail") {
      if (t.closest(".bio a[href^='fly.html']")) {
        completeTask();
        if (plain) {
          state.step = 3;
          state.on = true;
          save();
        }
      }
    } else if (stop.id === "craft") {
      const tab = t.closest(".workshop .tabs button");
      if (tab) setPhase(Array.prototype.indexOf.call(tab.parentElement.children, tab) === 2 ? "ink" : null);
    } else if (stop.id === "glossary") {
      if (t.closest(".gloss-card, .gloss-four-card")) completeTask();
    }
  });
  document.addEventListener("input", (e) => {
    if (!active) return;
    const t = e.target,
      stop = cur();
    if (!t || !stop) return;
    if (t.id === "ink" && stop.id === "craft" && phase === "ink") completeTask();
    else if (t.id === "glossSearch" && stop.id === "glossary" && String(t.value || "").trim()) completeTask();
  });
  document.addEventListener(
    "submit",
    (e) => {
      if (!active) return;
      const stop = cur();
      if (stop && stop.id === "fly" && e.target && e.target.closest && e.target.closest(".field form")) completeTask();
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !state.on) return;
    if (
      root.classList.contains("album-lock") ||
      root.classList.contains("diy-lock") ||
      root.classList.contains("kite-show-lock") ||
      root.classList.contains("veil-lock")
    )
      return;
    if (tour.classList.contains("is-finale")) {
      closeFinale();
      return;
    }
    if (active) exit(false);
  });
  const countEl = $(".hero .count");
  if (countEl && "MutationObserver" in window) {
    new MutationObserver(() => {
      if (active && cur() && cur().id === "hero") completeTask();
    }).observe(countEl, { childList: true, subtree: true, characterData: true });
  }
  addEventListener("scroll", onMove, { passive: true });
  addEventListener("resize", onMove);
  addEventListener("load", () => {
    if (!active || userMoved) return;
    const s = cur();
    if (s) scrollToStop(view(s));
  });
  const markMoved = (e) => {
    if (!active) return;
    if (e && e.target && e.target.closest && e.target.closest(".tour")) return;
    if (e && e.type === "keydown") {
      const k = e.key;
      if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(k)) return;
    }
    userMoved = true;
  };
  ["wheel", "touchmove", "keydown"].forEach((t) => addEventListener(t, markMoved, { passive: true, capture: true }));
  const aiPanel = $(".ai-panel");
  if (aiPanel && "MutationObserver" in window) {
    new MutationObserver(() => {
      if (aiPanel.classList.contains("open") && !invite.hidden) hideInvite();
    }).observe(aiPanel, { attributes: true, attributeFilter: ["class"] });
  }
  if ("MutationObserver" in window) {
    new MutationObserver(() => {
      const lock =
        root.classList.contains("album-lock") ||
        root.classList.contains("diy-lock") ||
        root.classList.contains("kite-show-lock") ||
        root.classList.contains("veil-lock");
      if (lock && !invite.hidden) hideInvite();
      if (!state.on) return;
      tour.classList.toggle("is-paused", lock);
      if (!lock && active) onMove();
    }).observe(root, { attributes: true, attributeFilter: ["class"] });
  }

  function showInvite() {
    if (state.invited || state.done || state.on) return;
    state.invited = true;
    save();
    invite.hidden = false;
    requestAnimationFrame(() => invite.classList.add("show"));
    live.textContent = "纸鸢小猫想带你逛一圈，可以开始带逛，也可以自己逛逛。";
  }
  function maybeInvite() {
    if (state.invited || state.done || state.on) return;
    if (secondScreen && !atSecondScreen()) return;
    if (inviteTries++ > 30) return;
    if ($("#overture")) return void setTimeout(maybeInvite, 1200);
    if (
      root.classList.contains("veil-lock") ||
      root.classList.contains("album-lock") ||
      root.classList.contains("diy-lock") ||
      root.classList.contains("kite-show-lock") ||
      $(".ai-panel.open")
    )
      return void setTimeout(maybeInvite, 1200);
    showInvite();
  }

  /* 首页监听：滚到第二屏并停稳约半秒后再邀请，避免滑行途中弹出打扰 */
  if (secondScreen) {
    let inviteRaf = 0;
    const queueInvite = () => {
      if (state.invited || state.done || state.on || !invite.hidden) return;
      clearTimeout(inviteDelayTimer);
      if (!atSecondScreen()) return;
      inviteDelayTimer = setTimeout(maybeInvite, 520);
    };
    const onInviteScroll = () => {
      if (inviteRaf) return;
      inviteRaf = requestAnimationFrame(() => {
        inviteRaf = 0;
        queueInvite();
      });
    };
    addEventListener("scroll", onInviteScroll, { passive: true });
    addEventListener("resize", onInviteScroll, { passive: true });
  }

  window.__yuanyeTour = {
    start: (opts) => start(opts),
    resume: () => resume(),
    goStop: (i) => goStop(i),
    resumable: () => resumable(),
    isOn: () => state.on,
  };

  if (state.on) {
    const stop = cur();
    if (stop.match(file)) {
      activate();
      showStop(stop, true);
    } else showElsewhere(stop);
  } else if (state.note) {
    state.note = false;
    save();
    setTimeout(() => message("已退出带逛，想继续时点小猫的「带逛」喵～"), 900);
  } else if (secondScreen) {
    /* 首页首屏不自动邀请：开场揭开后若用户已经位于第二屏（如带锚点进入），再延时弹出 */
    const bootInvite = () => {
      if ($("#overture")) return void setTimeout(bootInvite, 300);
      if (!atSecondScreen()) return;
      clearTimeout(inviteDelayTimer);
      inviteDelayTimer = setTimeout(maybeInvite, 700);
    };
    setTimeout(bootInvite, 900);
  } else {
    setTimeout(maybeInvite, 1600);
  }
})();
