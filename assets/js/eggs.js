/* Easter eggs: a launch countdown, a mission console, a note for DevTools,
   and mission-clock milestones. Everything is opt-in or quiet, so a visitor
   who never goes looking never notices any of it. */
(function () {
  "use strict";

  var EMAIL = "arshbirbhamra@gmail.com";
  var LINKEDIN = "https://www.linkedin.com/in/arshbir-bhamra-6717b2273/";
  var HOMETERN = "https://www.hometern.com/";
  var isHome = !!document.getElementById("luna");
  var home = isHome ? "" : "../index.html";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------- styles -- */
  var css = [
    ".egg-ov{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(4,5,9,.78);",
    "-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:'Geist Mono',ui-monospace,Consolas,monospace;color:#eef2f6;",
    "opacity:0;transition:opacity .25s ease-out}",
    ".egg-ov.on{opacity:1}",
    ".egg-ov__in{text-align:center}",
    ".egg-ov__k{font-size:.78rem;letter-spacing:.2em;text-transform:uppercase;color:#7cc4ff;margin-bottom:14px}",
    ".egg-ov__n{font-family:'Archivo',system-ui,sans-serif;font-weight:800;font-stretch:125%;font-size:clamp(5rem,22vw,16rem);",
    "line-height:.9;letter-spacing:-.03em;font-variant-numeric:tabular-nums}",
    ".egg-ov__s{margin-top:18px;font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:#9aa6b5}",
    "@keyframes egg-shake{0%,100%{translate:0 0}20%{translate:-3px 2px}40%{translate:3px -2px}60%{translate:-2px -1px}80%{translate:2px 1px}}",
    ".egg-shake main{animation:egg-shake .12s linear 6}",
    ".egg-con{position:fixed;z-index:95;left:16px;bottom:16px;width:min(560px,calc(100vw - 32px));max-height:min(60vh,440px);",
    "display:flex;flex-direction:column;background:rgba(8,11,16,.96);border:1px solid rgba(124,196,255,.3);border-radius:12px;",
    "box-shadow:0 30px 70px -20px rgba(0,0,0,.95);font:13px/1.55 'Geist Mono',ui-monospace,Consolas,monospace;color:#cfe0f1;",
    "transform:translateY(12px);opacity:0;transition:opacity .2s ease-out,transform .25s cubic-bezier(.23,1,.32,1)}",
    ".egg-con.on{transform:none;opacity:1}",
    ".egg-con__bar{display:flex;justify-content:space-between;align-items:center;padding:9px 14px;border-bottom:1px solid rgba(124,196,255,.16);",
    "font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#7cc4ff}",
    ".egg-con__bar button{background:none;border:0;color:#9aa6b5;font:inherit;cursor:pointer;padding:2px 4px}",
    ".egg-con__bar button:hover{color:#eef2f6}",
    ".egg-con__log{overflow:auto;padding:12px 14px 4px;white-space:pre-wrap;word-break:break-word}",
    ".egg-con__log .u{color:#eef2f6}.egg-con__log .a{color:#7cc4ff}.egg-con__log .d{color:#6c7a8c}.egg-con__log .ok{color:#46e0a0}",
    ".egg-con__log a{color:#7cc4ff}",
    ".egg-con__row{display:flex;gap:8px;align-items:center;padding:8px 14px 12px}",
    ".egg-con__row span{color:#46e0a0}",
    ".egg-con__row input{flex:1;background:none;border:0;outline:0;color:#eef2f6;font:inherit;caret-color:#7cc4ff}",
    ".egg-toast{position:fixed;z-index:85;right:16px;bottom:16px;max-width:320px;padding:11px 14px;border-radius:10px;",
    "background:rgba(8,11,16,.94);border:1px solid rgba(124,196,255,.28);box-shadow:0 20px 50px -18px rgba(0,0,0,.9);",
    "font:12px/1.5 'Geist Mono',ui-monospace,Consolas,monospace;color:#cfe0f1;letter-spacing:.04em;",
    "transform:translateY(10px);opacity:0;transition:opacity .25s ease-out,transform .3s cubic-bezier(.23,1,.32,1)}",
    ".egg-toast.on{transform:none;opacity:1}",
    ".egg-toast b{color:#7cc4ff;font-weight:500}.egg-toast a{color:#eef2f6}",
    "@media (prefers-reduced-motion:reduce){.egg-ov,.egg-con,.egg-toast{transition:none}.egg-shake main{animation:none}}"
  ].join("");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  function typing(e) {
    var t = e.target;
    return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  }

  /* ---------------------------------------------- 1 · launch countdown -- */
  var launching = false, launchCancel = null;
  function launch() {
    if (launching) return;
    launching = true;
    var ov = document.createElement("div");
    ov.className = "egg-ov";
    ov.setAttribute("role", "status");
    ov.innerHTML = '<div class="egg-ov__in"><div class="egg-ov__k">Luna · launch sequence</div>' +
      '<div class="egg-ov__n">T-10</div><div class="egg-ov__s">Esc to scrub the launch</div></div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add("on"); });
    var n = ov.querySelector(".egg-ov__n"), k = ov.querySelector(".egg-ov__k"), t = 10, timer, raf;

    function end() {
      clearInterval(timer); cancelAnimationFrame(raf);
      ov.classList.remove("on");
      setTimeout(function () { ov.remove(); }, 260);
      document.documentElement.classList.remove("egg-shake");
      launching = false; launchCancel = null;
    }
    launchCancel = function () { k.textContent = "Launch scrubbed"; n.textContent = "HOLD"; setTimeout(end, 700); };

    timer = setInterval(function () {
      t -= 1;
      if (t > 0) { n.textContent = "T-" + t; return; }
      clearInterval(timer);
      n.textContent = "LIFTOFF";
      k.textContent = "Clear of the tower";
      if (!reduce) document.documentElement.classList.add("egg-shake");
      setTimeout(function () {
        ov.classList.remove("on");
        setTimeout(function () { ov.remove(); }, 260);
        climb();
      }, 900);
    }, 320);

    function climb() {
      var start = scrollY, endY = document.documentElement.scrollHeight - innerHeight, dur = 5200, t0 = performance.now();
      if (reduce) { scrollTo(0, endY); return done(); }
      document.documentElement.style.scrollBehavior = "auto";
      (function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        scrollTo(0, start + (endY - start) * e);
        if (p < 1 && launching) raf = requestAnimationFrame(step); else done();
      })(t0);
      function done() {
        document.documentElement.style.scrollBehavior = "";
        document.documentElement.classList.remove("egg-shake");
        launching = false; launchCancel = null;
        toast("<b>Apogee.</b> You made it to the Kármán line. <a href=\"mailto:" + EMAIL + "\">Email me</a>");
      }
    }
  }
  /* Any wheel or touch during the climb hands control back to the visitor. */
  ["wheel", "touchstart"].forEach(function (ev) {
    addEventListener(ev, function () { if (launching && !launchCancel) launching = false; }, { passive: true });
  });

  var buf = "", konami = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a".split(" "), ki = 0;
  addEventListener("keydown", function (e) {
    if (document.documentElement.classList.contains("gating")) return;
    if (e.key === "Escape" && launchCancel) { launchCancel(); return; }
    if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    ki = key === konami[ki] ? ki + 1 : (key === konami[0] ? 1 : 0);
    if (ki === konami.length) { ki = 0; launch(); return; }
    if (e.key.length === 1) {
      buf = (buf + key).slice(-6);
      if (buf === "launch") { buf = ""; launch(); }
    }
    if (e.key === "`" || e.key === "~") { e.preventDefault(); toggleConsole(); }
  });

  /* ------------------------------------------------- 2 · mission console -- */
  var con, log, input, hist = [], hi = 0, t0 = Date.now();
  function met() {
    var s = Math.floor((Date.now() - t0) / 1000), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return p(Math.floor(s / 3600)) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(s % 60);
  }
  function out(html, cls) {
    var d = document.createElement("div");
    if (cls) d.className = cls;
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }
  function go(id) {
    if (isHome) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
    else location.href = home + "#" + id;
  }
  var cmds = {
    help: function () {
      out("<span class='a'>available commands</span>\n" +
        "  whoami       who's flying this thing\n" +
        "  status       current missions\n" +
        "  projects     list of builds\n" +
        "  gs | luna | hometern   jump to a project\n" +
        "  contact      how to reach me\n" +
        "  linkedin     open LinkedIn\n" +
        "  launch       you know what this does\n" +
        "  met          mission elapsed time\n" +
        "  clear        clear the log\n" +
        "  exit         close the console");
    },
    whoami: function () {
      out("Arshbir Bhamra · Aerospace Engineering, UIUC, class of 2029.\n" +
        "Ground Station Lead at Illinois Space Society. Founder of HomeTern.\n" +
        "Builds, integrates and tests flight hardware. Citizen of the US and Canada.");
    },
    status: function () {
      out("<span class='ok'>●</span> GROUND STATION 2.0   in progress · leading the redesign\n" +
        "<span class='ok'>●</span> HOMETERN            in development · early testing\n" +
        "<span class='d'>○</span> LUNA                flown · ~13,000–14,000 ft (team result)\n" +
        "<span class='a'>▸</span> NEXT                looking for Summer 2027 internships");
    },
    projects: function () {
      out("01  Ground Station 2.0       → gs\n02  Two-stage sounding rocket → luna\n03  HomeTern                 → hometern");
    },
    gs: function () { out("slewing to ground station…", "d"); go("ground-station"); },
    luna: function () { out("slewing to Luna…", "d"); go("luna"); },
    hometern: function () { out("opening hometern.com in a new tab…", "d"); window.open(HOMETERN, "_blank", "noopener"); },
    contact: function () { out("email: <a href='mailto:" + EMAIL + "'>" + EMAIL + "</a>\nlinkedin: <a href='" + LINKEDIN + "' target='_blank' rel='noopener'>arshbir-bhamra</a>"); },
    email: function () { cmds.contact(); },
    linkedin: function () { out("opening LinkedIn…", "d"); window.open(LINKEDIN, "_blank", "noopener"); },
    launch: function () { out("arming… go for launch.", "ok"); toggleConsole(false); setTimeout(launch, 250); },
    met: function () { out("MET " + met()); },
    date: function () { out(new Date().toUTCString()); },
    clear: function () { log.innerHTML = ""; },
    exit: function () { toggleConsole(false); },
    abort: function () { out("ABORT acknowledged. Safing the vehicle… just kidding. Type exit to close.", "a"); },
    sudo: function () { out("permission denied: this is a flight computer.", "a"); },
    ls: function () { cmds.projects(); },
    hello: function () { out("hey 👋  type <span class='a'>help</span> to see what I can do."); },
    hi: function () { cmds.hello(); }
  };
  function run(line) {
    var c = line.trim().toLowerCase().split(/\s+/)[0];
    out("<span class='a'>&gt;</span> <span class='u'>" + line.replace(/[<&>]/g, function (m) { return { "<": "&lt;", "&": "&amp;", ">": "&gt;" }[m]; }) + "</span>");
    if (!c) return;
    if (cmds[c]) cmds[c]();
    else out("unknown command: " + c.replace(/[<&>]/g, "") + " · type help", "d");
  }
  function build() {
    con = document.createElement("div");
    con.className = "egg-con";
    con.setAttribute("role", "dialog");
    con.setAttribute("aria-label", "Mission console");
    con.innerHTML = '<div class="egg-con__bar"><span>Mission console · MET <span data-egg-met>00:00:00</span></span>' +
      '<button type="button" aria-label="Close console">esc ×</button></div>' +
      '<div class="egg-con__log" aria-live="polite"></div>' +
      '<label class="egg-con__row"><span>&gt;</span><input type="text" spellcheck="false" autocomplete="off" aria-label="Console command"></label>';
    document.body.appendChild(con);
    log = con.querySelector(".egg-con__log");
    input = con.querySelector("input");
    con.querySelector("button").addEventListener("click", function () { toggleConsole(false); });
    out("<span class='a'>ILLINI GROUND · console link established</span>\ntype <span class='u'>help</span> for commands.", "d");
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var v = input.value; if (v.trim()) { hist.push(v); hi = hist.length; } input.value = ""; run(v); }
      else if (e.key === "ArrowUp") { if (hi > 0) { hi--; input.value = hist[hi]; } e.preventDefault(); }
      else if (e.key === "ArrowDown") { if (hi < hist.length) { hi++; input.value = hist[hi] || ""; } e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "`" || e.key === "~") { e.preventDefault(); e.stopPropagation(); toggleConsole(false); }
    });
    setInterval(function () { var m = con.querySelector("[data-egg-met]"); if (m) m.textContent = met(); }, 1000);
  }
  var lastFocus = null;
  function toggleConsole(force) {
    if (!con) build();
    var open = typeof force === "boolean" ? force : !con.classList.contains("on");
    if (open) {
      lastFocus = document.activeElement;
      con.style.display = "flex";
      requestAnimationFrame(function () { con.classList.add("on"); input.focus(); });
    } else {
      con.classList.remove("on");
      setTimeout(function () { if (!con.classList.contains("on")) con.style.display = "none"; }, 260);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }
  window.openMissionConsole = function () { toggleConsole(true); };
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-open-console]");
    if (t) { e.preventDefault(); toggleConsole(true); }
  });

  /* ------------------------------------------- 3 · a note for DevTools -- */
  try {
    console.log(
      "%c\n      /\\\n     /  \\\n    | AB |\n    |    |\n   /| || |\\\n  /_|_||_|_\\\n     /\\/\\\n",
      "color:#7cc4ff;font-family:monospace;font-size:12px");
    console.log("%cIf you're reading this, we should talk.", "color:#eef2f6;font-size:14px;font-weight:bold");
    console.log("%c" + EMAIL + "  ·  press ` on the page for the mission console  ·  or type launch", "color:#9aa6b5;font-size:12px");
  } catch (e) {}

  /* ------------------------------------------- 5 · space ambience -------
     Generated live with the Web Audio API: a sub drone, slow evolving pad
     chords and sparse chimes through an echo. Off until the visitor asks. */
  var audio = null, musicOn = false;
  function startMusic() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!audio) {
      var ctx = new AC(), master = ctx.createGain();
      master.gain.value = 0;
      var comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);

      /* Reverb from a generated noise tail, plus a feedback echo. */
      var rev = ctx.createConvolver(), len = ctx.sampleRate * 4.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var ch = 0; ch < 2; ch++) {
        var d = ir.getChannelData(ch);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      rev.buffer = ir;
      var revGain = ctx.createGain(); revGain.gain.value = 0.55;
      rev.connect(revGain); revGain.connect(master);
      var dly = ctx.createDelay(2), fb = ctx.createGain(), dlyOut = ctx.createGain();
      dly.delayTime.value = 0.62; fb.gain.value = 0.42; dlyOut.gain.value = 0.35;
      dly.connect(fb); fb.connect(dly); dly.connect(dlyOut); dlyOut.connect(master); dly.connect(rev);

      var bus = ctx.createGain(); bus.gain.value = 1;
      bus.connect(master); bus.connect(rev);

      function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

      /* Sub drone on D with a slow breathing filter. */
      var sub = ctx.createOscillator(), subG = ctx.createGain(), subF = ctx.createBiquadFilter();
      sub.type = "sine"; sub.frequency.value = hz(38); subG.gain.value = 0.16;
      var sub2 = ctx.createOscillator(); sub2.type = "triangle"; sub2.frequency.value = hz(50) * 1.003;
      var sub2G = ctx.createGain(); sub2G.gain.value = 0.05;
      subF.type = "lowpass"; subF.frequency.value = 420;
      var lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      lfo.frequency.value = 0.05; lfoG.gain.value = 180; lfo.connect(lfoG); lfoG.connect(subF.frequency);
      sub.connect(subG); sub2.connect(sub2G); subG.connect(subF); sub2G.connect(subF); subF.connect(bus);
      sub.start(); sub2.start(); lfo.start();

      /* Pad chords: Dm9 · Bbmaj9 · Fmaj7 · Csus. Each voice swells in and out. */
      var chords = [[50, 57, 64, 65, 69], [46, 53, 60, 62, 69], [41, 48, 55, 57, 64], [48, 55, 62, 64, 67]];
      var ci = 0;
      function pad() {
        if (!musicOn) return;
        var now = ctx.currentTime, dur = 10;
        chords[ci % chords.length].forEach(function (m, k) {
          [0, 7].forEach(function (cents) {
            var o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
            o.type = k === 0 ? "sine" : "triangle";
            o.frequency.value = hz(m); o.detune.value = cents + (Math.random() * 6 - 3);
            f.type = "lowpass"; f.frequency.value = 900 + k * 220; f.Q.value = 0.4;
            g.gain.setValueAtTime(0, now);
            g.gain.linearRampToValueAtTime(0.035, now + 3.5);
            g.gain.setValueAtTime(0.035, now + dur - 3);
            g.gain.linearRampToValueAtTime(0, now + dur + 2.5);
            o.connect(f); f.connect(g); g.connect(bus);
            o.start(now); o.stop(now + dur + 3);
          });
        });
        ci++;
        audio.padT = setTimeout(pad, 8000);
      }

      /* Sparse chimes from D minor pentatonic, high up, into the echo. */
      var penta = [74, 77, 79, 81, 84, 86, 89];
      function chime() {
        if (!musicOn) return;
        var now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        o.type = "sine"; o.frequency.value = hz(penta[Math.floor(Math.random() * penta.length)]);
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.05, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);
        o.connect(g);
        if (pan) { pan.pan.value = Math.random() * 1.4 - 0.7; g.connect(pan); pan.connect(dly); pan.connect(bus); }
        else { g.connect(dly); g.connect(bus); }
        o.start(now); o.stop(now + 2.8);
        audio.chimeT = setTimeout(chime, 1800 + Math.random() * 4200);
      }
      audio = { ctx: ctx, master: master, pad: pad, chime: chime };
    }
    musicOn = true;
    audio.ctx.resume();
    var t = audio.ctx.currentTime;
    audio.master.gain.cancelScheduledValues(t);
    audio.master.gain.setValueAtTime(audio.master.gain.value, t);
    audio.master.gain.linearRampToValueAtTime(0.5, t + 3);
    clearTimeout(audio.padT); clearTimeout(audio.chimeT);
    audio.pad(); audio.chimeT = setTimeout(audio.chime, 2500);
    return true;
  }
  function stopMusic() {
    musicOn = false;
    if (!audio) return;
    clearTimeout(audio.padT); clearTimeout(audio.chimeT);
    var t = audio.ctx.currentTime;
    audio.master.gain.cancelScheduledValues(t);
    audio.master.gain.setValueAtTime(audio.master.gain.value, t);
    audio.master.gain.linearRampToValueAtTime(0, t + 1.2);
    setTimeout(function () { if (!musicOn) audio.ctx.suspend(); }, 1300);
  }

  var mb = document.createElement("button");
  mb.type = "button";
  mb.className = "egg-music";
  mb.setAttribute("aria-pressed", "false");
  mb.setAttribute("aria-label", "Play space ambience");
  mb.title = "Space ambience";
  mb.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>' +
    '<path class="w1" d="M15.5 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path class="w2" d="M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path class="x" d="M16 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
    '<span class="egg-music__eq" aria-hidden="true"><i></i><i></i><i></i></span>';
  document.body.appendChild(mb);
  /* On by default. Browsers block sound until the visitor interacts, so the
     ambience is armed and starts on the first click, tap or key press. A
     visitor who mutes it stays muted on later visits. */
  var want = true;
  try { want = localStorage.getItem("egg-music") !== "off"; } catch (e) {}
  function showState(on) {
    mb.classList.toggle("on", on);
    mb.setAttribute("aria-pressed", on ? "true" : "false");
    mb.setAttribute("aria-label", on ? "Mute space ambience" : "Play space ambience");
  }
  function setMusic(on) {
    want = on;
    try { localStorage.setItem("egg-music", on ? "on" : "off"); } catch (e) {}
    if (on && !startMusic()) { showState(false); return; }
    if (!on) stopMusic();
    showState(on);
  }
  mb.addEventListener("click", function () { setMusic(!want); });
  function arm(e) {
    if (e.target && e.target.closest && e.target.closest(".egg-music")) return;
    ["pointerdown", "keydown", "touchend"].forEach(function (t) { removeEventListener(t, arm, true); });
    var h = document.documentElement;
    /* During the launch gate, hold the music until the page opens; the
       visitor's press already counts as the interaction browsers require. */
    if (h.classList.contains("gating")) {
      var mo = new MutationObserver(function () {
        if (!h.classList.contains("gating")) { mo.disconnect(); setTimeout(function () { if (want && !musicOn) { startMusic(); showState(true); } }, 400); }
      });
      mo.observe(h, { attributes: true, attributeFilter: ["class"] });
      return;
    }
    if (want && !musicOn) { startMusic(); showState(true); }
  }
  if (want) {
    showState(true);
    ["pointerdown", "keydown", "touchend"].forEach(function (t) { addEventListener(t, arm, true); });
  }
  cmds.music = function () { setMusic(!want); out(want ? "ambience on. headphones recommended." : "ambience off.", want ? "ok" : "d"); };
  cmds.help = (function (h) { return function () { h(); out("  music        toggle space ambience"); }; })(cmds.help);

  var mcss = document.createElement("style");
  mcss.textContent =
    ".egg-music{position:fixed;z-index:60;left:16px;bottom:16px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;" +
    "background:rgba(8,11,16,.85);border:1px solid rgba(124,196,255,.28);color:#9aa6b5;cursor:pointer;" +
    "-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:color .16s ease-out,border-color .16s ease-out,transform .12s ease-out}" +
    ".egg-music:hover{color:#eef2f6;border-color:#7cc4ff}.egg-music:active{transform:scale(.96)}" +
    ".egg-music:focus-visible{outline:2px solid #7cc4ff;outline-offset:3px}" +
    ".egg-music svg{width:20px;height:20px}.egg-music .w1,.egg-music .w2{display:none}" +
    ".egg-music.on{color:#7cc4ff;border-color:#7cc4ff}.egg-music.on .x{display:none}.egg-music.on .w1,.egg-music.on .w2{display:inline}" +
    ".egg-music__eq{position:absolute;bottom:-14px;display:flex;gap:2px;opacity:0;transition:opacity .2s}" +
    ".egg-music.on .egg-music__eq{opacity:1}" +
    ".egg-music__eq i{width:3px;height:6px;background:#7cc4ff;border-radius:1px;transform-origin:bottom;animation:egg-eq 1.2s ease-in-out infinite}" +
    ".egg-music__eq i:nth-child(2){animation-delay:.3s}.egg-music__eq i:nth-child(3){animation-delay:.6s}" +
    "@keyframes egg-eq{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1.3)}}" +
    "@media (prefers-reduced-motion:reduce){.egg-music__eq i{animation:none}}" +
    ".egg-con{z-index:96}";
  document.head.appendChild(mcss);

  /* --------------------------------------- 4 · mission clock milestones -- */
  var toastEl, toastTimer;
  function toast(html, ms) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "egg-toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = html;
    clearTimeout(toastTimer);
    requestAnimationFrame(function () { toastEl.classList.add("on"); });
    toastTimer = setTimeout(function () { toastEl.classList.remove("on"); }, ms || 5500);
  }
  setTimeout(function () { toast("<b>T+01:00</b> · all systems nominal."); }, 60000);
  setTimeout(function () {
    toast("<b>T+05:00</b> · still here? Let's talk: <a href=\"mailto:" + EMAIL + "\">email me</a>.", 9000);
  }, 300000);
})();
