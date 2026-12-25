(() => {
  "use strict";

  const app = document.getElementById("quizApp");
  const body = document.getElementById("quizBody");
  if (!app || !body) return;

  const STEP = document.getElementById("quizStep");
  const BAR = document.getElementById("quizBar");
  const COMBO = document.getElementById("quizCombo");
  const FLIGHT = document.getElementById("quizFlight");
  const KITE_ALT = document.getElementById("quizAltMark");
  const HEIGHT = document.getElementById("quizHeight");
  const SCORE = document.getElementById("quizScore");
  const RIGHT = document.getElementById("quizRight");
  const MAX_STREAK = document.getElementById("quizMaxStreak");
  const BEST = document.getElementById("quizBest");
  const BEST_TOP = document.getElementById("quizBestTop");
  const CONFETTI = document.getElementById("quizConfetti");

  const QUIZ_LEN = 10;
  const STORE_KEY = "yuanye-quiz-best-v1";
  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)");

  const POOL = [
    {
      tag: "四艺",
      q: "潍坊风筝的“四艺”指哪四门手艺？",
      opts: ["扎、糊、绘、放", "刻、印、染、裱", "编、织、绣、贴", "雕、漆、描、挂"],
      a: 0,
      why: "选竹扎骨、糊纸蒙面、勾线绘彩、顺势放飞——一只纸鸢从案头到天上，要走完这四步。",
      link: ["去四艺工坊细看", "craft.html"],
    },
    {
      tag: "风筝图鉴",
      q: "“牡丹沙燕”属于哪一类风筝？",
      opts: ["硬翅风筝", "软翅风筝", "立体风筝", "板子风筝"],
      a: 0,
      why: "横向竹条撑住两翼上下边，两翼挺括、燕尾深叉，这是硬翅沙燕最醒目的大轮廓。",
      link: ["去看牡丹沙燕", "swallow.html"],
    },
    {
      tag: "风筝图鉴",
      q: "下面哪一只属于软翅风筝？",
      opts: ["花间彩蝶", "牡丹沙燕", "莲纹宫灯", "蜈蚣长串"],
      a: 0,
      why: "软翅只撑前缘，后缘留给风去托起。馆里的彩蝶、金鱼和鸣蝉，都是软翅做法。",
      link: ["去看花间彩蝶", "butterfly.html"],
    },
    {
      tag: "纹样寓意",
      q: "“锦尾金鱼”最讨喜的谐音寓意是什么？",
      opts: ["年年有余", "一鸣惊人", "燕归花开", "五福临门"],
      a: 0,
      why: "鱼与“余”同音，金鱼摆尾便有了“年年有余”的好口彩，朱砂与金黄也显得喜气。",
      link: ["去看锦尾金鱼", "fish.html"],
    },
    {
      tag: "风筝图鉴",
      q: "借灯笼外形、撑出空间立体的风筝是哪一只？",
      opts: ["莲纹宫灯", "碧翼鸣蝉", "花间彩蝶", "牡丹沙燕"],
      a: 0,
      why: "莲纹宫灯是立体风筝，几片画幅立起来互相支撑；莲与“连”同音，又添一层团圆的意思。",
      link: ["去看莲纹宫灯", "lantern.html"],
    },
    {
      tag: "四艺 · 扎",
      q: "“四艺”里第一步“扎”，主要在做哪件事？",
      opts: [
        "选竹劈篾，扎出周正均衡的骨架",
        "调好颜料，给纸面勾线",
        "把绵纸蒙到骨架上",
        "系好提线，迎风试飞",
      ],
      a: 0,
      why: "扎是给风筝立骨。竹篾要修得匀净，按图样弯出弧线，对称之外还得让两端回弹相近。",
      link: ["去四艺工坊看“扎”", "craft.html"],
    },
    {
      tag: "四艺 · 糊",
      q: "“糊”这道工序里，糨糊应该怎么涂？",
      opts: [
        "涂薄，纸边翻过竹条按住，自然干透",
        "涂得越厚越牢",
        "把纸绷得越紧越好",
        "趁湿用重物压出深褶",
      ],
      a: 0,
      why: "糨糊要薄，纸边多留一圈翻过竹条。绷得太紧会牵扯骨架，太松又容易兜出深褶。",
      link: ["去四艺工坊看“糊”", "craft.html"],
    },
    {
      tag: "纸鸢小史",
      q: "“风筝制作技艺（潍坊风筝）”列入第一批国家级非遗名录是在哪一年？",
      opts: ["2006 年", "1998 年", "2011 年", "2020 年"],
      a: 0,
      why: "2006 年，“风筝制作技艺（潍坊风筝）”列入第一批国家级非物质文化遗产名录，项目编号 Ⅷ-88。",
      link: ["去纸鸢小史看时间线", "history.html"],
    },
    {
      tag: "纸鸢小史",
      q: "潍坊风筝最早兴起于哪里？",
      opts: ["杨家埠", "杨家岭", "台儿庄", "曲阜"],
      a: 0,
      why: "潍坊风筝兴于杨家埠。村里人原本就会刻版印年画，春天一到，纸、颜料和画笔便派上了新用场。",
      link: ["去纸鸢小史看杨家埠", "history.html"],
    },
    {
      tag: "纸鸢小史",
      q: "到了清乾隆年间，潍坊风筝有了什么新身份？",
      opts: [
        "成为当地重要的手工业产品",
        "刚刚被发明出来",
        "全部改用塑料骨架",
        "只供宫廷放玩",
      ],
      a: 0,
      why: "乾隆年间，风筝已经是当地重要的手工业产品，人物故事、鸟兽鱼虫都走进了风筝铺。",
      link: ["去纸鸢小史看清乾隆", "history.html"],
    },
    {
      tag: "四艺 · 绘",
      q: "风筝飞上高空后细节容易融在风里，所以绘彩时先做什么？",
      opts: [
        "先用大块的红、黄、绿安排主次",
        "先把花蕊和翎毛一根根勾完",
        "先满纸撒金粉",
        "先留白，什么也不画",
      ],
      a: 0,
      why: "放在桌上看，花瓣能画出许多层次；升到天上，细节却会融在一起。先用大块色定主次，再用墨线隔开颜色，远处才认得出。",
      link: ["去四艺工坊看“绘”", "craft.html"],
    },
    {
      tag: "四艺 · 扎",
      q: "挑竹篾时，除了看两边是否平衡，还要比较什么？",
      opts: ["两端受压后的回弹是否相近", "竹子的颜色是否一样", "竹节的数量是否相同", "竹条是否越重越好"],
      a: 0,
      why: "把竹条从正中托起看平衡，再轻轻压弯比较回弹。看似对称的翅膀，还要有相近的弹性。",
      link: ["去四艺工坊看选竹", "craft.html"],
    },
    {
      tag: "纸鸢小史",
      q: "是哪门民间艺术给了潍坊风筝最初的颜色？",
      opts: ["杨家埠木版年画", "景德镇青花瓷", "苏州刺绣", "蔚县剪纸"],
      a: 0,
      why: "杨家埠的木版年画，给了潍坊风筝最初的颜色；会刻版、印画的手，也把画带上了天。",
      link: ["去纸鸢小史看年画与风筝", "history.html"],
    },
    {
      tag: "放飞常识",
      q: "放风筝时，下面哪种做法更合适？",
      opts: [
        "背对来风，让风从背后托起纸面",
        "面对来风，让风筝迎头撞风",
        "在电线下方顺着电线放",
        "站在楼群缝隙里放高",
      ],
      a: 0,
      why: "选远离道路、电线和机场的开阔草地，感受风从背后吹来；等风托住纸面，再逐步放线。",
      link: ["去四艺工坊看“放”", "craft.html"],
    },
    {
      tag: "放飞常识",
      q: "放风筝时遇到雷雨天气，应该怎么办？",
      opts: [
        "立即停止放飞、收线，去安全处避雨",
        "趁风大把风筝放得更高",
        "把线绑在树上继续放",
        "等雨停再收，不着急",
      ],
      a: 0,
      why: "安全第一。风势过大或遇雷雨就停止放飞；线松时也记得收一收，别让风筝拖着线乱飘。",
      link: ["去四艺工坊看放飞要点", "craft.html"],
    },
    {
      tag: "纸鸢逐春",
      q: "“纸鸢逐春”小游戏里，每接住 3 朵金花会得到什么？",
      opts: ["一枚四艺印章", "一条额外生命", "一次护盾", "减少 10 秒时间"],
      a: 0,
      why: "每接住 3 朵金花得一枚四艺印章；集齐扎、糊、绘、放四枚并坚持 45 秒，就能通关。",
      link: ["去玩纸鸢逐春", "game.html"],
    },
    {
      tag: "纸鸢逐春",
      q: "小游戏里的“碧色护盾”有什么作用？",
      opts: ["挡下一次雷云", "让金花分数翻倍", "暂停游戏时间", "恢复全部生命"],
      a: 0,
      why: "护盾能挡一次雷云，不叠加；碰到雷云前带着它，就能稳稳多飞一会儿。",
      link: ["去玩纸鸢逐春", "game.html"],
    },
    {
      tag: "风筝图鉴",
      q: "花间彩蝶后翅上像水滴一样的纹样，叫什么？",
      opts: ["眼斑", "燕尾", "流苏", "莲纹"],
      a: 0,
      why: "后翅那对水滴状的眼斑，在蝴蝶翻飞时一闪一闪；前翅放花，后翅落眼斑，远看也精神。",
      link: ["去看花间彩蝶", "butterfly.html"],
    },
    {
      tag: "风筝图鉴",
      q: "“碧翼鸣蝉”为什么要在翅面留出大片浅色？",
      opts: [
        "借天空衬出薄透的感觉",
        "因为石绿颜料不够用",
        "为了让风筝飞得更低",
        "因为蝉翼不能画墨线",
      ],
      a: 0,
      why: "石绿、赭石配米白，浅色像透明翅；升空以后，天空的颜色透进留白里，蝉翼就显得又薄又亮。",
      link: ["去看碧翼鸣蝉", "cicada.html"],
    },
    {
      tag: "四艺工坊",
      q: "在“四艺工坊”的 DIY 风筝里，四步顺序是哪一项？",
      opts: [
        "扎骨 → 糊纸 → 绘彩 → 放飞",
        "绘彩 → 扎骨 → 放飞 → 糊纸",
        "糊纸 → 扎骨 → 绘彩 → 放飞",
        "扎骨 → 绘彩 → 糊纸 → 放飞",
      ],
      a: 0,
      why: "先扎骨，再糊纸，然后绘彩，最后试飞——顺着四艺的次序，亲手做一只自己的纸鸢。",
      link: ["去 DIY 一只风筝", "craft.html"],
    },
    {
      tag: "放飞纸鸢",
      q: "在“放飞纸鸢”页面写心愿，最多能写多少字？",
      opts: ["16 字", "8 字", "32 字", "不限字数"],
      a: 0,
      why: "心愿最多 16 字，写完还能保存成一张明信片，把这一阵春风留在手里。",
      link: ["去放飞纸鸢写心愿", "fly.html"],
    },
    {
      tag: "图鉴集章",
      q: "集齐五只风筝的图鉴藏印，会触发什么彩蛋？",
      opts: [
        "满屏纸鸢彩蛋和集章证书",
        "集章册自动清空",
        "解锁第六只隐藏风筝",
        "什么也不会发生",
      ],
      a: 0,
      why: "依次逛过五只风筝的详情页，藏印会落在集章册里；集齐五枚，就有满屏纸鸢和一张属于你的集章证书。",
      link: ["去图鉴集章", "gallery.html"],
    },
    {
      tag: "听风",
      q: "首页的风声如果想关掉，应该怎么做？",
      opts: [
        "点右上角的“听风”按钮手动关闭",
        "刷新页面就会自动关闭",
        "只能等它自己播完",
        "风声无法关闭",
      ],
      a: 0,
      why: "风声会自动响起营造氛围，想安静看图时，点一下右上角的听风按钮就能手动关闭。",
    },
  ];

  let queue = [];
  let idx = 0;
  let correct = 0;
  let streak = 0;
  let maxStreak = 0;
  let answered = false;
  let phase = "idle";
  let wrong = [];
  let best = readBest();
  let boostTimer = 0;
  let roundCount = 0;

  const startHTML = body.innerHTML;

  function readBest() {
    try {
      const n = parseInt(localStorage.getItem(STORE_KEY), 10);
      return Number.isFinite(n) ? Math.max(0, Math.min(QUIZ_LEN, n)) : 0;
    } catch (err) {
      return 0;
    }
  }

  function writeBest(n) {
    try {
      localStorage.setItem(STORE_KEY, String(n));
    } catch (err) {
      /* 忽略隐私模式或存储受限 */
    }
  }

  function syncBest() {
    const text = best > 0 ? best + "/" + QUIZ_LEN : "--";
    if (BEST) BEST.textContent = text;
    if (BEST_TOP) BEST_TOP.textContent = text;
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function makeRound() {
    return shuffle(POOL)
      .slice(0, QUIZ_LEN)
      .map((q) => {
        const packed = shuffle(q.opts.map((text, i) => ({ text, ok: i === q.a })));
        return {
          tag: q.tag,
          q: q.q,
          why: q.why,
          link: q.link,
          opts: packed.map((p) => p.text),
          a: packed.findIndex((p) => p.ok),
        };
      });
  }

  function setCombo(show, bump) {
    if (!COMBO) return;
    if (!show || streak < 2) {
      COMBO.hidden = true;
      COMBO.classList.remove("is-bump");
      return;
    }
    COMBO.hidden = false;
    COMBO.textContent = "连对 " + streak;
    if (bump) {
      COMBO.classList.remove("is-bump");
      void COMBO.offsetWidth;
      COMBO.classList.add("is-bump");
    }
  }

  function setAltitude(pct) {
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    FLIGHT.style.setProperty("--alt", String(v));
    if (KITE_ALT) KITE_ALT.textContent = v + "%";
    if (HEIGHT) HEIGHT.textContent = v + "%";
  }

  function pulseFlight(kind) {
    if (!FLIGHT) return;
    FLIGHT.classList.remove("is-boost", "is-dip");
    void FLIGHT.offsetWidth;
    FLIGHT.classList.add(kind);
    window.clearTimeout(boostTimer);
    boostTimer = window.setTimeout(() => FLIGHT.classList.remove(kind), 760);
  }

  function updateHud(answeredCount) {
    if (SCORE) SCORE.textContent = String(correct * 10);
    if (RIGHT) RIGHT.textContent = correct + " / " + answeredCount;
    if (MAX_STREAK) MAX_STREAK.textContent = String(maxStreak);
  }

  function arrowSvg() {
    return '<svg aria-hidden="true" class="icon arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>';
  }

  function renderQuestion() {
    const item = queue[idx];
    const letters = ["A", "B", "C", "D"];
    if (STEP) STEP.textContent = "第 " + (idx + 1) + " / " + queue.length + " 题";
    if (BAR) BAR.style.width = (idx / queue.length) * 100 + "%";
    setCombo(streak >= 2, false);
    updateHud(idx);
    setAltitude((correct / queue.length) * 100);

    body.innerHTML =
      '<div class="quiz-question" data-quiz-view="question">' +
      '<span class="quiz-tag">' +
      item.tag +
      "</span>" +
      '<h2 class="quiz-q" tabindex="-1">' +
      item.q +
      "</h2>" +
      '<div class="quiz-options" role="group" aria-label="选项">' +
      item.opts
        .map(
          (opt, i) =>
            '<button type="button" class="quiz-opt" data-opt="' +
            i +
            '"><span class="quiz-opt-letter" aria-hidden="true">' +
            letters[i] +
            '</span><span class="quiz-opt-text">' +
            opt +
            '</span><span class="quiz-opt-mark" aria-hidden="true"></span></button>'
        )
        .join("") +
      "</div>" +
      '<div class="quiz-feedback" id="quizFeedback" hidden></div>' +
      "</div>";

    const qEl = body.querySelector(".quiz-q");
    if (qEl) {
      try {
        qEl.focus({ preventScroll: true });
      } catch (err) {
        qEl.focus();
      }
    }
  }

  function startRound() {
    queue = makeRound();
    idx = 0;
    correct = 0;
    streak = 0;
    maxStreak = 0;
    wrong = [];
    answered = false;
    phase = "playing";
    roundCount += 1;
    if (CONFETTI) CONFETTI.innerHTML = "";
    if (FLIGHT) FLIGHT.classList.remove("is-boost", "is-dip");
    syncBest();
    renderQuestion();
  }

  function onOption(pick) {
    if (phase !== "playing" || answered) return;
    const item = queue[idx];
    if (!item || pick < 0 || pick >= item.opts.length) return;
    answered = true;

    const ok = pick === item.a;
    if (ok) {
      correct += 1;
      streak += 1;
      if (streak > maxStreak) maxStreak = streak;
    } else {
      streak = 0;
      wrong.push(item);
    }

    const buttons = body.querySelectorAll(".quiz-opt");
    buttons.forEach((btn) => {
      const n = Number(btn.getAttribute("data-opt"));
      btn.disabled = true;
      if (n === item.a) btn.classList.add("is-correct");
      if (n === pick && !ok) btn.classList.add("is-wrong");
      if (n !== item.a && n !== pick) btn.classList.add("is-dim");
    });

    const feedback = body.querySelector("#quizFeedback");
    if (feedback) {
      const linkHTML = item.link
        ? '<a class="quiz-link" href="' +
          item.link[1] +
          '">' +
          item.link[0] +
          ' <span aria-hidden="true">→</span></a>'
        : "";
      const nextLabel = idx === queue.length - 1 ? "看看成绩" : "下一题";
      feedback.innerHTML =
        '<p class="quiz-verdict ' +
        (ok ? "is-ok" : "is-no") +
        '">' +
        (ok
          ? '<span class="quiz-verdict-icon" aria-hidden="true">✓</span>答对了！纸鸢又高一截。'
          : '<span class="quiz-verdict-icon" aria-hidden="true">×</span>差一点，正确答案是 ' +
            "ABCD".charAt(item.a) +
            " · " +
            item.opts[item.a] +
            "。") +
        "</p>" +
        '<div class="quiz-explain"><p>' +
        item.why +
        "</p>" +
        linkHTML +
        "</div>" +
        '<div class="quiz-feedback-actions"><button type="button" class="btn quiz-next" data-next>' +
        nextLabel +
        arrowSvg() +
        "</button></div>";
      feedback.hidden = false;
    }

    if (BAR) BAR.style.width = ((idx + 1) / queue.length) * 100 + "%";
    updateHud(idx + 1);
    setCombo(streak >= 2, ok);
    setAltitude((correct / queue.length) * 100);
    pulseFlight(ok ? "is-boost" : "is-dip");

    const nextBtn = body.querySelector("[data-next]");
    if (nextBtn) {
      try {
        nextBtn.focus({ preventScroll: true });
      } catch (err) {
        nextBtn.focus();
      }
    }
  }

  function onNext() {
    if (phase !== "playing" || !answered) return;
    if (idx >= queue.length - 1) {
      finish();
      return;
    }
    idx += 1;
    answered = false;
    renderQuestion();
  }

  function rankFor(score) {
    if (score >= 9) {
      return {
        seal: "魁",
        title: "鸢野大学士",
        sub: "十问九稳，风里的事你门儿清。",
      };
    }
    if (score >= 7) {
      return {
        seal: "行",
        title: "追风小行家",
        sub: "纸鸢的脾性，你已经摸清了大半。",
      };
    }
    if (score >= 5) {
      return {
        seal: "学",
        title: "纸鸢小学徒",
        sub: "再逛一圈图鉴与工坊，下一局准能飞更高。",
      };
    }
    return {
      seal: "初",
      title: "刚起风的放鸢人",
      sub: "别急，风才刚起；去馆里慢慢逛，答案都在里头。",
    };
  }

  function fireConfetti() {
    if (!CONFETTI || REDUCE.matches) return;
    const colors = ["#b72816", "#dfa53a", "#234038", "#e9d7ae", "#d9774b", "#7e9b8b"];
    CONFETTI.innerHTML = "";
    const count = 30;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement("span");
      bit.className = "quiz-confetti-bit";
      bit.style.left = Math.round(Math.random() * 100) + "vw";
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty("--x", (Math.random() * 160 - 80).toFixed(0) + "px");
      bit.style.setProperty("--r", Math.round(Math.random() * 720 - 360) + "deg");
      bit.style.setProperty("--t", (2.6 + Math.random() * 1.6).toFixed(2) + "s");
      bit.style.animationDelay = (Math.random() * 0.5).toFixed(2) + "s";
      bit.style.width = 5 + Math.round(Math.random() * 6) + "px";
      bit.style.height = 9 + Math.round(Math.random() * 9) + "px";
      CONFETTI.appendChild(bit);
    }
    window.setTimeout(() => {
      if (CONFETTI) CONFETTI.innerHTML = "";
    }, 5200);
  }

  function finish() {
    phase = "done";
    const score = correct * 10;
    const pct = Math.round((correct / queue.length) * 100);
    const rank = rankFor(correct);
    const prevBest = best;
    if (correct > best) {
      best = correct;
      writeBest(best);
    }
    syncBest();

    if (STEP) STEP.textContent = "本轮完成";
    if (BAR) BAR.style.width = "100%";
    setCombo(false, false);
    updateHud(queue.length);
    if (FLIGHT) FLIGHT.classList.remove("is-dip");

    const reviewHTML = wrong.length
      ? '<div class="quiz-review"><h3>把这几题再看一眼</h3><ul>' +
        wrong
          .map(
            (w) =>
              '<li><span class="quiz-review-tag">' +
              w.tag +
              "</span><b>" +
              w.q +
              "</b><p>正确答案：" +
              w.opts[w.a] +
              "。<span>" +
              w.why +
              "</span></p>" +
              (w.link
                ? '<a class="quiz-link" href="' +
                  w.link[1] +
                  '">' +
                  w.link[0] +
                  ' <span aria-hidden="true">→</span></a>'
                : "") +
              "</li>"
          )
          .join("") +
        "</ul></div>"
      : '<div class="quiz-perfect"><span aria-hidden="true">✦</span>十题全对，纸鸢已经飞到云上啦！</div>';

    const bestNote =
      correct > prevBest
        ? '<span class="quiz-new-best">新纪录！</span>'
        : correct === prevBest && correct > 0
          ? '<span class="quiz-new-best is-tie">追平最佳</span>'
          : "";

    body.innerHTML =
      '<div class="quiz-result" data-quiz-view="result">' +
      '<div class="quiz-result-head">' +
      '<div class="quiz-medal" aria-hidden="true"><span>' +
      rank.seal +
      "</span><b>" +
      score +
      "</b><small>分</small></div>" +
      '<div class="quiz-result-copy">' +
      '<span class="quiz-tag">答对 ' +
      correct +
      " / " +
      queue.length +
      " 题 " +
      bestNote +
      "</span>" +
      '<h2 tabindex="-1">' +
      rank.title +
      "</h2>" +
      "<p>" +
      rank.sub +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="quiz-result-stats">' +
      "<div><small>正确率</small><b>" +
      pct +
      "%</b></div>" +
      "<div><small>最高连对</small><b>" +
      maxStreak +
      "</b></div>" +
      "<div><small>最佳纪录</small><b>" +
      best +
      " / " +
      QUIZ_LEN +
      "</b></div>" +
      "</div>" +
      reviewHTML +
      '<div class="quiz-result-actions">' +
      '<button type="button" class="btn quiz-restart" data-restart>再抽十题' +
      arrowSvg() +
      "</button>" +
      '<a class="more" href="gallery.html">去图鉴逛逛</a>' +
      '<a class="more" href="fly.html">去放飞纸鸢</a>' +
      "</div>" +
      "</div>";

    if (correct >= 8) fireConfetti();

    const h = body.querySelector(".quiz-result h2");
    if (h) {
      try {
        h.focus({ preventScroll: true });
      } catch (err) {
        h.focus();
      }
    }
  }

  body.addEventListener("click", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const start = target.closest("[data-quiz-start], #quizStart");
    if (start) {
      startRound();
      return;
    }

    const opt = target.closest("[data-opt]");
    if (opt && body.contains(opt)) {
      onOption(Number(opt.getAttribute("data-opt")));
      return;
    }

    const next = target.closest("[data-next]");
    if (next && body.contains(next)) {
      onNext();
      return;
    }

    const restart = target.closest("[data-restart]");
    if (restart && body.contains(restart)) {
      startRound();
    }
  });

  function resetToStart() {
    phase = "idle";
    queue = [];
    idx = 0;
    correct = 0;
    streak = 0;
    maxStreak = 0;
    wrong = [];
    answered = false;
    if (body.innerHTML !== startHTML && !body.querySelector("[data-quiz-view]")) {
      body.innerHTML = startHTML;
    }
  }

  syncBest();
  setAltitude(0);
  updateHud(0);
  setCombo(false, false);
  if (body.innerHTML !== startHTML) {
    resetToStart();
  }
})();