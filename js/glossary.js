/* 鸢野 · 纸鸢术语小词典：全站术语浮卡 + 词典页 */
(function () {
  "use strict";
  const $ = (s, b = document) => b.querySelector(s);
  const $$ = (s, b = document) => Array.from(b.querySelectorAll(s));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const CATS = [
    { id: "all", label: "全部" },
    { id: "four", label: "四艺" },
    { id: "frame", label: "骨架品类" },
    { id: "paper", label: "纸面彩绘" },
    { id: "fly", label: "放飞调校" },
    { id: "local", label: "潍坊风物" },
  ];
  const CAT_LABEL = { four: "四艺", frame: "骨架品类", paper: "纸面彩绘", fly: "放飞调校", local: "潍坊风物" };

  const TERMS = [
    {
      id: "zha",
      term: "扎",
      cat: "four",
      no: "第 1 艺",
      glyph: "扎",
      tagline: "给风一副骨架",
      meta: "竹篾 · 棉线 · 绑扎",
      def: "用竹篾弯出轮廓、绑扎交点，做成纸鸢的骨架。扎讲究周正、左右对称，两边弯起来的弹性也要相近。",
      aliases: [],
      more: ["去四艺工坊看「扎」", "craft.html"],
    },
    {
      id: "hu",
      term: "糊",
      cat: "four",
      no: "第 2 艺",
      glyph: "糊",
      tagline: "给骨架穿纸衣",
      meta: "绵纸 · 糨糊 · 包边",
      def: "把绵纸或绢蒙在骨架上，边缘留出包边余量，糨糊涂薄，让纸面平展、松紧一致。这道工序也叫「蒙面」。",
      aliases: [],
      more: ["去四艺工坊看「糊」", "craft.html"],
    },
    {
      id: "hui",
      term: "绘",
      cat: "four",
      no: "第 3 艺",
      glyph: "绘",
      tagline: "把花画给天空看",
      meta: "毛笔 · 墨线 · 设色",
      def: "在纸面上勾轮廓、设色、添纹样。艺人先安排大块主色和冷暖，再用墨线分隔，让纸鸢升空后依然鲜明好认。",
      aliases: [],
      more: ["去四艺工坊看「绘」", "craft.html"],
    },
    {
      id: "fang",
      term: "放",
      cat: "four",
      no: "第 4 艺",
      glyph: "放",
      tagline: "在风里找平衡",
      meta: "提线 · 线轮 · 收放线",
      def: "拴好提线，借合适的风向逐步放线、收线。放飞要选开阔场地，远离道路、电线与机场；风势过大或遇雷雨就停。",
      aliases: [],
      more: ["去四艺工坊看「放」", "craft.html"],
    },
    {
      id: "zhumi",
      term: "竹篾",
      cat: "frame",
      meta: "骨架材料",
      def: "劈成细条的竹片，轻、韧、有弹性，是传统纸鸢骨架最常用的材料。挑竹篾时除了看两边是否平衡，还要比较受压后的回弹。",
      aliases: [],
      more: ["去四艺工坊看选竹", "craft.html"],
    },
    {
      id: "hongwan",
      term: "烘弯",
      cat: "frame",
      meta: "竹篾 · 加热定型",
      def: "把竹篾加热烤软后弯出弧线，冷却定型。翅膀、燕尾等弧度常靠这一步做出来，两边弯得是否一致很考手上功夫。",
      aliases: ["烤弯"],
      more: ["去四艺工坊看「扎」", "craft.html"],
    },
    {
      id: "bangza",
      term: "绑扎",
      cat: "frame",
      meta: "细棉线 · 交点固定",
      def: "用细棉线在竹条交点缠绕、打结，把骨架固定牢靠。绑扎既要结实，也要尽量不破坏两侧的均衡。",
      aliases: [],
      more: ["去四艺工坊看「扎」", "craft.html"],
    },
    {
      id: "yingchi",
      term: "硬翅",
      cat: "frame",
      meta: "受风面固定 · 如沙燕",
      def: "翅面上下都有竹条撑住，形成比较固定的受风面，如牡丹沙燕。左右两翼的弧度与弹性要相近，飞起来才不容易偏。",
      aliases: ["硬翅风筝"],
      more: ["去风筝图鉴看沙燕", "gallery.html"],
    },
    {
      id: "ruanchi",
      term: "软翅",
      cat: "frame",
      meta: "后缘柔软 · 随风轻颤",
      def: "只撑起前缘，后缘留给风去拂动，如花间彩蝶。飞起来时翅缘轻颤，更显灵动。",
      aliases: ["软翅风筝"],
      more: ["去风筝图鉴看彩蝶", "gallery.html"],
    },
    {
      id: "banzi",
      term: "板子风筝",
      cat: "frame",
      meta: "平面板状 · 常见早期形制",
      def: "以平面板状为主体的传统风筝，结构简洁，常配尾巴保持稳定。早期常见的板子风筝，是许多后来形制的起点。",
      aliases: ["板子"],
      more: ["去纸鸢小史看看", "history.html"],
    },
    {
      id: "liti",
      term: "立体风筝",
      cat: "frame",
      meta: "撑出空间 · 如宫灯",
      def: "用竹条撑出立体空间的风筝，如莲纹宫灯；有迎风面也有侧面，造型更饱满，扎制时更要照顾前后左右的平衡。",
      aliases: ["筒子风筝"],
      more: ["去风筝图鉴看宫灯", "gallery.html"],
    },
    {
      id: "chuanshi",
      term: "串式风筝",
      cat: "frame",
      meta: "多只小风筝串连",
      def: "把多只小风筝串连在主线上的形制，升空后首尾相接，像一串飞行的省略号；龙串、串燕都属于这一类。",
      aliases: ["串风筝"],
      more: ["去纸鸢小史看看", "history.html"],
    },
    {
      id: "mengmian",
      term: "蒙面",
      cat: "paper",
      meta: "覆纸糊牢 · 纸衣",
      def: "把纸或绢覆到骨架上糊牢的工序，也是纸鸢身上的那层「纸衣」。蒙面时要留出包边余量，绷得太紧或太松都不好。",
      aliases: [],
      more: ["去四艺工坊看「糊」", "craft.html"],
    },
    {
      id: "jianghu",
      term: "糨糊",
      cat: "paper",
      meta: "传统黏合浆糊",
      def: "用面粉等调成的传统黏合浆糊，糊纸时薄薄涂一层，让纸面贴合平整。涂得太厚容易起皱，也会让纸面变重。",
      aliases: ["浆糊"],
      more: ["去四艺工坊看「糊」", "craft.html"],
    },
    {
      id: "moxian",
      term: "墨线",
      cat: "paper",
      meta: "勾轮廓 · 分色块",
      def: "彩绘中用来定轮廓、分隔色块的墨色线条。远看纸鸢时，清晰的墨线能让人一眼认出造型。",
      aliases: [],
      more: ["去四艺工坊看「绘」", "craft.html"],
    },
    {
      id: "shese",
      term: "设色",
      cat: "paper",
      meta: "上色 · 主次冷暖",
      def: "给纹样上色、安排颜色主次与冷暖。纸鸢升空后细节会变远，所以大色块往往比繁琐的小纹样更重要。",
      aliases: [],
      more: ["去四艺工坊看「绘」", "craft.html"],
    },
    {
      id: "tixian",
      term: "提线",
      cat: "fly",
      meta: "连接风筝与放飞线",
      def: "连接纸鸢与放飞线的线组，位置和长短会影响迎风角度与飞行稳定；拴好提线，是放飞前的关键一步。",
      aliases: ["脚线", "提线点"],
      more: ["去四艺工坊看「放」", "craft.html"],
    },
    {
      id: "xianlun",
      term: "线轮",
      cat: "fly",
      meta: "绕线 · 收放线工具",
      def: "用来绕线和收放线的工具。放线时让纸鸢升高，收线时把它慢慢带回身边；握轮的手势要稳，放线要匀。",
      aliases: ["绕线轮"],
      more: ["去放飞纸鸢", "fly.html"],
    },
    {
      id: "weiba",
      term: "尾巴",
      cat: "fly",
      meta: "飘带 · 帮助稳定",
      def: "有的纸鸢会在下端系上飘带或纸条作尾巴，迎风摆动时增加阻力、帮助稳住方向；不同纸鸢配尾的长短各不相同。",
      aliases: [],
      more: ["去风筝图鉴看看", "gallery.html"],
    },
    {
      id: "shaokou",
      term: "哨口",
      cat: "fly",
      meta: "风过发声",
      def: "装在风筝上的竹哨或小哨，风穿过时发声；大小不同的哨口能发出高低不同的音响，让天空多一层声音。",
      aliases: [],
      more: ["去纸鸢小史看看", "history.html"],
    },
    {
      id: "shifei",
      term: "试飞",
      cat: "fly",
      meta: "检查平衡 · 微调",
      def: "纸鸢做好或换过提线后，先在小范围试放，观察是否偏飞、打转，再微调骨架、尾巴或提线位置。试飞是「放」之前的最后一道检查。",
      aliases: [],
      more: ["去放飞纸鸢试试", "fly.html"],
    },
    {
      id: "nianhua",
      term: "木版年画",
      cat: "local",
      meta: "杨家埠 · 刻版套印",
      def: "杨家埠木版年画以刻版套印、色彩鲜明著称。年画里的花鸟鱼虫和吉祥意趣，为潍坊风筝提供了丰富的画面。",
      aliases: ["杨家埠木版年画"],
      more: ["去读纸鸢小史", "history.html"],
    },
    {
      id: "jixiang",
      term: "吉祥纹样",
      cat: "local",
      meta: "图必有意 · 意必吉祥",
      def: "牡丹、莲花、鱼、蝙蝠等带美好寓意的图案：牡丹常寄富贵，鱼谐音「余」，莲花寄寓清雅与和合。",
      aliases: [],
      more: ["去风筝图鉴看纹样", "gallery.html"],
    },
  ];

  const byId = Object.fromEntries(TERMS.map((t) => [t.id, t]));

  /* ---------- 全站术语浮卡 ---------- */
  let pop = null,
    activeTrigger = null,
    popTermId = null;

  function ensurePop() {
    if (pop) return pop;
    pop = document.createElement("div");
    pop.className = "gloss-pop";
    pop.id = "glossPop";
    pop.hidden = true;
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-modal", "false");
    pop.innerHTML = '<button type="button" class="gloss-pop-close" aria-label="关闭术语解释">×</button><div class="gloss-pop-body"></div>';
    document.body.appendChild(pop);
    pop.addEventListener("click", (e) => {
      if (e.target.closest(".gloss-pop-close")) closePop();
    });
    return pop;
  }

  function popMarkup(t) {
    return `
      <span class="gloss-pop-cat">${esc(CAT_LABEL[t.cat] || "")}</span>
      <h3 class="gloss-pop-title">${esc(t.term)}</h3>
      ${t.tagline ? `<p class="gloss-pop-tag">${esc(t.tagline)}</p>` : ""}
      <p class="gloss-pop-def">${esc(t.def)}</p>
      ${t.meta ? `<p class="gloss-pop-meta">${esc(t.meta)}</p>` : ""}
      <a class="gloss-pop-more" href="glossary.html?q=${encodeURIComponent(t.term)}">在完整词典里看「${esc(t.term)}」<span aria-hidden="true">→</span></a>`;
  }

  function positionPop() {
    if (!pop || pop.hidden || !activeTrigger) return;
    const r = activeTrigger.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const pad = 12;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    let left = r.left + r.width / 2 - pr.width / 2;
    left = Math.max(pad, Math.min(vw - pr.width - pad, left));
    let top = r.bottom + 10;
    let up = false;
    if (top + pr.height > vh - pad) {
      top = Math.max(pad, r.top - pr.height - 10);
      up = true;
    }
    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
    pop.classList.toggle("is-up", up);
  }

  function openPopFor(trigger, id) {
    const t = byId[id];
    if (!t) return;
    const box = ensurePop();
    if (activeTrigger && activeTrigger !== trigger) {
      activeTrigger.classList.remove("is-open");
      if (activeTrigger.hasAttribute("aria-expanded")) activeTrigger.setAttribute("aria-expanded", "false");
    }
    activeTrigger = trigger;
    popTermId = id;
    $(".gloss-pop-body", box).innerHTML = popMarkup(t);
    box.hidden = false;
    box.setAttribute("aria-label", `术语解释：${t.term}`);
    trigger.classList.add("is-open");
    if (trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", "true");
    positionPop();
  }

  function closePop() {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    if (activeTrigger) {
      activeTrigger.classList.remove("is-open");
      if (activeTrigger.hasAttribute("aria-expanded")) activeTrigger.setAttribute("aria-expanded", "false");
    }
    activeTrigger = null;
    popTermId = null;
  }

  document.addEventListener("click", (e) => {
    const trg = e.target.closest && e.target.closest(".gloss-term");
    if (trg) {
      e.preventDefault();
      if (popTermId === trg.dataset.term && activeTrigger === trg && pop && !pop.hidden) closePop();
      else openPopFor(trg, trg.dataset.term);
      return;
    }
    if (pop && !pop.hidden && !e.target.closest(".gloss-pop")) closePop();
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && pop && !pop.hidden) {
        e.stopPropagation();
        const back = activeTrigger;
        closePop();
        if (back && back.focus) back.focus({ preventScroll: true });
      }
    },
    true,
  );
  let resizingAt = 0;
  window.addEventListener("resize", () => {
    resizingAt = performance.now();
    if (pop && !pop.hidden) positionPop();
  });
  window.addEventListener(
    "scroll",
    () => {
      // 窗口缩放本身可能触发一次滚动事件，此时应重定位而不是关闭浮卡
      if (performance.now() - resizingAt < 180) return;
      if (pop && !pop.hidden) closePop();
    },
    { passive: true },
  );

  /* ---------- 文章里的术语自动标注（每页每个词只标第一次） ---------- */
  function autoLink() {
    if (document.body.classList.contains("glossary")) return;
    const roots = $$(
      ".intro p, .section p, .card p, .split p, .home-story p, .story p, .lead p, .notes p, .bio p, .bio dd, .method p, .method strong, .gallery-note p, .gloss-invite",
    );
    if (!roots.length) return;
    const needles = [];
    TERMS.forEach((t) => {
      [t.term, ...(t.aliases || [])].forEach((n) => {
        if (n && n.length >= 2) needles.push({ needle: n, term: t });
      });
    });
    needles.sort((a, b) => b.needle.length - a.needle.length);
    const exact = new Map(needles.map((n) => [n.needle, n.term]));
    const pattern = new RegExp(
      needles.map((n) => n.needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"),
      "g",
    );
    const used = new Set();
    roots.forEach((root) => {
      if (!root || root.closest(".glossary, .ai, .diy-overlay, .album-overlay, .kite-show, [data-no-gloss]")) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          const pe = node.parentElement;
          if (!pe) return NodeFilter.FILTER_REJECT;
          if (pe.closest("a, button, h1, h2, h3, .gloss-term, .eyebrow, script, style, [data-no-gloss]")) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const text = node.nodeValue;
        pattern.lastIndex = 0;
        let m,
          last = 0,
          frag = null;
        while ((m = pattern.exec(text))) {
          const hit = m[0],
            t = exact.get(hit);
          if (!t || used.has(t.id)) continue;
          used.add(t.id);
          if (!frag) frag = document.createDocumentFragment();
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          const b = document.createElement("button");
          b.type = "button";
          b.className = "gloss-term";
          b.dataset.term = t.id;
          b.setAttribute("aria-haspopup", "dialog");
          b.setAttribute("aria-expanded", "false");
          b.setAttribute("aria-label", `${t.term}：查看术语解释`);
          b.textContent = hit;
          frag.appendChild(b);
          last = m.index + hit.length;
        }
        if (frag) {
          if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
          node.parentNode.replaceChild(frag, node);
        }
      });
    });
  }

  /* ---------- 词典页 ---------- */
  function initPage() {
    const page = $("[data-glossary-page]");
    if (!page) return;
    const grid = $("#glossGrid"),
      four = $("#glossFour"),
      filters = $("#glossFilters"),
      search = $("#glossSearch"),
      clearBtn = $("#glossClear"),
      count = $("#glossCount"),
      empty = $("#glossEmpty"),
      wordCard = $("#glossWordCard");
    const state = { cat: "all", q: "" };

    const renderFilters = () => {
      filters.innerHTML = CATS.map(
        (c) =>
          `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === state.cat}">${esc(c.label)}</button>`,
      ).join("");
    };
    const cardMarkup = (t) => `
      <article class="gloss-card" data-id="${t.id}">
        <div class="gloss-card-head">
          <span class="gloss-card-cat">${esc(CAT_LABEL[t.cat] || "")}</span>
          <h3>${esc(t.term)}</h3>
        </div>
        <p class="gloss-card-def">${esc(t.def)}</p>
        <div class="gloss-card-foot">
          <span class="gloss-card-meta">${esc(t.meta || "")}</span>
          ${t.more ? `<a class="gloss-card-more" href="${esc(t.more[1])}">${esc(t.more[0])}<span aria-hidden="true">→</span></a>` : ""}
        </div>
      </article>`;
    const fourMarkup = (t) => `
      <article class="gloss-four-card" data-id="${t.id}">
        <div class="gloss-four-top">
          <span class="gloss-four-glyph" aria-hidden="true">${esc(t.glyph || t.term)}</span>
          <div>
            <span class="gloss-four-no">${esc(t.no || "")}</span>
            <h3>${esc(t.term)}</h3>
          </div>
        </div>
        <p class="gloss-four-tag">${esc(t.tagline || "")}</p>
        <p class="gloss-four-def">${esc(t.def)}</p>
        ${t.more ? `<a class="gloss-four-more" href="${esc(t.more[1])}">${esc(t.more[0])}<span aria-hidden="true">→</span></a>` : ""}
      </article>`;

    const matches = (t) => {
      if (state.cat !== "all" && t.cat !== state.cat) return false;
      const q = state.q.toLowerCase();
      if (!q) return true;
      const hay = [t.term, ...(t.aliases || []), t.tagline || "", t.def, t.meta || "", CAT_LABEL[t.cat] || ""]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    };

    const render = () => {
      const shown = TERMS.filter(matches);
      const fourList = shown.filter((t) => t.cat === "four");
      const rest = shown.filter((t) => t.cat !== "four");
      four.innerHTML = fourList.map(fourMarkup).join("");
      grid.innerHTML = rest.map(cardMarkup).join("");
      four.hidden = !fourList.length;
      grid.hidden = !rest.length;
      empty.hidden = shown.length > 0;
      count.textContent = state.q || state.cat !== "all" ? `找到 ${shown.length} 个词条` : `共 ${TERMS.length} 个词条`;
      if (clearBtn) clearBtn.hidden = !state.q;
    };

    /* 今日一词 / 换一个词 */
    let word = null;
    const pickWord = (first) => {
      let idx = first ? new Date().getDate() % TERMS.length : Math.floor(Math.random() * TERMS.length);
      if (!first && word && TERMS[idx].id === word.id) idx = (idx + 1) % TERMS.length;
      word = TERMS[idx];
      wordCard.innerHTML = `
        <span class="gloss-word-kicker">今日一词 · ${esc(CAT_LABEL[word.cat] || "")}</span>
        <h2>${esc(word.term)}</h2>
        <p>${esc(word.def)}</p>
        <div class="gloss-word-actions">
          <button type="button" class="gloss-word-btn" data-word-next>换一个词</button>
          <button type="button" class="gloss-word-btn primary" data-word-go>去词典里看<span aria-hidden="true">→</span></button>
        </div>`;
    };
    wordCard.addEventListener("click", (e) => {
      if (e.target.closest("[data-word-next]")) {
        pickWord(false);
      } else if (e.target.closest("[data-word-go]") && word) {
        state.cat = "all";
        state.q = word.term;
        if (search) search.value = word.term;
        renderFilters();
        render();
        const target = $("#dictionary");
        if (target) target.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
      }
    });

    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-cat]");
      if (!b) return;
      state.cat = b.dataset.cat;
      renderFilters();
      render();
    });
    if (search) {
      search.addEventListener("input", () => {
        state.q = search.value.trim();
        render();
      });
      search.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && search.value) {
          e.stopPropagation();
          search.value = "";
          state.q = "";
          render();
        }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (!search) return;
        search.value = "";
        state.q = "";
        render();
        search.focus();
      });
    }

    const params = new URLSearchParams(location.search);
    const initialQ = (params.get("q") || "").trim();
    if (initialQ) {
      state.q = initialQ;
      if (search) search.value = initialQ;
    }
    renderFilters();
    render();
    pickWord(true);

    // 页内四艺/词语卡可以使用鼠标点击选词，但保持纯阅读卡片，避免多余焦点。
    page.dataset.ready = "1";
  }

  window.YuanyeGlossary = {
    terms: TERMS,
    get(id) {
      return byId[id] || null;
    },
  };

  const boot = () => {
    autoLink();
    initPage();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();