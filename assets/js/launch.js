/* Launch gate: the visitor arms and launches a Luna-style two-stage rocket
   before the portfolio is revealed. Canvas film + DOM controls.

   Shown once per browser session, skipped for deep links (#section) and when
   the page is opened with ?nogate. Skippable at every moment (button or Esc).
   Reduced motion gets the gate but a plain fade instead of the film. */
(function () {
  "use strict";
  var html = document.documentElement;
  if (!html.classList.contains("gating")) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var soundOK = true;
  try { soundOK = localStorage.getItem("egg-music") !== "off"; } catch (e) {}

  /* ------------------------------------------------------------- styles -- */
  var css = [
    ".lg{position:fixed;inset:0;z-index:200;background:#06080c;color:#eef2f6;overflow:hidden;",
    "font-family:'Geist',system-ui,sans-serif;transition:opacity .8s cubic-bezier(.23,1,.32,1)}",
    ".lg.out{opacity:0;pointer-events:none}",
    ".lg canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".lg__ui{position:absolute;inset:0;pointer-events:none;transition:opacity .45s ease-out}",
    ".lg.armed .lg__ui{opacity:0}",
    ".lg__panel{position:absolute;left:clamp(16px,4vw,48px);top:clamp(20px,5vh,48px);font-family:'Geist Mono',ui-monospace,Consolas,monospace;",
    "font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:#9aa6b5}",
    ".lg__panel b{display:block;color:#7cc4ff;font-weight:500;margin-bottom:14px}",
    ".lg__row{display:flex;justify-content:space-between;gap:28px;padding:6px 0;border-bottom:1px solid rgba(156,190,225,.14);",
    "min-width:230px;opacity:0;transform:translateY(6px);transition:opacity .35s ease-out,transform .35s cubic-bezier(.23,1,.32,1)}",
    ".lg__row.on{opacity:1;transform:none}",
    ".lg__row i{font-style:normal;color:#6c7a8c}.lg__row.go i{color:#46e0a0}",
    ".lg__skip{position:absolute;right:clamp(16px,4vw,48px);top:clamp(20px,5vh,48px);pointer-events:auto;z-index:3;",
    "background:none;border:1px solid rgba(156,190,225,.3);color:#9aa6b5;border-radius:999px;padding:8px 14px;",
    "font:500 .72rem 'Geist Mono',ui-monospace,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;",
    "transition:color .16s ease-out,border-color .16s ease-out}",
    ".lg__skip:hover{color:#eef2f6;border-color:#7cc4ff}.lg__skip:focus-visible{outline:2px solid #7cc4ff;outline-offset:3px}",
    ".lg__go{position:absolute;left:50%;bottom:clamp(28px,8vh,72px);translate:-50% 0;width:min(92vw,680px);display:grid;justify-items:center;gap:12px;pointer-events:auto}",
    ".lg__btn{position:relative;width:112px;height:112px;border-radius:50%;border:0;padding:0;cursor:pointer;",
    "background:radial-gradient(circle at 50% 40%,#1a2433,#0b1018);color:#eef2f6;touch-action:none;user-select:none;-webkit-user-select:none;",
    "box-shadow:0 18px 40px -16px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .12s ease-out}",
    ".lg__btn:active{transform:scale(.97)}.lg__btn:focus-visible{outline:2px solid #7cc4ff;outline-offset:6px}",
    ".lg__btn svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}",
    ".lg__btn .trk{fill:none;stroke:rgba(156,190,225,.22);stroke-width:3}",
    ".lg__btn .prg{fill:none;stroke:#ff8a3d;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}",
    ".lg__btn span{position:relative;font:800 1rem 'Archivo',system-ui,sans-serif;font-stretch:125%;letter-spacing:.06em;text-transform:uppercase}",
    ".lg__hint{font-family:'Geist Mono',ui-monospace,Consolas,monospace;font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:#9aa6b5;text-align:center}",
    ".lg__title{font:700 clamp(1.15rem,2.6vw,1.75rem) 'Archivo',system-ui,sans-serif;font-stretch:118%;text-transform:uppercase;letter-spacing:.03em;color:#eef2f6;text-align:center;margin-bottom:6px;text-wrap:balance}.lg__title b{color:#7cc4ff;font-weight:800}",
    ".lg__count{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:2}",
    ".lg__count b{font:800 clamp(5rem,20vw,14rem) 'Archivo',system-ui,sans-serif;font-stretch:125%;letter-spacing:-.03em;line-height:1;",
    "color:#eef2f6;opacity:0;transform:scale(.92);transition:opacity .18s ease-out,transform .5s cubic-bezier(.23,1,.32,1)}",
    ".lg__count b.on{opacity:1;transform:none}",
    ".lg__count b.word{font-size:clamp(2.6rem,9vw,6.5rem);letter-spacing:.02em}",
    "@media (prefers-reduced-motion:reduce){.lg,.lg__row,.lg__count b{transition:none}}",
    /* Hold the hero's own entrance until the gate opens. */
    ".gating main *,.gating main{animation-play-state:paused!important}",
    ".gating body{overflow:hidden}"
  ].join("");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  /* -------------------------------------------------------------- DOM -- */
  var gate = document.createElement("div");
  gate.className = "lg";
  gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-modal", "true");
  gate.setAttribute("aria-label", "Launch into Arshbir Bhamra's portfolio");
  gate.innerHTML =
    '<canvas aria-hidden="true"></canvas>' +
    '<div class="lg__ui">' +
      '<div class="lg__panel" aria-live="polite"><b>Luna · launch control</b>' +
        '<div class="lg__row"><span>Avionics</span><i>GO</i></div>' +
        '<div class="lg__row"><span>Ground station</span><i>GO</i></div>' +
        '<div class="lg__row"><span>Recovery</span><i>GO</i></div>' +
        '<div class="lg__row"><span>Range</span><i>GO</i></div>' +
      '</div>' +
      '<div class="lg__go"><div class="lg__title">Launch into <b>Arshbir&rsquo;s</b> portfolio</div>' +
        '<button type="button" class="lg__btn" aria-label="Press and hold to launch into Arshbir Bhamra&rsquo;s portfolio">' +
          '<svg viewBox="0 0 112 112" aria-hidden="true"><circle class="trk" cx="56" cy="56" r="52"/>' +
          '<circle class="prg" cx="56" cy="56" r="52" pathLength="1"/></svg><span>Launch</span></button>' +
        '<div class="lg__hint">Press and hold<span class="lg__kbd"> · or hold space</span></div>' +
      '</div>' +
    '</div>' +
    '<div class="lg__count" aria-live="assertive"><b></b></div>' +
    '<button type="button" class="lg__skip">Skip intro</button>';
  document.body.appendChild(gate);

  var cv = gate.querySelector("canvas"), cx = cv.getContext("2d");
  var btn = gate.querySelector(".lg__btn"), prg = gate.querySelector(".prg");
  var countEl = gate.querySelector(".lg__count b");
  var rows = [].slice.call(gate.querySelectorAll(".lg__row"));
  if (matchMedia("(hover: none)").matches) gate.querySelector(".lg__kbd").remove();

  /* Make the page behind inert while the gate is up. */
  var behind = [].slice.call(document.querySelectorAll("body > :not(.lg)"));
  behind.forEach(function (el) { el.inert = true; });

  rows.forEach(function (r, i) {
    setTimeout(function () { r.classList.add("on"); }, 350 + i * 260);
    setTimeout(function () { r.classList.add("go"); }, 600 + i * 260);
  });
  setTimeout(function () { btn.focus({ preventScroll: true }); }, 120);

  /* ------------------------------------------------------------ canvas -- */
  var W, H, DPR, groundY, L, rw;
  function size() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var portrait = W < 600;
    groundY = H * (portrait ? 0.58 : 0.66);
    L = Math.min(H * (portrait ? 0.31 : 0.38), W * 1.2, 330);
    rw = L * 0.072;
  }
  size();
  addEventListener("resize", size);

  /* Soft particle sprites, drawn once: white (flame halo), cool grey smoke,
     warm ground glow. */
  function makeSprite(c0, c1) {
    var s = document.createElement("canvas"); s.width = s.height = 64;
    var g = s.getContext("2d"), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, c0); rg.addColorStop(0.5, c1); rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    return s;
  }
  var sprite = makeSprite("rgba(255,255,255,1)", "rgba(255,255,255,.5)");
  var smokeSprite = makeSprite("rgba(176,184,196,.9)", "rgba(120,128,140,.35)");
  var warmSprite = makeSprite("rgba(255,170,90,1)", "rgba(255,110,40,.35)");

  var stars = [];
  for (var i = 0; i < 220; i++) stars.push({ x: Math.random(), y: Math.random(), d: 0.04 + Math.random() * 0.35, r: Math.random() < 0.08 ? 1.4 : 0.5 + Math.random() * 0.7, a: 0.3 + Math.random() * 0.7 });

  var smoke = [], sparks = [];
  function puff(x, y, vx, vy, r, life, shade) {
    if (smoke.length > 900) smoke.shift();
    smoke.push({ x: x, y: y, vx: vx, vy: vy, r: r, gr: r * (0.8 + Math.random()), life: life, t: 0, s: shade });
  }

  /* World state (y is up, in px above the pad). */
  var S = {
    phase: "pad", t: 0, cam: 0, camLock: false,
    rocketY: 0, v: 0,                 // stack, then sustainer
    boost: null,                      // separated booster
    flame: 0, flame2: 0, shake: 0, glow: 0,
    susOff: 0                         // sustainer base sits where the interstage was
  };

  function sy(worldY) { return groundY - (worldY - S.cam); }

  function drawRocket(x, baseY, part, alpha, rot) {
    /* part: "stack" | "booster" | "sustainer". Lengths along L. */
    var bL = L * 0.46, iL = L * 0.04, sL = L * 0.36, nL = L * 0.14;
    cx.save();
    cx.globalAlpha = alpha == null ? 1 : alpha;
    cx.translate(x, baseY);
    if (rot) cx.rotate(rot);
    function tube(y0, len, w) {
      var g = cx.createLinearGradient(-w, 0, w, 0);
      g.addColorStop(0, "#5c0f14"); g.addColorStop(0.28, "#c8323a"); g.addColorStop(0.42, "#e2565c");
      g.addColorStop(0.62, "#a8242c"); g.addColorStop(1, "#3c090d");
      cx.fillStyle = g; cx.fillRect(-w, -(y0 + len), w * 2, len);
    }
    function band(y0, len, w) {
      var g = cx.createLinearGradient(-w, 0, w, 0);
      g.addColorStop(0, "#0b0d11"); g.addColorStop(0.4, "#3a414c"); g.addColorStop(1, "#07080b");
      cx.fillStyle = g; cx.fillRect(-w, -(y0 + len), w * 2, len);
    }
    function fins(y0, h, span, sweep) {
      cx.fillStyle = "#283039";
      cx.beginPath();
      cx.moveTo(-rw, -y0); cx.lineTo(-rw - span, -y0 + h * 0.08); cx.lineTo(-rw - span * 0.55, -y0 - h * 0.55); cx.lineTo(-rw, -y0 - h * sweep); cx.closePath(); cx.fill();
      cx.beginPath();
      cx.moveTo(rw, -y0); cx.lineTo(rw + span, -y0 + h * 0.08); cx.lineTo(rw + span * 0.55, -y0 - h * 0.55); cx.lineTo(rw, -y0 - h * sweep); cx.closePath(); cx.fill();
      cx.fillStyle = "rgba(255,255,255,.06)";
      cx.fillRect(-rw * 0.25, -y0 - h * 0.9, rw * 0.5, h * 0.9);
    }
    var y = 0;
    if (part !== "sustainer") {
      fins(0, bL * 0.32, rw * 2.4, 0.95);
      tube(0, bL, rw);
      band(bL * 0.62, L * 0.03, rw);
      y = bL;
      band(y, iL, rw * 0.98);
      y += iL;
    }
    if (part !== "booster") {
      var s0 = part === "sustainer" ? 0 : y;
      fins(s0, sL * 0.26, rw * 1.6, 0.9);
      tube(s0, sL, rw * 0.96);
      band(s0 + sL * 0.55, L * 0.022, rw * 0.96);
      /* Nose cone: white, ogive. */
      var ny = s0 + sL, g = cx.createLinearGradient(-rw, 0, rw, 0);
      g.addColorStop(0, "#8c939c"); g.addColorStop(0.35, "#f2f5f8"); g.addColorStop(0.6, "#dfe5ea"); g.addColorStop(1, "#6d747d");
      cx.fillStyle = g;
      cx.beginPath();
      cx.moveTo(-rw * 0.96, -ny);
      cx.bezierCurveTo(-rw * 0.96, -ny - nL * 0.55, -rw * 0.3, -ny - nL * 0.95, 0, -ny - nL);
      cx.bezierCurveTo(rw * 0.3, -ny - nL * 0.95, rw * 0.96, -ny - nL * 0.55, rw * 0.96, -ny);
      cx.closePath(); cx.fill();
    }
    cx.restore();
  }

  function drawFlame(x, y, k, scale) {
    if (k <= 0.01) return;
    var len = rw * (5 + 2.2 * Math.random()) * k * scale, wid = rw * 1.05 * (0.85 + 0.15 * k) * scale;
    cx.save();
    cx.globalCompositeOperation = "lighter";
    var g = cx.createLinearGradient(0, y, 0, y + len);
    g.addColorStop(0, "rgba(255,255,240,.95)"); g.addColorStop(0.18, "rgba(255,215,130,.9)");
    g.addColorStop(0.5, "rgba(255,120,40,.6)"); g.addColorStop(1, "rgba(255,60,20,0)");
    cx.fillStyle = g;
    cx.beginPath();
    cx.moveTo(x - wid, y);
    cx.quadraticCurveTo(x - wid * 0.7, y + len * 0.55, x, y + len);
    cx.quadraticCurveTo(x + wid * 0.7, y + len * 0.55, x + wid, y);
    cx.closePath(); cx.fill();
    cx.globalAlpha = 0.5 * k;
    cx.drawImage(sprite, x - wid * 3, y - wid * 2, wid * 6, wid * 6);
    cx.restore();
  }

  function render(dt) {
    var f = Math.min(1, S.cam / (H * 5));
    /* Sky darkens with altitude. */
    var top = mix([6, 8, 12], [2, 3, 6], f), bot = mix([26, 38, 56], [6, 8, 14], Math.min(1, f * 1.6));
    var sky = cx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, rgb(top)); sky.addColorStop(1, rgb(bot));
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.fillStyle = sky; cx.fillRect(0, 0, W, H);

    var sh = S.shake;
    if (sh > 0.05 && !reduce) cx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);

    /* Stars: parallax and streaks with speed. */
    var streak = Math.min(1, S.v / (H * 3));
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], yy = ((s.y * H + S.cam * s.d) % H + H) % H, xx = s.x * W;
      cx.globalAlpha = s.a * (0.35 + 0.65 * Math.min(1, f * 3 + 0.3));
      /* Only the nearest stars streak, and briefly: a hint of speed, not rain. */
      if (streak > 0.15 && s.d > 0.25) {
        cx.globalAlpha *= 0.55;
        cx.strokeStyle = "#dceaff"; cx.lineWidth = s.r * 0.8;
        cx.beginPath(); cx.moveTo(xx, yy); cx.lineTo(xx, yy - Math.min(22, streak * 26 * s.d * 3)); cx.stroke();
      } else {
        cx.fillStyle = "#ffffff"; cx.fillRect(xx, yy, s.r, s.r);
      }
    }
    cx.globalAlpha = 1;

    /* Horizon glow and ground (parallax slower than the pad). */
    var hz = groundY - H * 0.07 + S.cam * 0.35;
    if (hz < H + 200) {
      cx.save();
      cx.translate(W / 2, hz); cx.scale(1, 0.22);
      var hg = cx.createRadialGradient(0, 0, 0, 0, 0, W * 0.75);
      hg.addColorStop(0, "rgba(124,196,255,.28)"); hg.addColorStop(0.5, "rgba(124,196,255,.08)"); hg.addColorStop(1, "rgba(124,196,255,0)");
      cx.fillStyle = hg; cx.beginPath(); cx.arc(0, 0, W * 0.75, 0, Math.PI * 2); cx.fill();
      cx.restore();
      var lg = cx.createLinearGradient(0, 0, W, 0);
      lg.addColorStop(0, "rgba(124,196,255,0)"); lg.addColorStop(0.5, "rgba(214,236,255,.8)"); lg.addColorStop(1, "rgba(124,196,255,0)");
      cx.fillStyle = lg; cx.fillRect(0, hz, W, 1);
      var gg = cx.createLinearGradient(0, hz, 0, H);
      gg.addColorStop(0, "#0b1119"); gg.addColorStop(1, "#05070b");
      cx.fillStyle = gg; cx.fillRect(0, hz + 1, W, H - hz + 200);
    }

    /* Pad: rail, blast deflector, ignition light on the ground. */
    var pad = sy(0);
    if (pad < H + 400) {
      if (S.glow > 0.01) {
        cx.save(); cx.globalCompositeOperation = "lighter"; cx.globalAlpha = S.glow * 0.55;
        cx.drawImage(warmSprite, W / 2 - L * 1.4, pad - L * 0.45, L * 2.8, L * 0.9);
        cx.restore();
      }
      cx.fillStyle = "#11161e"; cx.fillRect(W / 2 - L * 0.55, pad, L * 1.1, 6);
      cx.fillStyle = "#1b222c"; cx.fillRect(W / 2 - rw * 2.4, pad - 4, rw * 4.8, 4);
      cx.strokeStyle = "#5f6b7a"; cx.lineWidth = 2;
      var rx = W / 2 + rw * 1.55;
      cx.beginPath(); cx.moveTo(rx, pad); cx.lineTo(rx, pad - L * 1.15); cx.stroke();
      cx.strokeStyle = "#323b47"; cx.lineWidth = 1;
      cx.beginPath(); cx.moveTo(rx + 10, pad); cx.lineTo(rx, pad - L * 0.5); cx.stroke();
    }

    /* Smoke (world space, so it stays behind as the camera climbs). */
    for (var j = smoke.length - 1; j >= 0; j--) {
      var p = smoke[j];
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.vy *= 0.985; p.r += p.gr * dt;
      var a = 1 - p.t / p.life;
      if (a <= 0) { smoke.splice(j, 1); continue; }
      var py = sy(p.y);
      if (py < -p.r * 2 || py > H + p.r * 2) continue;
      cx.globalAlpha = a * (p.s === 1 ? 0.16 : 0.26);
      cx.drawImage(smokeSprite, p.x - p.r, py - p.r, p.r * 2, p.r * 2);
    }
    cx.globalAlpha = 1;

    /* Booster after separation, tumbling away. */
    if (S.boost) {
      var b = S.boost;
      drawRocket(W / 2 + b.x, sy(b.y), "booster", b.a, b.rot);
    }

    /* The vehicle. */
    var ry = sy(S.rocketY + S.susOff), part = S.boost ? "sustainer" : "stack";
    var nozzle = ry + 2;
    if (S.boost) drawFlame(W / 2, nozzle, S.flame2, 0.8);
    else drawFlame(W / 2, nozzle, S.flame, 1);
    drawRocket(W / 2, ry, part, 1, 0);

    /* Sparks at staging. */
    cx.save(); cx.globalCompositeOperation = "lighter";
    for (var k = sparks.length - 1; k >= 0; k--) {
      var q = sparks[k]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 300 * dt;
      var qa = 1 - q.t / q.life; if (qa <= 0) { sparks.splice(k, 1); continue; }
      cx.globalAlpha = qa; cx.fillStyle = "#ffcf8a"; cx.fillRect(q.x, sy(q.y), 2, 2);
    }
    cx.restore();
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }

  /* ------------------------------------------------------------- timeline */
  var T = { ign: 1.85, lift: 2.25, stage: 4.75, light2: 5.0, release: 5.7, fade: 6.15, end: 6.95 };
  var last = performance.now(), raf, ventT = 0, ended = false;

  /* The film runs on wall-clock time, integrated in small steps, so it lasts
     the same on a slow phone as on a fast laptop. */
  var t0Launch = 0;
  function frame(now) {
    var real = Math.min(0.25, (now - last) / 1000); last = now;
    if (S.phase === "pad") {
      ventT += real;
      if (ventT > 0.9) { ventT = 0; puff(W / 2 + rw * 1.1, (L * 0.5), 18 + Math.random() * 10, 6, rw * 0.6, 1.6, 0); }
    } else if (S.phase === "flight") {
      var target = freezeT != null ? freezeT : (now - t0Launch) / 1000;
      while (S.t < target - 1e-4) sim(Math.min(0.02, target - S.t));
    }
    render(Math.min(0.05, real));
    raf = requestAnimationFrame(frame);
  }
  function sim(dt) {
    {
      S.t += dt;
      var t = S.t;
      if (t >= T.ign) {
        S.flame = Math.min(1, S.flame + dt * 3.2);
        S.glow = Math.max(0, Math.min(1, S.flame) * (1 - Math.min(1, S.rocketY / (H * 0.9))));
        if (S.rocketY < H * 0.5) {
          for (var n = 0; n < 3; n++) {
            var dir = Math.random() < 0.5 ? -1 : 1;
            puff(W / 2 + dir * Math.random() * rw * 2, 2, dir * (120 + Math.random() * 260), 10 + Math.random() * 40, rw * (0.8 + Math.random()), 2.6 + Math.random(), 1);
          }
        }
      }
      if (t >= T.lift) {
        var tt = t - T.lift, a1 = H * 0.42;
        if (!S.boost) { S.v = a1 * tt; S.rocketY = 0.5 * a1 * tt * tt; }
        if (!S.boost) for (var q2 = 0; q2 < 2; q2++)
          puff(W / 2 + (Math.random() - 0.5) * rw * 0.8, S.rocketY - rw * (1.5 + Math.random() * 3), (Math.random() - 0.5) * 24, -30, rw * (1 + Math.random() * 0.6), 3.4, 0.5);
      }
      if (t >= T.stage && !S.boost) {
        S.boost = { x: 0, y: S.rocketY, vy: S.v * 0.92, rot: 0, vr: (Math.random() < 0.5 ? -1 : 1) * 0.9, a: 1 };
        for (var m = 0; m < 40; m++) sparks.push({ x: W / 2 + (Math.random() - 0.5) * rw * 2, y: S.rocketY + L * 0.48, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.3) * 220, t: 0, life: 0.5 + Math.random() * 0.5 });
        S.shake = Math.max(S.shake, 6);
        S.susOff = L * 0.5;
        boom();
      }
      if (S.boost) {
        var b = S.boost;
        b.vy -= H * 1.1 * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.x += b.vr * 14 * dt;
        if (t > T.stage + 1) b.a = Math.max(0, b.a - dt * 1.2);
        var accel = t >= T.light2 ? H * 2.4 : -H * 0.1;
        S.v += accel * dt; S.rocketY += S.v * dt;
        if (t >= T.light2) {
          S.flame2 = Math.min(1, S.flame2 + dt * 5);
          for (var q3 = 0; q3 < 2; q3++)
            puff(W / 2 + (Math.random() - 0.5) * rw * 0.6, S.rocketY + S.susOff - rw * (1.5 + Math.random() * 3), (Math.random() - 0.5) * 18, -30, rw * (0.8 + Math.random() * 0.5), 3, 0.4);
        }
      }
      /* Camera: hold the vehicle around 60% down the screen, then let it go. */
      if (t < T.release) S.cam = Math.max(0, S.rocketY - (groundY - H * 0.62));
      var lift = t - T.lift;
      S.shake = t < T.ign ? 0 : Math.max(0, (t < T.lift + 1.2 ? 7 : 7 - (lift - 1.2) * 4) * (t < T.stage + 0.3 ? 1 : 0.4));
      audioTick(t);
      if (t >= T.fade && !ended && freezeT == null) open();
    }
  }
  raf = requestAnimationFrame(frame);

  /* Test hook: ?filmt=3.4 freezes the film at that second (for screenshots). */
  var freezeT = null, fm = /[?&]filmt=([\d.]+)/.exec(location.search);
  if (fm) {
    freezeT = parseFloat(fm[1]);
    gate.classList.add("armed");
    gate.querySelector(".lg__go").remove();
    launched = true;
    S.phase = "flight"; S.t = 0;
  }

  /* ------------------------------------------------------------- audio -- */
  var ac = null, rumble = null;
  function audioStart() {
    if (!soundOK || reduce) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ac = new AC();
      var len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), lp = 0;
      for (var i = 0; i < len; i++) { lp = lp * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = lp * 6; }
      var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      var f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 160;
      var g = ac.createGain(); g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
      rumble = { g: g, f: f };
    } catch (e) { ac = null; }
  }
  var rumbled = false, faded = false;
  function audioTick(t) {
    if (!rumble) return;
    var now = ac.currentTime;
    if (t >= T.ign && !rumbled) {
      rumbled = true;
      rumble.g.gain.setValueAtTime(0, now);
      rumble.g.gain.linearRampToValueAtTime(0.9, now + 0.5);
      rumble.f.frequency.linearRampToValueAtTime(420, now + 1.2);
    }
    if (t >= T.release && !faded) {
      faded = true;
      rumble.g.gain.cancelScheduledValues(now);
      rumble.g.gain.setValueAtTime(rumble.g.gain.value, now);
      rumble.g.gain.linearRampToValueAtTime(0, now + 1.4);
    }
  }
  function boom() {
    if (!ac) return;
    var now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.5);
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.7, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + 0.75);
  }

  /* -------------------------------------------------------- countdown -- */
  function say(txt, word) {
    countEl.classList.remove("on");
    countEl.classList.toggle("word", !!word);
    setTimeout(function () { countEl.textContent = txt; countEl.classList.add("on"); }, 40);
  }
  function countdown() {
    say("3");
    setTimeout(function () { say("2"); }, 600);
    setTimeout(function () { say("1"); }, 1200);
    setTimeout(function () { say("Ignition", true); }, 1800);
    setTimeout(function () { countEl.classList.remove("on"); }, 2600);
  }

  /* ------------------------------------------------------------ launch -- */
  var launched = false;
  function launch() {
    if (launched) return;
    launched = true;
    gate.classList.add("armed");
    gate.querySelector(".lg__go").remove();
    if (reduce) { say("Liftoff", true); setTimeout(open, 700); return; }
    audioStart();
    S.phase = "flight"; S.t = 0; t0Launch = performance.now();
    countdown();
  }

  function open() {
    if (ended) return;
    ended = true;
    try { sessionStorage.setItem("launched", "1"); } catch (e) {}
    behind.forEach(function (el) { el.inert = false; });
    html.classList.remove("gating");
    gate.classList.add("out");
    if (rumble) { var n = ac.currentTime; rumble.g.gain.cancelScheduledValues(n); rumble.g.gain.setValueAtTime(rumble.g.gain.value, n); rumble.g.gain.linearRampToValueAtTime(0, n + 0.8); }
    setTimeout(function () {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      gate.remove();
      if (ac) setTimeout(function () { try { ac.close(); } catch (e) {} }, 900);
      var first = document.querySelector(".pad__row a");
      if (first) first.focus({ preventScroll: true });
    }, 850);
  }

  /* Hold to launch: pointer or Space/Enter, ~0.9 s. */
  var hold = 0, holding = false, holdRaf, HOLD = 0.9;
  function holdLoop(prev) {
    var now = performance.now(), dt = (now - prev) / 1000;
    hold = holding ? Math.min(1, hold + dt / HOLD) : Math.max(0, hold - dt * 2.5);
    prg.style.strokeDashoffset = String(1 - hold);
    if (hold >= 1) { launch(); return; }
    if (holding || hold > 0) holdRaf = requestAnimationFrame(function () { holdLoop(now); });
  }
  function startHold() {
    if (launched || holding) return;
    holding = true;
    cancelAnimationFrame(holdRaf);
    var t0 = performance.now();
    holdRaf = requestAnimationFrame(function () { holdLoop(t0); });
  }
  function endHold() { holding = false; }
  btn.addEventListener("pointerdown", function (e) { e.preventDefault(); btn.setPointerCapture && btn.setPointerCapture(e.pointerId); startHold(); });
  btn.addEventListener("pointerup", endHold);
  btn.addEventListener("pointercancel", endHold);
  btn.addEventListener("lostpointercapture", endHold);
  btn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  addEventListener("keydown", function (e) {
    if (ended) return;
    if (e.key === "Escape") { e.preventDefault(); open(); return; }
    if (!launched && (e.key === " " || e.key === "Enter")) { e.preventDefault(); startHold(); }
  });
  addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") endHold(); });
  gate.querySelector(".lg__skip").addEventListener("click", function () {
    try { sessionStorage.setItem("launched", "1"); } catch (e) {}
    open();
  });
})();
