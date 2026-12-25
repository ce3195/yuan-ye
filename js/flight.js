/* 放飞与明信片：不发送或存储用户输入。 */
(function () {
  "use strict";
  const sky = $("#sky"),
    ctx = sky.getContext("2d"),
    form = $(".play form"),
    panel = $(".flight-bar"),
    picks = $$(".choose button");
  const names = picks.map((b) => b.dataset.kite),
    requested = new URLSearchParams(location.search).get("k");
  let key = names.includes(requested) ? requested : names[0];
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const kites = Object.fromEntries(picks.map((b) => [b.dataset.kite, $("img", b)]));
  const point = { x: 0.71, y: 0.52 },
    target = { x: 0.71, y: 0.52 };
  let active = false,
    held = false,
    w,
    h,
    phrase = "",
    raf = 0,
    baseTime = performance.now();
  function choose(k) {
    key = k;
    picks.forEach((b) => pressed(b, b.dataset.kite === k));
    draw(performance.now());
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = sky.clientWidth;
    h = sky.clientHeight;
    sky.width = Math.round(w * ratio);
    sky.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!active) {
      point.x = target.x = w <= 760 ? 0.5 : 0.716;
      point.y = target.y = w <= 760 ? 0.285 : 0.52;
    }
    draw(performance.now());
  }
  function paint(c, img, x, y, size, tilt, W, H) {
    if (!img.naturalWidth) return;
    const scale = Math.min(size / img.naturalWidth, (size * 0.79) / img.naturalHeight);
    c.lineWidth = Math.max(1, W / 1300);
    c.strokeStyle = "rgba(48,53,44,.67)";
    c.beginPath();
    c.moveTo(x, y);
    if (active || c !== ctx) {
      const edge = x > W * 0.61 ? 1.08 : -0.08;
      c.bezierCurveTo(x, y + 0.19 * H, edge * W, H * 0.51, edge * W, H * 0.715);
    } else {
      c.bezierCurveTo(x - 0.04 * W, y + 0.38 * H, 0.47 * W, 0.62 * H, W * 0.32, H * 1.04);
    }
    c.stroke();
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(scale, scale);
    c.shadowColor = "#52291834";
    c.shadowBlur = 24;
    c.shadowOffsetY = 12;
    c.drawImage(img, -img.naturalWidth * 0.5, -img.naturalHeight * 0.5);
    c.restore();
  }
  function draw(now) {
    if (!w) return;
    const t = still ? 0 : (now - baseTime) / 1000,
      ease = held ? 0.45 : 0.085;
    point.x += (target.x - point.x) * ease;
    point.y += (target.y - point.y) * ease;
    ctx.clearRect(0, 0, w, h);
    const narrow = w <= 760;
    const size = active
      ? Math.min(w * 0.52, h * 0.425)
      : narrow
        ? Math.min(w * 0.63, h * 0.29)
        : Math.min(w * 0.48, h * 0.73);
    paint(
      ctx,
      kites[key],
      point.x * w,
      point.y * h + Math.sin(t * 1.35) * h * 0.012,
      size,
      -0.2 + Math.cos(t * 1.47) * 0.054 + (target.x - point.x) * 0.25,
      w,
      h,
    );
    if (active) {
      ctx.textAlign = "center";
      ctx.font = `bold ${Math.min(25, w / (Math.max(phrase.length, 12) + 3))}px SimSun,serif`;
      ctx.fillStyle = "#192d29";
      ctx.fillText(phrase, w / 2, h * 0.735, w * 0.88);
    }
  }
  function frame(now) {
    draw(now);
    raf = requestAnimationFrame(frame);
  }
  function run() {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  picks.forEach((b) => (b.onclick = () => choose(b.dataset.kite)));
  function move(x, y) {
    const ex = Math.min(0.26, (h * 0.215) / w);
    target.x = Math.max(ex, Math.min(1 - ex, x));
    target.y = Math.max(0.293, Math.min(0.53, y));
    if (still || held) Object.assign(point, target);
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    active = true;
    form.hidden = true;
    panel.hidden = false;
    $(".field").classList.add("flying");
    document.body.classList.add("kite-flying");
    resize();
    phrase = $("#wish").value.trim() || "愿所想，皆乘风而至";
    move(0.52, 0.395);
    sky.focus({ preventScroll: true });
    if (w <= 760) window.scrollTo(0, 0);
  };
  $(".reset").onclick = () => {
    active = false;
    held = false;
    panel.hidden = true;
    form.hidden = false;
    $(".field").classList.remove("flying");
    document.body.classList.remove("kite-flying");
    resize();
  };
  function drag(e) {
    const box = sky.getBoundingClientRect();
    move((e.clientX - box.left) / w, (e.clientY - box.top) / h);
  }
  sky.onpointerdown = (e) => {
    if (!active) return;
    held = true;
    sky.setPointerCapture(e.pointerId);
    drag(e);
  };
  sky.onpointermove = (e) => {
    if (held) drag(e);
  };
  sky.onlostpointercapture =
    sky.onpointercancel =
    sky.onpointerup =
      () => {
        held = false;
      };
  sky.onkeydown = (e) => {
    const vec = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (active && vec) {
      e.preventDefault();
      move(target.x + vec[0] * 0.035, target.y + vec[1] * 0.035);
    }
  };
  let assets;
  function loadPrint() {
    if (!assets)
      assets = new Promise((ok, no) => {
        const script = document.createElement("script");
        script.src = "images/postcard.js";
        script.onload = () => ok(window.postcardImages);
        script.onerror = no;
        document.head.append(script);
      });
    return assets;
  }
  $(".save").onclick = async function () {
    this.disabled = true;
    const selected = key,
      text = phrase,
      locationX = target.x,
      locationY = target.y;
    try {
      const data = await loadPrint();
      const [back, kite, mark, type] = await Promise.all(
        ["spring", selected, "yuan", "wordmark"].map(async (n) => {
          const img = new Image();
          img.src = data[n];
          await img.decode();
          return img;
        }),
      );
      const card = document.createElement("canvas"),
        c = card.getContext("2d");
      card.width = 1500;
      card.height = 1000;
      c.drawImage(back, 0, 0, 1500, 1000);
      c.strokeStyle = "#fffbebba";
      c.lineWidth = 3;
      c.strokeRect(27, 27, 1446, 946);
      c.drawImage(mark, 75, 72, 72, 68);
      c.drawImage(type, 154, 74, 120, 63);
      paint(
        c,
        kite,
        Math.max(443, Math.min(1057, locationX * 1500)),
        346 + (locationY - 0.29) * 295,
        728,
        -0.21,
        1500,
        1000,
      );
      c.fillStyle = "#172926";
      c.textAlign = "center";
      c.font = "bold 56px SimSun,serif";
      c.fillText(text, 750, 785, 1280);
      c.fillStyle = "#942e1e";
      c.font = "bold 26px SimSun,serif";
      c.fillText("潍 坊 风 筝    /    " + picks[names.indexOf(selected)].title, 750, 859);
      const link = document.createElement("a");
      link.download = "鸢野-" + picks[names.indexOf(selected)].title + ".jpg";
      link.href = card.toDataURL("image/jpeg", 0.95);
      document.body.append(link);
      link.click();
      link.remove();
      message("已生成明信片，请在浏览器下载中查看。");
    } catch {
      assets = null;
      message("导出未完成，请用浏览器打开完整站点后再试。");
    } finally {
      this.disabled = false;
    }
  };
  document.addEventListener("visibilitychange", run);
  window.addEventListener("resize", resize);
  resize();
  choose(key);
  run();
})();
