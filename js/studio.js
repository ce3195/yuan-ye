/* 鸢野 · 扩展体验：图鉴集章册 / 首页纸鸢互动 / DIY 风筝工坊 */
(function () {
  "use strict";
  const qs = (s, b = document) => b.querySelector(s);
  const qsa = (s, b = document) => Array.from(b.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pad2 = (n) => String(n).padStart(2, "0");
  const toast = (text, ms = 3200) => {
    if (typeof window.message === "function") {
      window.message(text);
      return;
    }
    const box = qs("#notice");
    if (box) {
      box.textContent = text;
      box.classList.add("visible");
      setTimeout(() => box.classList.remove("visible"), ms);
    }
  };

  /* ============================================================
     一、图鉴集章册
     ============================================================ */
  /* 藏印只在当前浏览会话中保留：同一标签页内跨页集章有效，关闭页面或重开浏览器后自动清零。 */
  const ALBUM_KEY = "yuanye-stamp-album-v1";
  const COMPLETE_KEY = "yuanye-stamp-complete-at";
  const SHOW_KEY = "yuanye-kite-show-seen-v1";
  const TOUR_STAMP_KEY = "yuanye-tour-stamp-v1";
  const readTourStamp = () => {
    try {
      return Number(sessionStorage.getItem(TOUR_STAMP_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  };
  const SPECIES = [
    {
      id: "swallow",
      no: "01",
      name: "牡丹沙燕",
      file: "swallow.html",
      type: "硬翅",
      image: "images/swallow.webp",
      tint: "#e2eae2",
      rot: -4,
    },
    {
      id: "butterfly",
      no: "02",
      name: "花间彩蝶",
      file: "butterfly.html",
      type: "软翅",
      image: "images/butterfly.webp",
      tint: "#f3e3c5",
      rot: 3,
    },
    {
      id: "fish",
      no: "03",
      name: "锦尾金鱼",
      file: "fish.html",
      type: "软翅",
      image: "images/fish.webp",
      tint: "#f2dbd0",
      rot: -3,
    },
    {
      id: "cicada",
      no: "04",
      name: "碧翼鸣蝉",
      file: "cicada.html",
      type: "软翅",
      image: "images/cicada.webp",
      tint: "#d9e8e8",
      rot: 4,
    },
    {
      id: "lantern",
      no: "05",
      name: "莲纹宫灯",
      file: "lantern.html",
      type: "立体",
      image: "images/lantern.webp",
      tint: "#eee5d2",
      rot: -2,
    },
  ];
  const cleanIds = (arr) => {
    const list = Array.isArray(arr) ? arr : [];
    return SPECIES.filter((sp) => list.includes(sp.id)).map((sp) => sp.id);
  };
  const readAlbum = () => {
    try {
      return cleanIds(JSON.parse(sessionStorage.getItem(ALBUM_KEY) || "[]"));
    } catch {
      return [];
    }
  };
  const saveAlbum = (ids) => {
    try {
      sessionStorage.setItem(ALBUM_KEY, JSON.stringify(Array.from(new Set(ids))));
    } catch {}
  };
  const saveCompleteAt = () => {
    try {
      if (!sessionStorage.getItem(COMPLETE_KEY)) sessionStorage.setItem(COMPLETE_KEY, String(Date.now()));
    } catch {}
  };
  /* 清理旧版本写入的跨会话备份，确保重开页面时藏印从 0/5 重新开始 */
  const clearLegacyAlbumStorage = () => {
    try {
      localStorage.removeItem(ALBUM_KEY);
      localStorage.removeItem(COMPLETE_KEY);
    } catch {}
    try {
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `yuanye_stamps=; Max-Age=0; Path=/; SameSite=Lax${secure}`;
    } catch {}
    try {
      if (window.indexedDB) {
        const req = indexedDB.deleteDatabase("yuanye-studio");
        req.onblocked = () => {};
        req.onerror = () => {};
      }
    } catch {}
    try {
      const data = JSON.parse(window.name || "{}");
      if (data && data.__yuanyeAlbum) {
        delete data.__yuanyeAlbum;
        delete data.album;
        window.name = Object.keys(data).length ? JSON.stringify(data) : "";
      }
    } catch {}
    if (!/^https?:$/.test(location.protocol)) return;
    try {
      const u = new URL(location.href);
      if (!u.searchParams.has("stamps")) return;
      u.searchParams.delete("stamps");
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    } catch {}
  };
  clearLegacyAlbumStorage();
  const collected = readAlbum();
  let albumOverlay, albumHideTimer = 0, lastAlbumFocus = null;
  let showWrap = null,
    showTimer = 0,
    showAnims = [];

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "album-fab";
  fab.setAttribute("aria-label", "打开图鉴集章册");
  fab.setAttribute("aria-haspopup", "dialog");
  fab.setAttribute("aria-expanded", "false");
  fab.innerHTML =
    '<svg aria-hidden="true" class="icon album-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M9 3.5h6l-1 7h2.5a3 3 0 0 1 3 3v2H4.5v-2a3 3 0 0 1 3-3H10l-1-7Z"/><path d="M4.5 19.5h15"/></svg><span class="album-label">集章册</span><b class="album-count">0/5</b>';
  const headerActions = qs("header .actions");
  const headerTry = headerActions ? qs(".try", headerActions) : null;
  if (headerTry) headerTry.insertAdjacentElement("afterend", fab);
  else if (headerActions) headerActions.appendChild(fab);
  else document.body.appendChild(fab);

  albumOverlay = document.createElement("div");
  albumOverlay.className = "album-overlay";
  albumOverlay.hidden = true;
  albumOverlay.innerHTML = `
    <div class="album-backdrop" data-album-close></div>
    <div class="album-panel" role="dialog" aria-modal="true" aria-labelledby="albumTitle">
      <button type="button" class="album-close" aria-label="关闭集章册" data-album-close>×</button>
      <div class="album-head">
        <span class="eyebrow">鸢野 · 寻鸢记</span>
        <h2 id="albumTitle">图鉴集章册</h2>
        <p>每翻开一只纸鸢的展页，就会自动盖下一枚藏印。集齐五枚，风会记得你的名字。</p>
        <div class="album-meter"><span><i></i></span><b class="album-progress-text">0 / 5</b></div>
      </div>
      <div class="album-stamps">
        ${SPECIES.map(
          (sp, i) => `
          <a class="stamp-card" href="${sp.file}" data-stamp="${sp.id}" style="--tint:${sp.tint};--rot:${sp.rot}deg;--i:${i}">
            <span class="stamp-no">图 / ${sp.no}</span>
            <span class="stamp-disc">
              <span class="stamp-img"><img src="${sp.image}" alt="${sp.name}" loading="lazy" /></span>
              <span class="stamp-word">鸢野藏印</span>
              <span class="stamp-lock">待寻</span>
            </span>
            <b class="stamp-name">${sp.name}</b>
            <span class="stamp-meta">${sp.type} · 未集</span>
          </a>`,
        ).join("")}
      </div>
      <div class="album-tour">
        <div class="tour-stamp" data-tour-stamp>
          <span class="tour-stamp-disc" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor" focusable="false"><ellipse cx="6.8" cy="9.2" rx="2.1" ry="2.8"/><ellipse cx="11.8" cy="5.9" rx="2.1" ry="2.9"/><ellipse cx="17.2" cy="9.2" rx="2.1" ry="2.8"/><path d="M12 11.6c-3.4 0-6.2 3-6.2 5.6 0 1.8 1.4 2.9 3.2 2.9 1.2 0 2.1-.5 3-.5s1.8.5 3 .5c1.8 0 3.2-1.1 3.2-2.9 0-2.6-2.8-5.6-6.2-5.6Z"/></svg></span>
          <div class="tour-stamp-copy">
            <span class="tour-stamp-kicker">导览章 · 小猫带逛</span>
            <b>小猫学徒</b>
            <p class="tour-stamp-note"></p>
          </div>
          <div class="tour-stamp-side">
            <span class="tour-stamp-state">未获得</span>
            <span class="tour-stamp-date"></span>
            <button type="button" class="tour-stamp-go">跟小猫逛</button>
          </div>
        </div>
      </div>
      <div class="album-cert" hidden>
        <div class="cert-inner">
          <span class="cert-eyebrow">五章集齐 · 鸢野认证</span>
          <h3>鸢野守艺人</h3>
          <p>牡丹沙燕、花间彩蝶、锦尾金鱼、碧翼鸣蝉、莲纹宫灯——五只纸鸢都认得你了。愿你心里常有一阵好风。</p>
          <div class="cert-row">
            <span class="cert-date"></span>
            <span class="cert-seal" aria-hidden="true">鸢野</span>
          </div>
        </div>
        <button type="button" class="btn cert-fly">再放一次满屏纸鸢</button>
      </div>
      <div class="album-note">
        <p></p>
        <a class="more" href="gallery.html">前往风筝图鉴 <span aria-hidden="true">↗</span></a>
      </div>
    </div>`;
  document.body.appendChild(albumOverlay);

  const renderAlbum = () => {
    const n = collected.length;
    const complete = n === SPECIES.length;
    qs(".album-count", fab).textContent = `${n}/5`;
    fab.classList.toggle("complete", complete);
    fab.setAttribute("aria-label", `打开图鉴集章册，已集 ${n} / 5`);
    const bar = qs(".album-meter i", albumOverlay);
    if (bar) bar.style.width = `${(n / SPECIES.length) * 100}%`;
    const meterText = qs(".album-progress-text", albumOverlay);
    if (meterText) meterText.textContent = `${n} / 5`;
    SPECIES.forEach((sp) => {
      const card = qs(`.stamp-card[data-stamp="${sp.id}"]`, albumOverlay);
      if (!card) return;
      const on = collected.includes(sp.id);
      card.classList.toggle("is-on", on);
      card.setAttribute("aria-label", on ? `${sp.name}，已集章，查看展页` : `${sp.name}，未集章，前往展页`);
      qs(".stamp-meta", card).textContent = `${sp.type} · ${on ? "已集" : "未集"}`;
    });
    const cert = qs(".album-cert", albumOverlay);
    const note = qs(".album-note", albumOverlay);
    if (cert) {
      cert.hidden = !complete;
      if (complete) {
        saveCompleteAt();
        let ts = 0;
        try {
          ts = Number(sessionStorage.getItem(COMPLETE_KEY) || 0);
        } catch {}
        const d = ts ? new Date(ts) : new Date();
        qs(".cert-date", cert).textContent = `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())} · 五枚藏印`;
      }
    }
    if (note) {
      note.hidden = complete;
      const p = qs("p", note);
      if (p) p.textContent = n === 0 ? "还没有藏印。选一只纸鸢，翻开它的展页吧。" : `已集 ${n} 枚，还差 ${SPECIES.length - n} 枚藏印。`;
    }
    const tourStamp = qs(".tour-stamp", albumOverlay);
    if (tourStamp) {
      const ts = readTourStamp(),
        on = !!ts;
      tourStamp.classList.toggle("is-on", on);
      const st = qs(".tour-stamp-state", tourStamp);
      if (st) st.textContent = on ? "已盖下" : "未获得";
      const tn = qs(".tour-stamp-note", tourStamp);
      if (tn)
        tn.textContent = on
          ? "跟着纸鸢小猫走完 7 站主线，这枚导览章就归你啦。"
          : "跟着纸鸢小猫走完 7 站主线，每站完成一个小任务，就能盖下这枚导览章。";
      const go = qs(".tour-stamp-go", tourStamp);
      if (go) {
        go.textContent = on ? "再跟小猫逛一次" : "跟小猫逛";
        go.setAttribute("aria-label", on ? "再跟小猫逛一次" : "开始小猫带逛");
      }
      const date = qs(".tour-stamp-date", tourStamp);
      if (date) {
        if (on) {
          const d = new Date(ts);
          date.textContent = `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
        } else date.textContent = "";
      }
    }
  };

  const openAlbum = (ev) => {
    clearTimeout(albumHideTimer);
    if (ev && ev.currentTarget) lastAlbumFocus = ev.currentTarget;
    fab.setAttribute("aria-expanded", "true");
    renderAlbum();
    albumOverlay.hidden = false;
    requestAnimationFrame(() => albumOverlay.classList.add("open"));
    document.documentElement.classList.add("album-lock");
    const c = qs(".album-close", albumOverlay);
    if (c) setTimeout(() => c.focus({ preventScroll: true }), 60);
  };
  const closeAlbum = () => {
    if (albumOverlay.hidden) return;
    fab.setAttribute("aria-expanded", "false");
    albumOverlay.classList.remove("open");
    document.documentElement.classList.remove("album-lock");
    clearTimeout(albumHideTimer);
    albumHideTimer = setTimeout(() => {
      if (!albumOverlay.classList.contains("open")) albumOverlay.hidden = true;
    }, 230);
    if (lastAlbumFocus && lastAlbumFocus.focus) lastAlbumFocus.focus({ preventScroll: true });
  };
  fab.addEventListener("click", openAlbum);
  albumOverlay.addEventListener("click", (e) => {
    if (e.target.closest("[data-album-close]")) {
      closeAlbum();
      return;
    }
    if (e.target.closest(".cert-fly")) {
      closeAlbum();
      setTimeout(() => launchKiteShow(true), 180);
      return;
    }
    if (e.target.closest(".tour-stamp-go")) {
      closeAlbum();
      setTimeout(() => {
        if (window.__yuanyeTour) window.__yuanyeTour.start({ fresh: true });
      }, 260);
    }
  });

  const addSpecimenSeal = (sp, isNew) => {
    const fig = qs(".specimen");
    if (!fig) return;
    let seal = qs(".specimen-seal", fig);
    if (!seal) {
      seal = document.createElement("span");
      seal.className = "specimen-seal";
      seal.setAttribute("aria-label", `${sp.name}，已集章`);
      seal.innerHTML = "<i>鸢野</i><b>已集</b>";
      fig.appendChild(seal);
    }
    if (!isNew) seal.style.animation = "none";
  };
  const markGalleryCards = () => {
    SPECIES.forEach((sp) => {
      if (!collected.includes(sp.id)) return;
      qsa(`.card.${sp.id}`).forEach((card) => {
        if (qs(".card-collected", card)) return;
        const fig = qs("figure", card);
        if (!fig) return;
        const b = document.createElement("span");
        b.className = "card-collected";
        b.textContent = "已集";
        fig.appendChild(b);
      });
    });
  };
  const bumpFab = () => {
    fab.classList.remove("bump");
    void fab.offsetWidth;
    fab.classList.add("bump");
    setTimeout(() => fab.classList.remove("bump"), 900);
  };
  const collectStamp = (sp) => {
    const isNew = !collected.includes(sp.id);
    if (isNew) {
      collected.push(sp.id);
      collected.splice(0, collected.length, ...cleanIds(collected));
      saveAlbum(collected);
      if (collected.length === SPECIES.length) saveCompleteAt();
      renderAlbum();
      bumpFab();
      markGalleryCards();
    }
    addSpecimenSeal(sp, isNew);
    if (isNew) {
      const n = collected.length;
      if (n === SPECIES.length) {
        renderAlbum();
        setTimeout(() => launchKiteShow(true), 760);
      } else {
        toast(`已盖下「${sp.name}」藏印 · 图鉴集章 ${n}/5`);
      }
    }
  };
  const currentFile = () => location.pathname.split("/").pop() || "index.html";
  const currentSpecies = SPECIES.find((sp) => sp.file === currentFile());
  if (currentSpecies) collectStamp(currentSpecies);
  renderAlbum();
  markGalleryCards();
  /* 供带逛模式调用：走完 7 站后盖下导览章 */
  window.__yuanyeTourStamp = () => {
    let first = false,
      ts = readTourStamp();
    if (!ts) {
      ts = Date.now();
      try {
        sessionStorage.setItem(TOUR_STAMP_KEY, String(ts));
      } catch {}
      first = true;
    }
    renderAlbum();
    bumpFab();
    if (first) toast("已盖下「导览章 · 小猫学徒」");
    return first;
  };

  function launchKiteShow(force) {
    if (showWrap) return;
    try {
      if (!force && localStorage.getItem(SHOW_KEY) === "1") return;
      localStorage.setItem(SHOW_KEY, "1");
    } catch {}
    const wrap = document.createElement("div");
    wrap.className = "kite-show";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "五章集齐，鸢野守艺人");
    const veil = document.createElement("div");
    veil.className = "kite-show-veil";
    wrap.appendChild(veil);
    if (!reduce.matches && typeof Element.prototype.animate === "function") {
      const vw = innerWidth,
        vh = innerHeight;
      for (let i = 0; i < 16; i++) {
        const sp = SPECIES[i % SPECIES.length];
        const img = document.createElement("img");
        img.src = sp.image;
        img.alt = "";
        img.className = "kite-show-kite";
        img.draggable = false;
        const size = 44 + Math.round(Math.random() * 68);
        img.style.width = `${size}px`;
        const dir = i % 2 ? -1 : 1;
        const sx = dir === 1 ? -size - 30 : vw + 30;
        const ex = dir === 1 ? vw + 30 : -size - 30;
        const sy = 0.08 * vh + Math.random() * 0.82 * vh;
        const ey = clamp(sy + (Math.random() - 0.5) * 0.42 * vh, 24, vh - 60);
        const rot = Math.random() * 36 - 18;
        const dur = 3600 + Math.random() * 2600;
        const midY = sy + (ey - sy) * 0.5 + ((i % 3) - 1) * 54;
        const anim = img.animate(
          [
            { transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg)` },
            { transform: `translate(${(sx + ex) / 2}px, ${midY}px) rotate(${rot + dir * 20}deg)` },
            { transform: `translate(${ex}px, ${ey}px) rotate(${rot + dir * 40}deg)` },
          ],
          { duration: dur, delay: -Math.random() * dur, iterations: Infinity, easing: "ease-in-out" },
        );
        showAnims.push(anim);
        wrap.appendChild(img);
      }
    }
    const card = document.createElement("div");
    card.className = "kite-show-card";
    card.innerHTML = `
      <button type="button" class="kite-show-close" aria-label="关闭">×</button>
      <span class="eyebrow">五章集齐 · 鸢野认证</span>
      <h3>鸢野守艺人</h3>
      <p>牡丹沙燕、花间彩蝶、锦尾金鱼、碧翼鸣蝉、莲纹宫灯——五只纸鸢都认得你了。愿你心里常有一阵好风。</p>
      <div class="kite-show-actions">
        <button type="button" class="btn kite-show-album">打开集章册</button>
        <button type="button" class="diy-btn ghost kite-show-ok">收下称号</button>
      </div>`;
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    showWrap = wrap;
    document.documentElement.classList.add("kite-show-lock");
    requestAnimationFrame(() => wrap.classList.add("open"));
    qs(".kite-show-close", card).onclick = closeKiteShow;
    qs(".kite-show-ok", card).onclick = closeKiteShow;
    qs(".kite-show-album", card).onclick = () => {
      closeKiteShow();
      setTimeout(openAlbum, 180);
    };
    veil.addEventListener("click", closeKiteShow);
    showTimer = setTimeout(closeKiteShow, 12000);
  }
  function closeKiteShow() {
    if (!showWrap) return;
    clearTimeout(showTimer);
    showAnims.forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    showAnims = [];
    const w = showWrap;
    showWrap = null;
    w.classList.remove("open");
    document.documentElement.classList.remove("kite-show-lock");
    setTimeout(() => w.remove(), 380);
  }
  const maybeHomeShow = () => {
    if (!document.body.classList.contains("index") || collected.length < SPECIES.length) return;
    try {
      if (localStorage.getItem(SHOW_KEY) === "1") return;
    } catch {}
    const wait = () => {
      const veilOn = !!qs(".overture") && !document.body.classList.contains("veil-lifted");
      if (veilOn) {
        setTimeout(wait, 350);
        return;
      }
      setTimeout(() => {
        if (!albumOverlay.classList.contains("open") && !qs(".diy-overlay.open")) launchKiteShow(false);
      }, 900);
    };
    wait();
  };
  maybeHomeShow();

/* ============================================================
     二、首页纸鸢互动：地面跟随指针 / 陀螺仪轻摆；
     放线后进入连续放飞模式：按住收放线、上下拖动、风力与小阵风
     ============================================================ */
  (function initHeroKite() {
    const hero = qs(".hero"),
      air = qs(".air"),
      control = qs(".control"),
      stage = qs(".stage");
    if (!document.body.classList.contains("index") || !air || !control || !stage || !hero) return;
    air.setAttribute("draggable", "false");
    stage.classList.add("air-stage");

    /* 起飞按钮（未放飞时） */
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "air-release";
    btn.title = "放线，亲手把纸鸢放上天空（也可按住纸鸢）";
    btn.setAttribute("aria-label", "放线，进入纸鸢放飞模式");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8c4-3 6 3 10 0s5-2 8 0M2 13c4-3 7 3 11 0s5-2 9 0M5 18c3-2 5 2 8 0s4-1 6 0"/></svg><span>放线</span>';
    control.appendChild(btn);

    /* 阵风风线 */
    const gustField = document.createElement("div");
    gustField.className = "gust-field";
    gustField.setAttribute("aria-hidden", "true");
    gustField.innerHTML = "<i></i><i></i><i></i><i></i>";
    hero.appendChild(gustField);

    /* 放飞操控台 */
    const dock = document.createElement("div");
    dock.className = "flight-dock";
    dock.hidden = true;
    dock.setAttribute("role", "group");
    dock.setAttribute("aria-label", "纸鸢放飞操控台");
    dock.innerHTML = `
      <button type="button" class="fd-close" aria-label="收筝落地" title="收筝落地（Esc）">×</button>
      <div class="fd-wind">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 10v4m5-8v12m5-16v20m5-15v10m5-7v4"/></svg>
        <div class="fd-wind-text"><span>风力</span><b class="fd-wind-value" id="fdWindValue">2 级 · 和风</b></div>
        <div class="fd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      <div class="fd-alt">
        <div class="fd-alt-head"><span>飞行高度</span><span class="fd-goal">云线 52%</span><b id="fdAltValue">0%</b></div>
        <div class="fd-meter" id="fdMeter" role="progressbar" aria-label="飞行高度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="fd-meter-fill"></i></div>
      </div>
      <div class="fd-actions">
        <button type="button" class="fd-btn fd-reel" aria-label="按住收线，让纸鸢降低"><span>收线</span><kbd>↓</kbd></button>
        <button type="button" class="fd-btn fd-let" aria-label="按住放线，让纸鸢升高"><span>放线</span><kbd>↑</kbd></button>
      </div>
      <p class="fd-hint"><span class="fd-hint-text">按住「放线」升高，乘着阵风穿过 52% 云线；按住「收线」落地。</span></p>`;
    stage.appendChild(dock);

    const ui = {
      close: qs(".fd-close", dock),
      windValue: qs("#fdWindValue", dock),
      bars: qsa(".fd-bars i", dock),
      altValue: qs("#fdAltValue", dock),
      meter: qs("#fdMeter", dock),
      fill: qs(".fd-meter-fill", dock),
      hint: qs(".fd-hint", dock),
      hintText: qs(".fd-hint-text", dock),
      reel: qs(".fd-reel", dock),
      let: qs(".fd-let", dock),
    };

    const WIND_NAMES = ["软风", "和风", "劲风", "强风", "烈风"];
    const GUST_DUR = 1.8;
    const S = {
      active: false,
      line: 8,
      wind: 0.52,
      level: 2,
      gust: 0,
      gustLeft: 0,
      nextGust: 3.4,
      t: 0,
      maxAlt: 8,
      passed52: false,
      passed85: false,
      topWarned: false,
      last: 0,
      raf: 0,
      hintTimer: 0,
      returnTimer: 0,
    };
    const hold = { let: false, reel: false };
    const heldKeys = new Set();
    let drag = null,
      lastAlt = -1,
      lastLevel = -1,
      lastHint = "";

    const altitude = () => clamp(S.line + (S.wind - 0.5) * 12, 0, 100);
    const levelFor = (w) => (w < 0.4 ? 1 : w < 0.62 ? 2 : w < 0.84 ? 3 : w < 1.06 ? 4 : 5);
    const defaultHint = () => "按住「放线」升高，按住「收线」落地；上下拖动纸鸢也可收放线。";

    /* ---------- 地面状态：跟随指针 / 陀螺仪轻摆 ---------- */
    let tx = 0,
      ty = 0,
      tr = 0,
      cx = 0,
      cy = 0,
      cr = 0,
      tiltRaf = 0;
    const setTilt = (x, y, r) => {
      tx = x;
      ty = y;
      tr = r;
      if (!tiltRaf) tiltRaf = requestAnimationFrame(tickTilt);
    };
    const applyTilt = () => {
      if (S.active || air.classList.contains("is-returning")) return;
      air.style.translate = `${cx.toFixed(2)}px calc(-50% + ${cy.toFixed(2)}px)`;
      air.style.rotate = `${cr.toFixed(2)}deg`;
    };
    function tickTilt() {
      tiltRaf = 0;
      if (S.active) return;
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      cr += (tr - cr) * 0.12;
      applyTilt();
      if (Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tr - cr) > 0.04) tiltRaf = requestAnimationFrame(tickTilt);
    }
    if (!reduce.matches) {
      addEventListener(
        "pointermove",
        (e) => {
          if (S.active || !matchMedia("(hover: hover)").matches) return;
          if (scrollY > innerHeight * 0.9) return;
          const r = air.getBoundingClientRect();
          if (!r.width) return;
          const nx = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5), -1, 1);
          const ny = clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight * 0.55), -1, 1);
          setTilt(nx * 16, ny * 11, nx * 3.6 + ny * 1.2);
        },
        { passive: true },
      );
      document.addEventListener("mouseleave", () => setTilt(0, 0, 0));
      addEventListener(
        "scroll",
        () => {
          if (scrollY > innerHeight * 0.9) setTilt(0, 0, 0);
        },
        { passive: true },
      );
      const onOrient = (e) => {
        if (S.active || (e.gamma == null && e.beta == null)) return;
        const nx = clamp((e.gamma || 0) / 28, -1, 1);
        const ny = clamp(((e.beta == null ? 42 : e.beta) - 42) / 26, -1, 1);
        setTilt(nx * 15, ny * 10, nx * 3.4);
      };
      if ("DeviceOrientationEvent" in window) {
        addEventListener("deviceorientation", onOrient, { passive: true });
        if (typeof DeviceOrientationEvent.requestPermission === "function") {
          const ask = () => {
            try {
              DeviceOrientationEvent.requestPermission()
                .then((res) => {
                  if (res === "granted") addEventListener("deviceorientation", onOrient, { passive: true });
                })
                .catch(() => {});
            } catch {}
          };
          addEventListener("pointerdown", ask, { once: true });
        }
      }
    }

    /* ---------- 操控台渲染 ---------- */
    function setHint(text, tone) {
      const t = tone || "";
      if (lastHint === text && ui.hint.dataset.tone === t) return;
      lastHint = text;
      ui.hintText.textContent = text;
      ui.hint.dataset.tone = t;
      ui.hint.classList.toggle("is-gust", t === "gust");
      ui.hint.classList.toggle("is-tip", t === "tip");
    }

    function updateHud() {
      const alt = Math.round(altitude());
      if (alt !== lastAlt) {
        lastAlt = alt;
        ui.altValue.textContent = `${alt}%`;
        ui.fill.style.width = `${alt}%`;
        ui.meter.setAttribute("aria-valuenow", String(alt));
      }
      if (S.level !== lastLevel) {
        lastLevel = S.level;
        ui.windValue.textContent = `${S.level} 级 · ${WIND_NAMES[S.level - 1]}`;
        ui.bars.forEach((b, i) => b.classList.toggle("is-on", i < S.level));
      }
    }

    function applyFlight() {
      const alt = altitude();
      const still = reduce.matches;
      const small = innerWidth <= 760;
      const heroH = hero.clientHeight || innerHeight;
      const maxLift = small ? Math.min(heroH * 0.115, 98) : Math.min(heroH * 0.17, 150);
      const lift = maxLift * (alt / 100);
      const gust = still ? 0 : S.gust;
      const sway = still ? 0 : Math.sin(S.t * 1.15) * (6 + gust * 9) + Math.sin(S.t * 2.1 + 0.6) * 2.2;
      const driftBase = small ? -12 : 0;
      const driftX = still
        ? 0
        : driftBase + Math.sin(S.t * 0.52 + 0.7) * (small ? 9 : 14 + alt * 0.1) + gust * (small ? 4 : 10);
      const dy = -lift + sway;
      const rot = still ? 0 : Math.sin(S.t * 1.3) * 2.8 + gust * 3.2 - (alt / 100) * 2.4;
      const scale = 1 - (alt / 100) * 0.15 - gust * 0.01;
      air.style.translate = `${driftX.toFixed(2)}px calc(-50% + ${dy.toFixed(2)}px)`;
      air.style.rotate = `${rot.toFixed(2)}deg`;
      air.style.scale = scale.toFixed(3);
    }

    function stepWind(dt) {
      S.t += dt;
      const base = 0.52 + 0.2 * Math.sin(S.t * 0.62 + 0.4) + 0.1 * Math.sin(S.t * 1.43 + 1.1);
      if (S.gustLeft <= 0 && S.t >= S.nextGust) {
        S.gustLeft = GUST_DUR;
        S.nextGust = S.t + 5.4 + Math.random() * 2.2;
        hero.classList.add("is-gust");
        dock.classList.add("is-gust");
        clearTimeout(S.hintTimer);
        setHint("阵风来了！趁势按住「放线」，纸鸢会升得更快。", "gust");
      }
      if (S.gustLeft > 0) {
        const elapsed = GUST_DUR - S.gustLeft;
        const rise = Math.min(1, elapsed / 0.35);
        const fall = Math.min(1, S.gustLeft / 0.55);
        S.gust = Math.max(0, Math.sin(rise * Math.PI * 0.5) * Math.sin(fall * Math.PI * 0.5));
        S.gustLeft = Math.max(0, S.gustLeft - dt);
        if (S.gustLeft === 0) {
          S.gust = 0;
          hero.classList.remove("is-gust");
          dock.classList.remove("is-gust");
          if (S.active) {
            clearTimeout(S.hintTimer);
            setHint(defaultHint(), "");
          }
        }
      } else {
        S.gust = 0;
      }
      S.wind = clamp(base + S.gust * 0.66, 0.16, 1.3);
      S.level = levelFor(S.wind);
    }

    function checkMilestones(alt, letOut) {
      if (!S.passed52 && alt >= 52) {
        S.passed52 = true;
        toast(`穿过云线 · 高度 ${Math.round(alt)}%`);
        if (S.gustLeft <= 0) {
          clearTimeout(S.hintTimer);
          setHint("穿过云线！风托住了纸鸢，继续放线或稳住高度。", "tip");
          S.hintTimer = setTimeout(() => {
            if (S.active && S.gustLeft <= 0) setHint(defaultHint(), "");
          }, 3200);
        }
      }
      if (!S.passed85 && alt >= 85) {
        S.passed85 = true;
        toast(`快到天顶 · 高度 ${Math.round(alt)}%`);
        if (S.gustLeft <= 0) {
          clearTimeout(S.hintTimer);
          setHint("快到天顶了，收一收线，把纸鸢稳在风里。", "tip");
          S.hintTimer = setTimeout(() => {
            if (S.active && S.gustLeft <= 0) setHint(defaultHint(), "");
          }, 3200);
        }
      }
      if (letOut && S.line >= 99.5 && !S.topWarned) {
        S.topWarned = true;
        if (S.gustLeft <= 0) {
          clearTimeout(S.hintTimer);
          setHint("线放到头了，收一收线稳住纸鸢。", "tip");
          S.hintTimer = setTimeout(() => {
            if (S.active && S.gustLeft <= 0) setHint(defaultHint(), "");
          }, 2600);
        }
      }
      if (S.line < 96) S.topWarned = false;
    }

    function stepFlight(now) {
      if (!S.active) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - S.last) / 1000));
      S.last = now;
      stepWind(dt);
      const reel = hold.reel || heldKeys.has("ArrowDown");
      const letOut = hold.let || heldKeys.has("ArrowUp");
      if (reel) S.line -= 30 * dt;
      else if (letOut) S.line += 24 * dt;
      else S.line += (S.wind - 0.46) * 5.5 * dt;
      S.line = clamp(S.line, 0, 100);
      if (reel && S.line <= 0.6) {
        landFlight(true);
        return;
      }
      const alt = altitude();
      if (alt > S.maxAlt) S.maxAlt = alt;
      checkMilestones(alt, letOut);
      updateHud();
      applyFlight();
      S.raf = requestAnimationFrame(stepFlight);
    }

    function startFlight() {
      if (S.active) return;
      clearTimeout(S.returnTimer);
      air.classList.remove("is-returning");
      if (tiltRaf) {
        cancelAnimationFrame(tiltRaf);
        tiltRaf = 0;
      }
      cx = cy = cr = tx = ty = tr = 0;
      S.active = true;
      S.t = 0;
      S.line = 8;
      S.maxAlt = 8;
      S.gust = 0;
      S.gustLeft = 0;
      S.nextGust = 3.2 + Math.random() * 1.2;
      S.wind = 0.52;
      S.level = levelFor(S.wind);
      S.passed52 = false;
      S.passed85 = false;
      S.topWarned = false;
      S.last = performance.now();
      hold.let = hold.reel = false;
      heldKeys.clear();
      drag = null;
      lastAlt = -1;
      lastLevel = -1;
      lastHint = "";
      ui.reel.classList.remove("is-held");
      ui.let.classList.remove("is-held");
      clearTimeout(S.hintTimer);
      air.classList.add("is-flying");
      stage.classList.add("is-flight");
      hero.classList.add("is-flight");
      document.body.classList.add("kite-flying");
      hero.classList.remove("is-gust");
      dock.classList.remove("is-gust");
      dock.hidden = false;
      setHint("按住「放线」升高，乘着阵风穿过 52% 云线；按住「收线」落地。", "");
      applyFlight();
      updateHud();
      S.raf = requestAnimationFrame(stepFlight);
      if (document.activeElement === btn) ui.let.focus({ preventScroll: true });
    }

    function landFlight(announce) {
      if (!S.active) return;
      S.active = false;
      cancelAnimationFrame(S.raf);
      S.raf = 0;
      clearTimeout(S.hintTimer);
      clearTimeout(pressTimer);
      pressTimer = 0;
      clearTimeout(suppressTimer);
      suppress = false;
      hold.let = hold.reel = false;
      heldKeys.clear();
      drag = null;
      ui.reel.classList.remove("is-held");
      ui.let.classList.remove("is-held");
      S.gust = 0;
      S.gustLeft = 0;
      hero.classList.remove("is-flight", "is-gust");
      stage.classList.remove("is-flight");
      document.body.classList.remove("kite-flying");
      dock.classList.remove("is-gust");
      dock.hidden = true;
      air.classList.remove("is-flying");
      air.classList.add("is-returning");
      air.style.translate = "0px calc(-50% + 0px)";
      air.style.rotate = "0deg";
      air.style.scale = "1";
      clearTimeout(S.returnTimer);
      S.returnTimer = setTimeout(
        () => {
          air.classList.remove("is-returning");
          if (!S.active) {
            air.style.translate = "";
            air.style.rotate = "";
            air.style.scale = "";
          }
        },
        reduce.matches ? 0 : 580,
      );
      if (announce) toast(`纸鸢落地 · 本次最高飞到 ${Math.round(S.maxAlt)}%`);
      if (document.activeElement && dock.contains(document.activeElement)) btn.focus({ preventScroll: true });
    }

    /* ---------- 收放线按钮：按住连续收放，轻点走一小步 ---------- */
    function nudge(kind) {
      if (!S.active) return;
      if (kind === "let") S.line = clamp(S.line + 7, 0, 100);
      else {
        S.line = clamp(S.line - 10, 0, 100);
        if (S.line <= 0.6) {
          landFlight(true);
          return;
        }
      }
      updateHud();
      applyFlight();
    }
    function bindHold(el, kind) {
      let downAt = 0;
      const stop = () => {
        if (!hold[kind]) return;
        hold[kind] = false;
        el.classList.remove("is-held");
        if (performance.now() - downAt < 190) nudge(kind);
      };
      el.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (!S.active) return;
        e.preventDefault();
        downAt = performance.now();
        hold[kind] = true;
        el.classList.add("is-held");
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      });
      ["pointerup", "pointercancel", "pointerleave", "lostpointercapture"].forEach((t) => el.addEventListener(t, stop));
      el.addEventListener("click", (e) => {
        if (e.detail === 0) nudge(kind);
      });
    }
    bindHold(ui.reel, "reel");
    bindHold(ui.let, "let");
    ui.close.addEventListener("click", () => landFlight(true));
    btn.addEventListener("click", startFlight);

    /* ---------- 键盘：↑ 放线 / ↓ 收线，Esc 收筝 ---------- */
    window.addEventListener(
      "keydown",
      (e) => {
        if (!S.active) return;
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const k = e.key;
        if (k === "Escape") {
          e.preventDefault();
          e.stopImmediatePropagation();
          landFlight(true);
          return;
        }
        if (k === "ArrowUp" || k === "ArrowDown") {
          e.preventDefault();
          e.stopImmediatePropagation();
          heldKeys.add(k);
          return;
        }
        if (k === "ArrowLeft" || k === "ArrowRight") {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true,
    );
    window.addEventListener(
      "keyup",
      (e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") heldKeys.delete(e.key);
      },
      true,
    );

    /* ---------- 拖动纸鸢 / 桌面拖动天空：向上放线升高，向下收线降低 ---------- */
    function beginDrag(e) {
      if (!S.active) return;
      drag = { y: e.clientY, line: S.line, id: e.pointerId };
    }
    function moveDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const span = Math.max(150, hero.clientHeight * 0.36);
      S.line = clamp(drag.line + ((drag.y - e.clientY) / span) * 100, 0.5, 100);
      updateHud();
      applyFlight();
    }
    function endDrag(e) {
      if (drag && (e.pointerId == null || e.pointerId === drag.id)) drag = null;
    }
    window.addEventListener("pointermove", moveDrag, { passive: true });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    hero.addEventListener("pointerdown", (e) => {
      if (!S.active || e.pointerType !== "mouse" || e.button !== 0) return;
      if (e.target.closest && e.target.closest("a, button, .flight-dock, .control, .scroll")) return;
      e.preventDefault();
      beginDrag(e);
    });

    /* 地面：按住纸鸢起飞；空中：按住纸鸢上下拖动控线 */
    let pressTimer = 0,
      sx = 0,
      sy = 0,
      suppress = false,
      suppressTimer = 0;
    const cancelPress = () => {
      clearTimeout(pressTimer);
      pressTimer = 0;
    };
    air.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (S.active) {
        e.preventDefault();
        beginDrag(e);
        suppress = true;
        clearTimeout(suppressTimer);
        try {
          air.setPointerCapture(e.pointerId);
        } catch {}
        return;
      }
      sx = e.clientX;
      sy = e.clientY;
      cancelPress();
      pressTimer = setTimeout(() => {
        pressTimer = 0;
        suppress = true;
        clearTimeout(suppressTimer);
        suppressTimer = setTimeout(() => (suppress = false), 800);
        startFlight();
      }, 330);
    });
    air.addEventListener(
      "pointermove",
      (e) => {
        if (!drag && pressTimer && (Math.abs(e.clientX - sx) > 9 || Math.abs(e.clientY - sy) > 9)) cancelPress();
      },
      { passive: true },
    );
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => air.addEventListener(t, cancelPress));
    air.addEventListener(
      "click",
      (e) => {
        if (suppress || S.active) {
          e.preventDefault();
          e.stopPropagation();
          suppress = false;
          clearTimeout(suppressTimer);
        }
      },
      true,
    );
    air.addEventListener("contextmenu", (e) => e.preventDefault());
    air.addEventListener("dragstart", (e) => e.preventDefault());

    /* 滚出首屏时自动收筝，避免风筝留在半空 */
    addEventListener(
      "scroll",
      () => {
        if (S.active && scrollY > innerHeight * 0.55) landFlight(false);
      },
      { passive: true },
    );
  })();

  /* ============================================================
     三、DIY 风筝工坊（四艺工坊页）
     ============================================================ */
  (function initDiy() {
    if (!document.body.classList.contains("craft")) return;
    const workshop = qs(".workshop"),
      mast = qs("main .mast");
    if (!workshop || !mast) return;

    const launch = document.createElement("section");
    launch.className = "diy-launch";
    launch.id = "diy";
    launch.setAttribute("aria-labelledby", "diyLaunchTitle");
    launch.innerHTML = `
      <div class="wrap diy-launch-grid">
        <div>
          <span class="eyebrow">鸢野 · DIY 风筝工坊</span>
          <h2 id="diyLaunchTitle">亲手做一只，把春风带走</h2>
          <p>选一副骨架，糊一层纸衣，配一组颜色与纹样，再放线试飞。四步做完，生成一张只属于你的风筝作品卡。</p>
          <button type="button" class="btn diy-open">进入风筝工坊
            <svg aria-hidden="true" class="icon arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>
          </button>
        </div>
        <div class="diy-preview" aria-hidden="true">
          <img class="p1" src="images/swallow.webp" alt="" />
          <img class="p2" src="images/butterfly.webp" alt="" />
          <img class="p3" src="images/fish.webp" alt="" />
          <span class="diy-preview-tag">扎 · 糊 · 绘 · 放</span>
        </div>
      </div>`;
    const anchor = qs("#popbook") || mast;
    anchor.insertAdjacentElement("afterend", launch);

    const overlay = document.createElement("div");
    overlay.className = "diy-overlay";
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="diy-backdrop"></div>
      <div class="diy-panel" role="dialog" aria-modal="true" aria-labelledby="diyTitle">
        <div class="diy-head">
          <div>
            <span class="eyebrow">鸢野 · DIY 风筝工坊</span>
            <h2 id="diyTitle">扎糊绘放，做一只自己的纸鸢</h2>
            <div class="diy-stepper" role="group" aria-label="制作步骤">
              <button type="button" data-go="0"><b>01</b>扎骨</button>
              <button type="button" data-go="1"><b>02</b>糊纸</button>
              <button type="button" data-go="2"><b>03</b>绘彩</button>
              <button type="button" data-go="3"><b>04</b>放飞</button>
            </div>
          </div>
          <button type="button" class="diy-close" aria-label="关闭风筝工坊">×</button>
        </div>
        <div class="diy-body">
          <div class="diy-stage">
            <canvas class="diy-canvas" width="900" height="1100" aria-label="风筝作品实时预览"></canvas>
          </div>
          <div class="diy-controls">
            <section class="diy-pane" data-pane="0">
              <span class="diy-step-no">第 1 艺 / 扎</span>
              <h3>先选一副骨架</h3>
              <p>好骨架左右均衡，迎风才稳。挑一只你喜欢的轮廓，竹骨先立起来。</p>
              <div class="diy-group">
                <span class="diy-label">风筝骨架</span>
                <div class="diy-options shapes" role="group" aria-label="选择风筝骨架">
                  <button type="button" class="diy-opt shape-opt" data-shape="swallow" aria-pressed="true"><img src="images/swallow.webp" alt="" /><span><b>牡丹沙燕</b><small>硬翅 · 燕尾分叉</small></span></button>
                  <button type="button" class="diy-opt shape-opt" data-shape="butterfly" aria-pressed="false"><img src="images/butterfly.webp" alt="" /><span><b>花间彩蝶</b><small>软翅 · 四翼舒展</small></span></button>
                  <button type="button" class="diy-opt shape-opt" data-shape="fish" aria-pressed="false"><img src="images/fish.webp" alt="" /><span><b>锦尾金鱼</b><small>软翅 · 长尾游风</small></span></button>
                  <button type="button" class="diy-opt shape-opt" data-shape="diamond" aria-pressed="false"><span class="shape-svg"><svg viewBox="0 0 40 40" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 4 35 18 20 36 5 18Z"/><path d="M20 4v32M5 18h30" stroke-width="1.2" opacity=".6"/></svg></span><span><b>菱板</b><small>板子 · 经典菱形</small></span></button>
                </div>
              </div>
            </section>
            <section class="diy-pane" data-pane="1" hidden>
              <span class="diy-step-no">第 2 艺 / 糊</span>
              <h3>给骨架穿一层纸衣</h3>
              <p>纸要覆得平展，边沿多留一圈。选一种纸，看看骨架被轻轻包住的样子。</p>
              <div class="diy-group">
                <span class="diy-label">纸衣</span>
                <div class="diy-options papers" role="group" aria-label="选择纸衣">
                  <button type="button" class="diy-opt paper-opt" data-paper="xuan" aria-pressed="true"><i class="paper-swatch" style="background:#f2e6cb"></i><span><b>素宣</b><small>温润米白</small></span></button>
                  <button type="button" class="diy-opt paper-opt" data-paper="juan" aria-pressed="false"><i class="paper-swatch" style="background:#cfdfd2"></i><span><b>清绢</b><small>淡青丝光</small></span></button>
                  <button type="button" class="diy-opt paper-opt" data-paper="jin" aria-pressed="false"><i class="paper-swatch" style="background:#ecd8a5"></i><span><b>洒金</b><small>金箔点点</small></span></button>
                </div>
              </div>
            </section>
            <section class="diy-pane" data-pane="2" hidden>
              <span class="diy-step-no">第 3 艺 / 绘</span>
              <h3>把花画给天空看</h3>
              <p>先定主色，再挑一道纹样。墨线一勾，纸面就有了精神。</p>
              <div class="diy-group">
                <span class="diy-label">设色</span>
                <div class="diy-options palettes" role="group" aria-label="选择配色"></div>
              </div>
              <div class="diy-group">
                <span class="diy-label">纹样</span>
                <div class="diy-options patterns" role="group" aria-label="选择纹样">
                  <button type="button" class="diy-opt pattern-opt" data-pattern="flower" data-pat="flower" aria-pressed="true"><i class="pat-dot"></i><span><b>团花</b><small>富贵牡丹</small></span></button>
                  <button type="button" class="diy-opt pattern-opt" data-pattern="cloud" data-pat="cloud" aria-pressed="false"><i class="pat-dot"></i><span><b>祥云</b><small>流云如意</small></span></button>
                  <button type="button" class="diy-opt pattern-opt" data-pattern="scale" data-pat="scale" aria-pressed="false"><i class="pat-dot"></i><span><b>鳞纹</b><small>叠鳞锦色</small></span></button>
                </div>
              </div>
              <div class="diy-group diy-wish-row">
                <label for="diyWish">题一句心愿</label>
                <input id="diyWish" class="diy-wish-input" type="text" maxlength="16" placeholder="借一缕春风，把画送上天" autocomplete="off" />
                <small>选填，最多 16 字，会印在作品卡上。</small>
              </div>
            </section>
            <section class="diy-pane" data-pane="3" hidden>
              <span class="diy-step-no">第 4 艺 / 放</span>
              <h3>在风里找平衡</h3>
              <p>线一松，纸鸢就往上走。先放线试飞，再把这张作品卡带回家。</p>
              <ul class="diy-summary"></ul>
              <div class="diy-actions">
                <button type="button" class="diy-btn primary diy-fly-btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8c4-3 6 3 10 0s5-2 8 0M2 13c4-3 7 3 11 0s5-2 9 0M5 18c3-2 5 2 8 0s4-1 6 0"/></svg><span>放线试飞</span></button>
                <button type="button" class="diy-btn gold diy-save-btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/></svg><span>保存作品卡</span></button>
                <button type="button" class="diy-btn ghost diy-reset-btn">再做一只</button>
              </div>
              <div class="diy-save-tip" role="status" aria-live="polite"></div>
            </section>
          </div>
        </div>
        <div class="diy-foot">
          <button type="button" class="diy-prev">← 上一艺</button>
          <div class="diy-progress-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <span class="diy-foot-hint">第 1 艺 / 共四艺</span>
          <button type="button" class="diy-next">下一艺 →</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const canvas = qs(".diy-canvas", overlay);
    const ctx = canvas.getContext("2d");
    const stage = qs(".diy-stage", overlay);
    const controls = qs(".diy-controls", overlay);
    const tipEl = qs(".diy-save-tip", overlay);
    const wishInput = qs("#diyWish", overlay);
    const SHAPES = {
      swallow: { title: "沙燕", full: "牡丹沙燕", type: "硬翅", dx: 0, bottom: [0, 332] },
      butterfly: { title: "花蝶", full: "花间彩蝶", type: "软翅", dx: 0, bottom: [0, 230] },
      fish: { title: "金鱼", full: "锦尾金鱼", type: "软翅", dx: 38, bottom: [-10, 100] },
      diamond: { title: "菱板", full: "菱形板子", type: "板子", dx: 0, bottom: [0, 258] },
    };
    const PAPERS = {
      xuan: { name: "素宣", bg1: "#fbf5e6", bg2: "#f1e5cb", paint: "#eadcbd", tone: "#8c7855" },
      juan: { name: "清绢", bg1: "#f1f5ea", bg2: "#dfeadd", paint: "#cbded0", tone: "#627c6c" },
      jin: { name: "洒金", bg1: "#fbf1d8", bg2: "#eed9a8", paint: "#e8d093", tone: "#b18432" },
    };
    const PALETTES = {
      zhusha: { name: "朱砂", base: "#c7321f", dark: "#8f1b10", accent: "#e7b04a", light: "#f8e9c4", stroke: "#3b2a1b", desc: "热烈年画色" },
      shiqing: { name: "石青", base: "#1f6f78", dark: "#134c54", accent: "#e8b657", light: "#f3e7c8", stroke: "#20312d", desc: "清朗青绿调" },
      tenghuang: { name: "藤黄", base: "#e0a126", dark: "#a86415", accent: "#b82b1b", light: "#fff3cf", stroke: "#3a2c18", desc: "明快暖阳色" },
      songlv: { name: "松绿", base: "#3d7a55", dark: "#27523a", accent: "#d24a2c", light: "#f6ecd2", stroke: "#23352a", desc: "山野松风调" },
      yanzhi: { name: "胭脂", base: "#b33a5d", dark: "#7d2140", accent: "#e4b65f", light: "#fae7dd", stroke: "#3a232b", desc: "柔润胭脂色" },
      moyun: { name: "墨韵", base: "#2f302c", dark: "#171715", accent: "#c93522", light: "#f4ead4", stroke: "#141412", desc: "水墨朱印调" },
    };
    const PATTERNS = { flower: "团花", cloud: "祥云", scale: "鳞纹" };
    const STEP_GUIDE = [
      ["第 1 艺 · 扎", "竹骨已立", "在右侧选一副骨架，纸鸢先有了轮廓。"],
      ["第 2 艺 · 糊", "纸衣轻覆", "在右侧选一张纸，给骨架穿上衣裳。"],
      ["第 3 艺 · 绘", "花彩待点", "配色、纹样和一句心愿，正等提笔。"],
      ["第 4 艺 · 放", "风起纸鸢", "放线试飞，或把作品卡带回家。"],
    ];
    const DEFAULTS = { shape: "swallow", paper: "xuan", palette: "zhusha", pattern: "flower", wish: "" };
    const state = Object.assign({}, DEFAULTS);
    let step = 0,
      flyOn = false,
      diyOpen = false,
      lastFocus = null;

    const palOptions = qs(".diy-options.palettes", overlay);
    palOptions.innerHTML = Object.entries(PALETTES)
      .map(
        ([id, p]) => `
        <button type="button" class="diy-opt palette-opt" data-palette="${id}" aria-pressed="${id === state.palette}">
          <span class="chips" aria-hidden="true"><i style="background:${p.base}"></i><i style="background:${p.dark}"></i><i style="background:${p.accent}"></i><i style="background:${p.light}"></i></span>
          <span><b>${p.name}</b><small>${p.desc}</small></span>
        </button>`,
      )
      .join("");

    const rgba = (hex, a) => {
      const h = hex.replace("#", "");
      const n = parseInt(h.length === 3 ? h.replace(/(.)/g, "$1$1") : h, 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    };

    function pairPath(half) {
      const p = new Path2D();
      p.addPath(half);
      p.addPath(half, new DOMMatrix([-1, 0, 0, 1, 0, 0]));
      return p;
    }
    const ellPath = (x, y, rx, ry) => {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      return p;
    };
    function buildShape(id) {
      if (id === "butterfly") {
        const upper = new Path2D();
        upper.moveTo(0, -64);
        upper.bezierCurveTo(-58, -204, -214, -262, -292, -170);
        upper.bezierCurveTo(-328, -94, -250, -18, -86, 6);
        upper.closePath();
        const lower = new Path2D();
        lower.moveTo(-6, 8);
        lower.bezierCurveTo(-150, 40, -240, 120, -208, 228);
        lower.bezierCurveTo(-140, 236, -62, 142, 0, 52);
        lower.closePath();
        return {
          parts: [
            { path: pairPath(upper), fill: "base" },
            { path: pairPath(lower), fill: "accent" },
            { path: ellPath(0, -12, 15, 124), fill: "dark" },
          ],
          ribs: [
            [[0, -126], [0, 148]],
            [[-258, -138], [-8, -52]],
            [[-224, -68], [-8, -8]],
            [[-190, 148], [-8, 78]],
            [[-158, 202], [-8, 124]],
            [[258, -138], [8, -52]],
            [[224, -68], [8, -8]],
            [[190, 148], [8, 78]],
            [[158, 202], [8, 124]],
          ],
          anchors: [
            [-158, -104, 52],
            [158, -104, 52],
            [-130, 134, 38],
            [130, 134, 38],
          ],
          details(c, pal, st) {
            if (st < 2) return;
            c.fillStyle = pal.dark;
            c.beginPath();
            c.ellipse(0, -132, 23, 21, 0, 0, 7);
            c.fill();
            c.strokeStyle = pal.stroke;
            c.lineWidth = 3;
            c.lineCap = "round";
            [-1, 1].forEach((d) => {
              c.beginPath();
              c.moveTo(d * 5, -148);
              c.bezierCurveTo(d * 18, -196, d * 54, -206, d * 64, -176);
              c.stroke();
              c.beginPath();
              c.arc(d * 64, -176, 4.6, 0, 7);
              c.fillStyle = pal.accent;
              c.fill();
            });
            [
              [-186, -130, 28],
              [186, -130, 28],
              [-136, 142, 21],
              [136, 142, 21],
            ].forEach(([x, y, r]) => {
              c.beginPath();
              c.arc(x, y, r, 0, 7);
              c.fillStyle = pal.light;
              c.fill();
              c.strokeStyle = pal.dark;
              c.lineWidth = 2.6;
              c.stroke();
              c.beginPath();
              c.arc(x, y, r * 0.52, 0, 7);
              c.fillStyle = pal.accent;
              c.fill();
              c.beginPath();
              c.arc(x, y, r * 0.24, 0, 7);
              c.fillStyle = pal.dark;
              c.fill();
            });
            for (let i = 0; i < 5; i++) {
              c.beginPath();
              c.moveTo(-9, -86 + i * 36);
              c.quadraticCurveTo(0, -78 + i * 36, 9, -86 + i * 36);
              c.strokeStyle = rgba(pal.light, 0.55);
              c.lineWidth = 2;
              c.stroke();
            }
          },
        };
      }
      if (id === "fish") {
        const body = new Path2D();
        body.moveTo(110, -30);
        body.bezierCurveTo(136, 40, 72, 108, -14, 100);
        body.bezierCurveTo(-90, 94, -130, 34, -114, -28);
        body.bezierCurveTo(-90, -96, -6, -110, 60, -80);
        body.bezierCurveTo(90, -66, 102, -48, 110, -30);
        body.closePath();
        const tail = new Path2D();
        tail.moveTo(-88, 16);
        tail.bezierCurveTo(-160, -130, -248, -172, -288, -106);
        tail.bezierCurveTo(-238, -58, -234, -8, -284, 36);
        tail.bezierCurveTo(-222, 56, -180, 24, -240, 98);
        tail.bezierCurveTo(-174, 106, -130, 84, -82, 44);
        tail.closePath();
        const finTop = new Path2D();
        finTop.moveTo(-8, -88);
        finTop.bezierCurveTo(-8, -168, -104, -196, -148, -154);
        finTop.bezierCurveTo(-104, -140, -80, -110, -68, -80);
        finTop.closePath();
        const finBot = new Path2D();
        finBot.moveTo(-22, 72);
        finBot.bezierCurveTo(-42, 152, -122, 172, -152, 132);
        finBot.bezierCurveTo(-102, 114, -92, 90, -82, 62);
        finBot.closePath();
        return {
          parts: [
            { path: body, fill: "base" },
            { path: tail, fill: "accent" },
            { path: finTop, fill: "dark" },
            { path: finBot, fill: "dark" },
          ],
          ribs: [
            [[100, -28], [-110, -10]],
            [[60, -76], [-90, -50]],
            [[70, 78], [-80, 60]],
            [[-90, 20], [-250, -80]],
            [[-88, 24], [-270, 30]],
            [[-88, 34], [-220, 92]],
            [[-20, 80], [-135, 142]],
          ],
          anchors: [
            [0, -10, 46],
            [-180, 10, 38],
            [54, -38, 20],
          ],
          details(c, pal, st) {
            if (st < 2) return;
            c.beginPath();
            c.arc(55, -36, 21, 0, 7);
            c.fillStyle = "#fff9ed";
            c.fill();
            c.strokeStyle = pal.stroke;
            c.lineWidth = 2.6;
            c.stroke();
            c.beginPath();
            c.arc(59, -36, 9, 0, 7);
            c.fillStyle = pal.dark;
            c.fill();
            c.beginPath();
            c.arc(62, -39, 3, 0, 7);
            c.fillStyle = "#fff9ed";
            c.fill();
            c.beginPath();
            c.moveTo(92, 34);
            c.quadraticCurveTo(100, 42, 88, 48);
            c.strokeStyle = pal.stroke;
            c.lineWidth = 2.4;
            c.lineCap = "round";
            c.stroke();
            c.beginPath();
            c.arc(20, -6, 34, -0.9, 0.9);
            c.strokeStyle = rgba(pal.light, 0.65);
            c.lineWidth = 2.6;
            c.stroke();
          },
        };
      }
      if (id === "diamond") {
        const d = new Path2D();
        d.moveTo(0, -246);
        d.lineTo(190, -28);
        d.lineTo(0, 258);
        d.lineTo(-190, -28);
        d.closePath();
        return {
          parts: [{ path: d, fill: "base" }],
          ribs: [
            [[0, -246], [0, 258]],
            [[-190, -28], [190, -28]],
          ],
          anchors: [
            [0, -30, 52],
            [0, -152, 24],
            [0, 108, 26],
          ],
          details(c, pal, st) {
            if (st < 2) return;
            c.fillStyle = rgba(pal.light, 0.9);
            [
              [
                [0, -244],
                [-38, -198],
                [0, -152],
                [38, -198],
              ],
              [
                [0, 256],
                [-38, 210],
                [0, 164],
                [38, 210],
              ],
            ].forEach((pts) => {
              c.beginPath();
              c.moveTo(pts[0][0], pts[0][1]);
              pts.slice(1).forEach((p) => c.lineTo(p[0], p[1]));
              c.closePath();
              c.fill();
              c.strokeStyle = pal.dark;
              c.lineWidth = 2;
              c.stroke();
            });
            c.strokeStyle = pal.accent;
            c.lineWidth = 5;
            c.lineCap = "round";
            [-1, 1].forEach((d) => {
              c.beginPath();
              c.moveTo(0, 255);
              c.bezierCurveTo(d * 16, 288, d * 44, 296, d * 30, 328);
              c.bezierCurveTo(d * 20, 350, d * 54, 360, d * 44, 382);
              c.stroke();
              c.beginPath();
              c.moveTo(d * 24 + d * 14, 312);
              c.lineTo(d * 24 + d * 34, 322);
              c.strokeStyle = pal.dark;
              c.lineWidth = 3;
              c.stroke();
              c.strokeStyle = pal.accent;
              c.lineWidth = 5;
            });
          },
        };
      }
      const wing = new Path2D();
      wing.moveTo(0, -118);
      wing.bezierCurveTo(-68, -174, -184, -214, -296, -188);
      wing.bezierCurveTo(-286, -120, -250, -38, -190, 24);
      wing.bezierCurveTo(-124, 46, -52, 30, 0, 10);
      wing.closePath();
      const tail = new Path2D();
      tail.moveTo(0, 74);
      tail.bezierCurveTo(-28, 158, -86, 252, -154, 340);
      tail.bezierCurveTo(-104, 304, -50, 250, -4, 176);
      tail.closePath();
      return {
        parts: [
          { path: pairPath(wing), fill: "base" },
          { path: pairPath(tail), fill: "dark" },
          { path: ellPath(0, -52, 44, 124), fill: "accent" },
        ],
        ribs: [
          [[0, -160], [0, 176]],
          [[-268, -142], [-6, -62]],
          [[-246, -56], [-6, -18]],
          [[-212, 4], [-8, 14]],
          [[-18, 140], [-114, 278]],
          [[268, -142], [6, -62]],
          [[246, -56], [6, -18]],
          [[212, 4], [8, 14]],
          [[18, 140], [114, 278]],
        ],
        anchors: [
          [-152, -72, 46],
          [152, -72, 46],
          [0, -28, 34],
          [-82, 222, 26],
          [82, 222, 26],
        ],
        details(c, pal, st) {
          if (st < 2) return;
          c.beginPath();
          c.ellipse(0, -172, 48, 44, 0, 0, 7);
          c.fillStyle = pal.light;
          c.fill();
          c.strokeStyle = pal.stroke;
          c.lineWidth = 2.6;
          c.stroke();
          c.beginPath();
          c.ellipse(0, -186, 34, 15, 0, 0, 7);
          c.fillStyle = pal.accent;
          c.fill();
          [-19, 19].forEach((x) => {
            c.beginPath();
            c.arc(x, -170, 9, 0, 7);
            c.fillStyle = "#fff9ed";
            c.fill();
            c.strokeStyle = pal.stroke;
            c.lineWidth = 1.6;
            c.stroke();
            c.beginPath();
            c.arc(x, -170, 3.6, 0, 7);
            c.fillStyle = pal.stroke;
            c.fill();
          });
          c.beginPath();
          c.moveTo(-10, -138);
          c.lineTo(0, -116);
          c.lineTo(10, -138);
          c.closePath();
          c.fillStyle = pal.accent;
          c.fill();
        },
      };
    }

    function drawPeony(c, x, y, r, pal) {
      c.save();
      c.translate(x, y);
      for (let ring = 0; ring < 2; ring++) {
        const n = ring ? 6 : 8,
          rr = ring ? r * 0.56 : r;
        for (let i = 0; i < n; i++) {
          c.save();
          c.rotate((i / n) * Math.PI * 2 + ring * 0.42);
          c.beginPath();
          c.ellipse(0, -rr * 0.58, rr * 0.35, rr * 0.56, 0, 0, 7);
          c.fillStyle = ring ? pal.light : pal.accent;
          c.fill();
          c.strokeStyle = rgba(pal.dark, 0.55);
          c.lineWidth = 1.5;
          c.stroke();
          c.restore();
        }
      }
      c.beginPath();
      c.arc(0, 0, r * 0.22, 0, 7);
      c.fillStyle = pal.dark;
      c.fill();
      c.beginPath();
      c.arc(0, 0, r * 0.1, 0, 7);
      c.fillStyle = pal.light;
      c.fill();
      c.restore();
    }
    function drawCloud(c, x, y, s, flip, pal) {
      c.save();
      c.translate(x, y);
      if (flip) c.scale(-1, 1);
      c.strokeStyle = pal.light;
      c.lineWidth = Math.max(3.4, s * 0.14);
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.arc(0, 0, s * 0.34, Math.PI * 0.15, Math.PI * 1.55);
      c.stroke();
      c.beginPath();
      c.arc(s * 0.52, -s * 0.1, s * 0.26, Math.PI * 0.9, Math.PI * 2.25);
      c.stroke();
      c.beginPath();
      c.moveTo(-s * 0.28, s * 0.18);
      c.bezierCurveTo(s * 0.1, s * 0.46, s * 0.6, s * 0.32, s * 0.98, s * 0.02);
      c.stroke();
      c.beginPath();
      c.arc(s * 0.12, -s * 0.12, s * 0.075, 0, 7);
      c.fillStyle = pal.accent;
      c.fill();
      c.restore();
    }
    function drawScales(c, pal) {
      const rowH = 30,
        colW = 42;
      let row = 0;
      for (let y = -290; y < 330; y += rowH, row++) {
        let col = 0;
        for (let x = -350; x < 360; x += colW, col++) {
          const xx = x + (row % 2 ? colW / 2 : 0);
          c.beginPath();
          c.arc(xx, y, colW / 2, 0, Math.PI);
          const k = (col + row) % 3;
          c.fillStyle = k === 0 ? rgba(pal.accent, 0.92) : k === 1 ? rgba(pal.light, 0.74) : rgba(pal.dark, 0.36);
          c.fill();
          c.strokeStyle = rgba(pal.stroke, 0.34);
          c.lineWidth = 1.4;
          c.stroke();
        }
      }
    }
    function drawPattern(c, pattern, shape, pal) {
      if (pattern === "scale") {
        drawScales(c, pal);
        return;
      }
      if (pattern === "cloud") {
        const cols = [-230, -80, 70, 220];
        let idx = 0;
        for (let y = -230; y <= 300; y += 108) {
          cols.forEach((x) => {
            drawCloud(c, x + (idx % 2 ? 36 : 0), y + (idx % 3 ? 0 : 26), 44, idx % 2 === 0, pal);
            idx++;
          });
        }
        return;
      }
      const shapeObj = buildShapeForAnchors(shape);
      shapeObj.anchors.forEach(([x, y, r], i) => drawPeony(c, x, y, r, pal));
      c.fillStyle = rgba(pal.light, 0.45);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const rr = 170 + ((i * 53) % 110);
        c.beginPath();
        c.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.9, 4 + (i % 3), 0, 7);
        c.fill();
      }
    }
    function buildShapeForAnchors(id) {
      if (id === "swallow") return { anchors: [[-152, -72, 46], [152, -72, 46], [0, -28, 34], [-82, 222, 26], [82, 222, 26]] };
      if (id === "butterfly") return { anchors: [[-158, -104, 52], [158, -104, 52], [-130, 134, 38], [130, 134, 38]] };
      if (id === "fish") return { anchors: [[0, -10, 46], [-180, 10, 38], [54, -38, 20]] };
      return { anchors: [[0, -30, 52], [0, -152, 24], [0, 108, 26]] };
    }

    const FONT_SERIF = '"Songti SC","STSong","SimSun","Noto Serif SC",serif';
    const FONT_SANS = '"Microsoft YaHei","PingFang SC",sans-serif';
    const fmtDate = () => {
      const d = new Date();
      return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
    };
    function drawSeal(c, x, y, size, text1, text2, bg, fg) {
      c.save();
      c.translate(x, y);
      c.rotate(0.045);
      c.fillStyle = bg;
      c.beginPath();
      c.roundRect(0, 0, size, size, 4);
      c.fill();
      c.strokeStyle = fg;
      c.lineWidth = 2;
      c.strokeRect(5, 5, size - 10, size - 10);
      c.fillStyle = fg;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = `700 ${Math.round(size * 0.31)}px ${FONT_SERIF}`;
      c.fillText(text1, size / 2, size * 0.31);
      c.fillText(text2, size / 2, size * 0.69);
      c.restore();
    }
    function drawCard(finalStep) {
      if (!ctx) return;
      const W = 900,
        H = 1100;
      ctx.clearRect(0, 0, W, H);
      const pal = PALETTES[state.palette],
        paper = PAPERS[state.paper],
        shape = SHAPES[state.shape],
        g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, paper.bg1);
      g.addColorStop(1, paper.bg2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // 纸纹与洒金
      let seed = state.paper === "xuan" ? 11 : state.paper === "juan" ? 29 : 47;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      if (state.paper === "juan") {
        ctx.strokeStyle = "rgba(255,255,255,.22)";
        ctx.lineWidth = 1;
        for (let i = -H; i < W + H; i += 22) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + H, H);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 160; i++) {
        const x = rnd() * W,
          y = rnd() * H,
          r = 0.6 + rnd() * 1.6;
        ctx.fillStyle = state.paper === "jin" && i % 3 === 0 ? rgba("#c69a3e", 0.35) : rgba(paper.tone, 0.06 + rnd() * 0.06);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      }
      if (state.paper === "jin") {
        for (let i = 0; i < 46; i++) {
          const x = rnd() * W,
            y = rnd() * H;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rnd() * 2);
          ctx.fillStyle = rgba("#c7922c", 0.35 + rnd() * 0.3);
          ctx.fillRect(-4, -1.5, 8, 3);
          ctx.restore();
        }
      }

      // 画框与页眉
      ctx.strokeStyle = rgba(pal.stroke, 0.24);
      ctx.lineWidth = 1.4;
      ctx.strokeRect(32, 32, W - 64, H - 64);
      ctx.fillStyle = rgba(pal.stroke, 0.65);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = `600 17px ${FONT_SERIF}`;
      ctx.fillText("鸢野 · 手工风筝作品卡", 66, 88);
      ctx.textAlign = "right";
      ctx.font = `600 13px ${FONT_SERIF}`;
      ctx.fillStyle = rgba(pal.stroke, 0.5);
      ctx.fillText(`WEIFANG · ${fmtDate()}`, W - 66, 88);

      // 背景日轮与远山
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = pal.light;
      ctx.beginPath();
      ctx.arc(450, 430, 285, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = rgba(pal.dark, 0.12);
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        const base = 720 + k * 26;
        ctx.moveTo(0, base + 30);
        ctx.bezierCurveTo(180, base - 20 - k * 8, 300, base + 36, 460, base + 4);
        ctx.bezierCurveTo(620, base - 28, 760, base + 20, W, base - 8);
        ctx.stroke();
      }

      // 风筝本体
      const geo = buildShape(state.shape);
      const meta = SHAPES[state.shape];
      const cx = 450,
        cy = 426,
        sc = 0.88;
      const bottomX = cx + (meta.dx + meta.bottom[0]) * sc;
      const bottomY = cy + meta.bottom[1] * sc;

      // 风筝线
      ctx.save();
      ctx.strokeStyle = rgba("#514236", 0.6);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bottomX, bottomY);
      ctx.bezierCurveTo(bottomX - 150, bottomY + 130, 160, 700, 40, 782);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(40, 782, 6.5, 0, 7);
      ctx.fillStyle = pal.dark;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(cx + meta.dx * sc, cy);
      ctx.scale(sc, sc);
      geo.parts.forEach((part) => {
        if (finalStep === 0) {
          ctx.fillStyle = "rgba(255,252,240,.28)";
          ctx.fill(part.path);
          ctx.strokeStyle = rgba("#3f4a42", 0.46);
          ctx.lineWidth = 2.3;
          ctx.setLineDash([8, 6]);
          ctx.stroke(part.path);
          ctx.setLineDash([]);
        } else if (finalStep === 1) {
          ctx.fillStyle = paper.paint;
          ctx.fill(part.path);
          if (state.paper === "jin") {
            ctx.save();
            ctx.clip(part.path);
            ctx.fillStyle = rgba("#c7922c", 0.4);
            for (let i = 0; i < 26; i++) {
              const x = rnd() * 600 - 300,
                y = rnd() * 640 - 320;
              ctx.fillRect(x, y, 7, 2.4);
            }
            ctx.restore();
          }
          ctx.strokeStyle = rgba("#4b4437", 0.34);
          ctx.lineWidth = 2.2;
          ctx.stroke(part.path);
        } else {
          ctx.fillStyle = pal[part.fill];
          ctx.fill(part.path);
          ctx.save();
          ctx.clip(part.path);
          drawPattern(ctx, state.pattern, state.shape, pal);
          ctx.restore();
          ctx.strokeStyle = rgba(pal.stroke, 0.78);
          ctx.lineWidth = 2.5;
          ctx.stroke(part.path);
        }
      });
      // 竹骨
      const ribOpacity = finalStep === 0 ? 0.75 : finalStep === 1 ? 0.42 : 0.24;
      ctx.strokeStyle = rgba(finalStep < 2 ? "#39453c" : pal.stroke, ribOpacity);
      ctx.lineWidth = finalStep === 0 ? 3.2 : 2;
      ctx.lineCap = "round";
      geo.ribs.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      });
      if (finalStep < 2) {
        ctx.fillStyle = rgba("#39453c", 0.55);
        [geo.ribs[0][0], geo.ribs[0][1]].forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, 7);
          ctx.fill();
        });
      }
      geo.details(ctx, pal, finalStep);
      ctx.restore();

      // 页脚信息
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      if (finalStep >= 2) {
        const title = `${pal.name} · ${shape.full}`;
        ctx.fillStyle = rgba(pal.stroke, 0.52);
        ctx.font = `600 13px ${FONT_SERIF}`;
        ctx.fillText("作 品 名", 66, 828);
        ctx.fillStyle = pal.dark;
        ctx.font = `700 42px ${FONT_SERIF}`;
        let fs = 42;
        while (ctx.measureText(title).width > 640 && fs > 26) {
          fs -= 2;
          ctx.font = `700 ${fs}px ${FONT_SERIF}`;
        }
        ctx.fillText(title, 64, 880);
        ctx.fillStyle = rgba(pal.stroke, 0.62);
        ctx.font = `500 17px ${FONT_SERIF}`;
        ctx.fillText(`${shape.type} · ${paper.name} · ${PATTERNS[state.pattern]} · ${fmtDate()}`, 66, 922);
        ctx.strokeStyle = rgba(pal.stroke, 0.22);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(66, 944);
        ctx.lineTo(690, 944);
        ctx.stroke();
        const wish = state.wish || "借一缕春风，把画送上天";
        ctx.fillStyle = rgba(pal.stroke, 0.84);
        let wfs = 24;
        ctx.font = `600 ${wfs}px ${FONT_SERIF}`;
        while (ctx.measureText(`“${wish}”`).width > 640 && wfs > 17) {
          wfs -= 1;
          ctx.font = `600 ${wfs}px ${FONT_SERIF}`;
        }
        ctx.fillText(`“${wish}”`, 66, 986);
        ctx.fillStyle = rgba(pal.stroke, 0.45);
        ctx.font = `500 12px ${FONT_SANS}`;
        ctx.fillText("鸢野 · 潍坊风筝文化馆 · DIY 风筝工坊作品卡", 66, 1042);
        drawSeal(ctx, 790, 944, 68, "鸢", "野", "#b72816", "#fbf3df");
      } else {
        const guide = STEP_GUIDE[finalStep];
        ctx.textAlign = "center";
        ctx.fillStyle = "#b72816";
        ctx.font = `600 15px ${FONT_SERIF}`;
        ctx.fillText(guide[0], W / 2, 852);
        ctx.fillStyle = pal.dark;
        ctx.font = `700 34px ${FONT_SERIF}`;
        ctx.fillText(guide[1], W / 2, 904);
        ctx.fillStyle = rgba(pal.stroke, 0.58);
        ctx.font = `500 16px ${FONT_SERIF}`;
        ctx.fillText(guide[2], W / 2, 944);
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(W / 2 - 27 + i * 18, 980, i === finalStep ? 5 : 3.4, 0, 7);
          ctx.fillStyle = i === finalStep ? "#b72816" : rgba(pal.stroke, 0.24);
          ctx.fill();
        }
        ctx.textAlign = "left";
        ctx.fillStyle = rgba(pal.stroke, 0.42);
        ctx.font = `500 12px ${FONT_SANS}`;
        ctx.fillText("鸢野 · 潍坊风筝文化馆 · DIY 风筝工坊", 66, 1042);
      }
    }

    function syncDiyUI() {
      qsa(".diy-stepper button", overlay).forEach((b, i) => {
        b.setAttribute("aria-current", i === step ? "step" : "false");
        b.classList.toggle("done", i < step);
      });
      qsa(".diy-pane", overlay).forEach((pane, i) => {
        pane.hidden = i !== step;
      });
      qsa("[data-shape]", overlay).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.shape === state.shape)));
      qsa("[data-paper]", overlay).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.paper === state.paper)));
      qsa("[data-palette]", overlay).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.palette === state.palette)));
      qsa("[data-pattern]", overlay).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pattern === state.pattern)));
      const prev = qs(".diy-prev", overlay),
        next = qs(".diy-next", overlay);
      prev.hidden = step === 0;
      next.hidden = step === 3;
      qsa(".diy-progress-dots i", overlay).forEach((d, i) => d.classList.toggle("on", i <= step));
      qs(".diy-foot-hint", overlay).textContent = `第 ${step + 1} 艺 / 共四艺`;
      stage.classList.toggle("flying", flyOn && step === 3);
      const flyBtn = qs(".diy-fly-btn", overlay);
      if (flyBtn) {
        qs("span", flyBtn).textContent = flyOn ? "收线停一停" : "放线试飞";
        flyBtn.setAttribute("aria-pressed", String(flyOn));
      }
      const summary = qs(".diy-summary", overlay);
      if (summary) {
        const sh = SHAPES[state.shape],
          pa = PAPERS[state.paper],
          pl = PALETTES[state.palette];
        summary.innerHTML = `
          <li><span>骨架</span><b>${sh.full} · ${sh.type}</b></li>
          <li><span>纸衣</span><b>${pa.name}</b></li>
          <li><span>设色</span><b>${pl.name}</b></li>
          <li><span>纹样</span><b>${PATTERNS[state.pattern]}</b></li>
          <li><span>题字</span><b>${esc(state.wish || "借一缕春风，把画送上天")}</b></li>`;
      }
      controls.scrollTop = 0;
      if (controls.parentElement) controls.parentElement.scrollTop = 0;
    }
    function setStep(n) {
      step = clamp(n, 0, 3);
      if (step === 3 && !reduce.matches) flyOn = true;
      if (step !== 3) flyOn = false;
      if (tipEl) tipEl.textContent = "";
      syncDiyUI();
      drawCard(step);
    }
    function openDiy(ev) {
      if (ev && ev.currentTarget) lastFocus = ev.currentTarget;
      overlay.hidden = false;
      document.documentElement.classList.add("diy-lock");
      requestAnimationFrame(() => overlay.classList.add("open"));
      setStep(step);
      const c = qs(".diy-close", overlay);
      if (c) setTimeout(() => c.focus({ preventScroll: true }), 60);
    }
    function closeDiy() {
      if (overlay.hidden) return;
      overlay.classList.remove("open");
      document.documentElement.classList.remove("diy-lock");
      diyOpen = false;
      setTimeout(() => {
        if (!overlay.classList.contains("open")) overlay.hidden = true;
      }, 260);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    qs(".diy-open", launch).addEventListener("click", openDiy);
    overlay.addEventListener("click", (e) => {
      if (e.target.closest(".diy-close") || e.target.closest(".diy-backdrop")) {
        closeDiy();
        return;
      }
      const go = e.target.closest("[data-go]");
      if (go) {
        setStep(Number(go.dataset.go));
        return;
      }
      const sh = e.target.closest("[data-shape]");
      if (sh) {
        state.shape = sh.dataset.shape;
        syncDiyUI();
        drawCard(step);
        return;
      }
      const pa = e.target.closest("[data-paper]");
      if (pa) {
        state.paper = pa.dataset.paper;
        syncDiyUI();
        drawCard(step);
        return;
      }
      const pl = e.target.closest("[data-palette]");
      if (pl) {
        state.palette = pl.dataset.palette;
        syncDiyUI();
        drawCard(step);
        return;
      }
      const pt = e.target.closest("[data-pattern]");
      if (pt) {
        state.pattern = pt.dataset.pattern;
        syncDiyUI();
        drawCard(step);
        return;
      }
      if (e.target.closest(".diy-prev")) {
        if (step > 0) setStep(step - 1);
        return;
      }
      if (e.target.closest(".diy-next")) {
        if (step < 3) setStep(step + 1);
        return;
      }
      if (e.target.closest(".diy-fly-btn")) {
        if (step !== 3) return;
        flyOn = !flyOn;
        syncDiyUI();
        return;
      }
      if (e.target.closest(".diy-reset-btn")) {
        Object.assign(state, DEFAULTS);
        wishInput.value = "";
        flyOn = false;
        step = 0;
        syncDiyUI();
        drawCard(0);
        return;
      }
      if (e.target.closest(".diy-save-btn")) {
        if (step !== 3) return;
        drawCard(3);
        const filename = `鸢野风筝-${PALETTES[state.palette].name}${SHAPES[state.shape].title}.png`;
        const finish = () => {
          if (tipEl) tipEl.textContent = `作品卡已保存：${filename}`;
        };
        try {
          canvas.toBlob((blob) => {
            if (!blob) {
              if (tipEl) tipEl.textContent = "保存失败，请再试一次。";
              return;
            }
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            finish();
          }, "image/png");
        } catch {
          if (tipEl) tipEl.textContent = "当前浏览器无法直接保存，请长按或右键预览图另存。";
        }
      }
    });
    wishInput.addEventListener("input", () => {
      state.wish = wishInput.value.slice(0, 16);
      drawCard(step);
    });
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && !overlay.hidden) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeDiy();
        }
      },
      true,
    );
    syncDiyUI();
    drawCard(0);
  })();

  /* 弹层打开时关闭其他层的 Esc 处理 */
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape") return;
      if (!albumOverlay.hidden && albumOverlay.classList.contains("open")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeAlbum();
      } else if (showWrap) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeKiteShow();
      }
    },
    true,
  );
})();