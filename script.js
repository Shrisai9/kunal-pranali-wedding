/* =========================================================
   Kunal & Pranali — Wedding Invitation
   Pure vanilla JS · no dependencies
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var musicApi = null;

  /* ---------------- Petals / bokeh / diya glow canvas ---------------- */
  (function petals() {
    var canvas = document.getElementById("petals");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0;
    var flakes = [];
    var running = true;
    var rafId = null;

    var COLORS = ["#e8a020", "#f2b63f", "#d9822b", "#f6d27a", "#e0952b"];

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function build() {
      var count = w < 600 ? 16 : 30;
      flakes = [];
      for (var i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 2 + Math.random() * 4.5,
          vy: 0.25 + Math.random() * 0.7,
          vx: (Math.random() - 0.5) * 0.4,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.004 + Math.random() * 0.012,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          alpha: 0.35 + Math.random() * 0.4,
          bokeh: Math.random() < 0.24
        });
      }
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.swaySpeed;
        f.x += f.vx + Math.sin(f.sway) * 0.6;
        f.y += f.vy;
        if (f.y - f.r > h) { f.y = -f.r; f.x = Math.random() * w; }
        if (f.x < -20) f.x = w + 20;
        if (f.x > w + 20) f.x = -20;

        if (f.bokeh) {
          var flick = 0.82 + 0.18 * Math.sin(f.sway * 2.4);
          ctx.globalAlpha = f.alpha * flick;
          var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.6);
          g.addColorStop(0, "#fff3c4");
          g.addColorStop(0.35, f.color);
          g.addColorStop(1, "rgba(232,160,32,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 3.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = f.alpha;
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, f.r, f.r * 0.72, f.sway, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (rafId === null) { running = true; rafId = requestAnimationFrame(draw); }
    }
    function stop() {
      running = false;
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    }

    resize();
    if (!reduceMotion) start(); else draw();

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (!reduceMotion) start();
    });
  })();

  /* ---------------- Gateway: pull the golden thread ---------------- */
  var gateway = document.getElementById("gateway");
  var threadPull = document.getElementById("threadPull");
  var site = document.getElementById("site");
  var entered = false;

  function enter() {
    if (entered) return;
    entered = true;
    gateway.classList.add("is-open");
    site.classList.add("is-visible");
    site.removeAttribute("aria-hidden");
    gateway.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    // auto-start the melody softly (inside the user gesture)
    if (musicApi && !musicApi.isPlaying()) {
      try { musicApi.play(); } catch (e) {}
    }
    setTimeout(function () {
      if (gateway && gateway.parentNode) gateway.style.display = "none";
    }, 1450);
  }

  if (threadPull) {
    var pulling = false, startY = 0, pull = 0, moved = false, MAX_PULL = 90;

    function setPull(v) {
      pull = v;
      threadPull.style.setProperty("--pull", v);
    }
    function endPullVisual() {
      pulling = false;
      threadPull.classList.remove("is-pulling");
    }

    threadPull.addEventListener("pointerdown", function (e) {
      if (entered) return;
      pulling = true;
      moved = false;
      startY = e.clientY;
      threadPull.classList.add("is-pulling");
      try { threadPull.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    threadPull.addEventListener("pointermove", function (e) {
      if (!pulling || entered) return;
      var dy = e.clientY - startY;
      if (Math.abs(dy) > 4) moved = true;
      var v = Math.max(0, Math.min(MAX_PULL, dy));
      setPull(v);
      if (v >= 62) { endPullVisual(); enter(); }
      e.preventDefault();
    });
    function releasePull(e) {
      if (!pulling) return;
      endPullVisual();
      if (!moved || pull >= 34) { enter(); }
      else { setPull(0); }
    }
    threadPull.addEventListener("pointerup", releasePull);
    threadPull.addEventListener("pointercancel", function () {
      if (pulling) { endPullVisual(); setPull(0); }
    });
    threadPull.addEventListener("click", function () { if (!entered) enter(); });
    threadPull.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); }
    });
  }
  if (gateway) {
    gateway.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); }
    });
  }

  /* ---------------- Countdown ---------------- */
  (function countdown() {
    var target = new Date("2027-01-01T13:57:00+05:30").getTime();
    var dEl = document.getElementById("cd-days");
    var hEl = document.getElementById("cd-hours");
    var mEl = document.getElementById("cd-mins");
    var sEl = document.getElementById("cd-secs");
    var note = document.getElementById("cdNote");
    if (!dEl) return;

    function pad(n) { return (n < 10 ? "0" : "") + n; }

    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) {
        dEl.textContent = "00"; hEl.textContent = "00";
        mEl.textContent = "00"; sEl.textContent = "00";
        if (note) {
          note.textContent = "The auspicious Muhurat has arrived — thank you for celebrating with us.";
          note.classList.add("is-live");
        }
        clearInterval(interval);
        return;
      }
      var secs = Math.floor(diff / 1000);
      var days = Math.floor(secs / 86400);
      var hours = Math.floor((secs % 86400) / 3600);
      var mins = Math.floor((secs % 3600) / 60);
      var s = secs % 60;
      dEl.textContent = pad(days);
      hEl.textContent = pad(hours);
      mEl.textContent = pad(mins);
      sEl.textContent = pad(s);
    }

    tick();
    var interval = setInterval(tick, 1000);
  })();

  /* ---------------- Scratch to reveal ---------------- */
  (function scratch() {
    var card = document.getElementById("scratchCard");
    var canvas = document.getElementById("scratchCanvas");
    var revealBtn = document.getElementById("revealBtn");
    if (!card || !canvas) return;
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = 0, cssH = 0;
    var drawing = false;
    var last = null;
    var revealed = false;
    var checkScheduled = false;

    function paintCover() {
      var rect = card.getBoundingClientRect();
      cssW = rect.width;
      cssH = rect.height;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, cssW, cssH);

      var g = ctx.createLinearGradient(0, 0, cssW, cssH);
      g.addColorStop(0, "#7a1e2b");
      g.addColorStop(0.5, "#a8862c");
      g.addColorStop(1, "#5a0f1a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cssW, cssH);

      ctx.globalAlpha = 0.22;
      for (var i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 ? "#f6d27a" : "#e6c76a";
        var x = Math.random() * cssW;
        var y = Math.random() * cssH;
        var r = 0.6 + Math.random() * 1.8;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = "rgba(250,243,227,0.92)";
      ctx.font = "600 " + Math.round(Math.max(13, cssW * 0.038)) + "px 'Cinzel', Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.letterSpacing = "3px";
      ctx.fillText("✦  SCRATCH TO REVEAL  ✦", cssW / 2, cssH / 2);
      ctx.letterSpacing = "0px";
    }

    function reveal() {
      if (revealed) return;
      revealed = true;
      canvas.classList.add("is-gone");
      if (revealBtn) revealBtn.style.display = "none";
    }

    function eraseAt(x, y) {
      ctx.globalCompositeOperation = "destination-out";
      var r = Math.max(16, cssW * 0.045);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function eraseLine(x0, y0, x1, y1) {
      ctx.globalCompositeOperation = "destination-out";
      var r = Math.max(16, cssW * 0.045);
      ctx.lineWidth = r * 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    function scheduleCheck() {
      if (checkScheduled) return;
      checkScheduled = true;
      setTimeout(function () {
        checkScheduled = false;
        if (revealed) return;
        var data;
        try { data = ctx.getImageData(0, 0, canvas.width, canvas.height).data; }
        catch (e) { return; }
        var cleared = 0, total = 0;
        var step = 16 * 4;
        for (var i = 3; i < data.length; i += step) {
          total++;
          if (data[i] < 24) cleared++;
        }
        if (total && cleared / total > 0.52) reveal();
      }, 140);
    }

    function pos(e) {
      var rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    canvas.addEventListener("pointerdown", function (e) {
      if (revealed) return;
      drawing = true;
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      var p = pos(e);
      last = p;
      eraseAt(p.x, p.y);
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drawing || revealed) return;
      var p = pos(e);
      if (last) eraseLine(last.x, last.y, p.x, p.y);
      else eraseAt(p.x, p.y);
      last = p;
      scheduleCheck();
      e.preventDefault();
    });
    function endDraw() { drawing = false; last = null; scheduleCheck(); }
    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointercancel", endDraw);
    canvas.addEventListener("pointerleave", function () { if (drawing) endDraw(); });

    if (revealBtn) revealBtn.addEventListener("click", reveal);

    paintCover();
    var resizeTimer;
    window.addEventListener("resize", function () {
      if (revealed) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(paintCover, 200);
    });
  })();

  /* ---------------- Add to calendar (.ics) ---------------- */
  (function calendar() {
    var VENUE = "Laxmi Garden Lake View Lawns, Agalambe Phata, Bahuli Road, Khadakwasla, Kudje, Pune - 411023";
    var MAPS = "https://maps.app.goo.gl/W7RrJpgbSmVqwRqj8";
    var events = {
      haldi: {
        title: "Haldi — Kunal & Pranali",
        start: "2026-12-31T16:00:00+05:30",
        end: "2026-12-31T18:00:00+05:30",
        desc: "Turmeric, laughter and a golden glow before the big day."
      },
      sangeet: {
        title: "Sangeet — Kunal & Pranali",
        start: "2026-12-31T20:00:00+05:30",
        end: "2026-12-31T23:00:00+05:30",
        desc: "An evening of music, dance and celebration."
      },
      vidhi: {
        title: "Vidhi — Kunal & Pranali",
        start: "2027-01-01T08:00:00+05:30",
        end: "2027-01-01T10:00:00+05:30",
        desc: "Sacred rituals and blessings to begin the wedding day."
      },
      wedding: {
        title: "Wedding — Kunal & Pranali",
        start: "2027-01-01T13:57:00+05:30",
        end: "2027-01-01T15:00:00+05:30",
        desc: "Join us as we begin our forever, to the sacred sounds of the Mangalashtak. Wedding Lunch 12:00 Noon - 3:00 PM."
      }
    };

    function utc(d) {
      return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    }
    function esc(s) {
      return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    }

    function buildIcs(ev, key) {
      var start = new Date(ev.start);
      var end = new Date(ev.end);
      var stamp = utc(new Date());
      var uid = key + "-kunal-pranali-wedding@invite";
      return [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Gandhe Family//Kunal and Pranali Wedding//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:" + uid,
        "DTSTAMP:" + stamp,
        "DTSTART:" + utc(start),
        "DTEND:" + utc(end),
        "SUMMARY:" + esc(ev.title),
        "LOCATION:" + esc(VENUE),
        "DESCRIPTION:" + esc(ev.desc + " Map: " + MAPS),
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");
    }

    function download(key) {
      var ev = events[key];
      if (!ev) return;
      var blob = new Blob([buildIcs(ev, key)], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "kunal-pranali-" + key + ".ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    }

    var btns = document.querySelectorAll(".ics-btn");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var key = btn.getAttribute("data-ics");
          download(key);
          var original = btn.textContent;
          btn.textContent = "Added ✓";
          setTimeout(function () { btn.textContent = original; }, 1800);
        });
      })(btns[i]);
    }
  })();

  /* ---------------- Scroll-linked golden silk thread ---------------- */
  (function threadTimeline() {
    var rail = document.getElementById("threadRail");
    var svg = document.getElementById("threadSvg");
    var path = document.getElementById("threadPath");
    var nodesG = document.getElementById("threadNodes");
    var siteEl = document.getElementById("site");
    if (!rail || !svg || !path || !nodesG || !siteEl) return;

    var W = 64;
    var AMP = 9;
    var totalLen = 0;
    var nodeEls = [];
    var milestones = Array.prototype.slice.call(document.querySelectorAll("[data-thread]"));
    var NS = "http://www.w3.org/2000/svg";
    var resizeT = null;

    function waveX(y) { return W / 2 + Math.sin(y / 170) * AMP; }

    function topWithin(el, root) {
      var y = 0;
      var node = el;
      while (node && node !== root) {
        y += node.offsetTop;
        node = node.offsetParent;
      }
      if (node !== root) {
        var r = el.getBoundingClientRect();
        var rr = root.getBoundingClientRect();
        return r.top - rr.top;
      }
      return y;
    }

    function build() {
      W = window.innerWidth <= 640 ? 28 : 64;
      AMP = W < 40 ? 4 : 9;
      var siteH = Math.max(siteEl.scrollHeight, 1);
      svg.setAttribute("width", W);
      svg.setAttribute("height", siteH);
      svg.setAttribute("viewBox", "0 0 " + W + " " + siteH);

      var pts = [];
      var step = 26;
      var y = 0;
      while (y <= siteH) {
        pts.push((pts.length ? "L" : "M") + waveX(y).toFixed(1) + " " + y.toFixed(1));
        y += step;
      }
      pts.push("L" + waveX(siteH).toFixed(1) + " " + siteH.toFixed(1));
      path.setAttribute("d", pts.join(" "));
      try { totalLen = path.getTotalLength(); } catch (e) { totalLen = siteH; }
      path.style.strokeDasharray = totalLen + " " + totalLen;
      path.style.strokeDashoffset = reduceMotion ? 0 : totalLen;

      while (nodesG.firstChild) nodesG.removeChild(nodesG.firstChild);
      nodeEls = [];
      var lastY = -999;
      milestones.forEach(function (el) {
        var ny = topWithin(el, siteEl) + Math.min(el.offsetHeight * 0.5, 150);
        if (Math.abs(ny - lastY) < 42) ny = lastY + 42;
        ny = Math.max(0, Math.min(siteH, ny));
        lastY = ny;
        var nx = waveX(ny);
        var g = document.createElementNS(NS, "g");
        g.setAttribute("class", "thread-node");
        g.setAttribute("transform", "translate(" + nx.toFixed(1) + " " + ny.toFixed(1) + ")");
        var halo = document.createElementNS(NS, "circle");
        halo.setAttribute("class", "thread-node__halo");
        halo.setAttribute("r", "8.5");
        var core = document.createElementNS(NS, "circle");
        core.setAttribute("class", "thread-node__core");
        core.setAttribute("r", "3.4");
        g.appendChild(halo);
        g.appendChild(core);
        nodesG.appendChild(g);
        nodeEls.push({ y: ny, el: g });
      });
      rail.style.height = siteH + "px";
      update();
    }

    function update() {
      if (!totalLen) return;
      if (reduceMotion) {
        path.style.strokeDashoffset = 0;
        for (var k = 0; k < nodeEls.length; k++) nodeEls[k].el.classList.add("is-lit");
        return;
      }
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var scrollY = window.scrollY || window.pageYOffset || 0;
      var siteTop = siteEl.getBoundingClientRect().top + scrollY;
      var siteH = Math.max(siteEl.scrollHeight, 1);
      var maxScroll = Math.max(1, siteH - vh);
      var relScroll = Math.max(0, scrollY - siteTop);
      var p = Math.max(0, Math.min(1, relScroll / maxScroll));
      var drawn = Math.max(0.035, p) * totalLen;
      path.style.strokeDashoffset = (totalLen - drawn).toFixed(2);
      for (var i = 0; i < nodeEls.length; i++) {
        if (drawn >= nodeEls[i].y - 6) nodeEls[i].el.classList.add("is-lit");
        else nodeEls[i].el.classList.remove("is-lit");
      }
    }

    var ticking = false;
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () { ticking = false; update(); });
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(build, 200);
    });

    build();
    window.addEventListener("load", build);
  })();

  /* ---------------- Unfurling cards + SVG parallax ---------------- */
  (function motion() {
    var cards = document.querySelectorAll(".card");
    var arts = document.querySelectorAll(".card__art");
    if (!cards.length) return;
    if (reduceMotion) {
      for (var i = 0; i < cards.length; i++) cards[i].classList.add("is-in");
      return;
    }
    var ticking = false;

    function check() {
      ticking = false;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        if (!card.classList.contains("is-in")) {
          var rect = card.getBoundingClientRect();
          if (rect.top < vh * 0.9) {
            card.style.transitionDelay = (i % 2) * 90 + "ms";
            card.classList.add("is-in");
          }
        }
      }
      for (var j = 0; j < arts.length; j++) {
        var art = arts[j];
        var r = art.getBoundingClientRect();
        var center = r.top + r.height / 2;
        var off = Math.max(-9, Math.min(9, (center - vh / 2) * -0.035));
        art.style.transform = "translate3d(0," + off.toFixed(2) + "px,0)";
      }
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    check();
  })();

  /* ---------------- Ambient Indian wedding melody (Web Audio) ---------------- */
  (function music() {
    var toggle = document.getElementById("musicToggle");
    var label = document.getElementById("musicLabel");
    if (!toggle) return;
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { toggle.style.display = "none"; return; }

    var actx = null;
    var master = null;
    var playing = false;
    var padNodes = [];
    var melodySources = new Set();
    var schedTimer = null;
    var nextPhraseAt = 0;
    var failed = false;

    var BASE = 261.63; // C4
    var BEAT = 0.78;
    var PHRASE = [
      { n: 0, b: 1.6 }, { n: 2, b: 0.8 }, { n: 4, b: 0.8 }, { n: 7, b: 1.4 }, { n: 4, b: 0.8 }, { n: 2, b: 0.8 },
      { n: 0, b: 2.2 },
      { n: 7, b: 1.0 }, { n: 9, b: 1.0 }, { n: 11, b: 1.0 }, { n: 12, b: 1.6 }, { n: 11, b: 0.8 }, { n: 9, b: 0.8 }, { n: 7, b: 1.6 },
      { n: 4, b: 1.0 }, { n: 6, b: 1.0 }, { n: 7, b: 1.0 }, { n: 9, b: 1.0 }, { n: 12, b: 1.4 }, { n: 9, b: 0.8 }, { n: 7, b: 0.8 },
      { n: 4, b: 1.4 }, { n: 2, b: 0.8 }, { n: 0, b: 2.6 }
    ];

    function hz(semi, base) { return (base || BASE) * Math.pow(2, semi / 12); }

    function makeReverbIR(seconds, decay) {
      var rate = actx.sampleRate;
      var len = Math.floor(rate * seconds);
      var buf = actx.createBuffer(2, len, rate);
      for (var ch = 0; ch < 2; ch++) {
        var d = buf.getChannelData(ch);
        for (var i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      return buf;
    }

    function trackSource(osc) {
      melodySources.add(osc);
      osc.onended = function () { melodySources.delete(osc); };
    }

    function initAudio() {
      actx = new AudioCtx();
      master = actx.createGain();
      master.gain.value = 0;

      var lp = actx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2400;
      lp.Q.value = 0.6;

      var dry = actx.createGain();
      dry.gain.value = 0.82;

      var convolver = actx.createConvolver();
      convolver.buffer = makeReverbIR(2.4, 2.6);
      var wet = actx.createGain();
      wet.gain.value = 0.34;

      master.connect(lp);
      lp.connect(dry);
      dry.connect(actx.destination);
      lp.connect(convolver);
      convolver.connect(wet);
      wet.connect(actx.destination);

      // Warm tanpura pad: Sa, Pa, Sa (octave)
      var padFreqs = [130.81, 196.0, 261.63];
      padFreqs.forEach(function (f, i) {
        var osc = actx.createOscillator();
        var g = actx.createGain();
        var padLp = actx.createBiquadFilter();
        osc.type = i === 2 ? "sine" : "triangle";
        osc.frequency.value = f;
        osc.detune.value = (i - 1) * 5;
        g.gain.value = 0.055 / (i * 0.6 + 1);
        padLp.type = "lowpass";
        padLp.frequency.value = 700;
        var lfo = actx.createOscillator();
        var lfoGain = actx.createGain();
        lfo.frequency.value = 0.055 + i * 0.021;
        lfoGain.gain.value = 0.02 / (i * 0.5 + 1);
        lfo.connect(lfoGain);
        lfoGain.connect(g.gain);
        lfo.start();
        osc.connect(padLp);
        padLp.connect(g);
        g.connect(master);
        osc.start();
        padNodes.push({ osc: osc, lfo: lfo });
      });
    }

    function playFlute(freq, t, dur, peak) {
      var osc = actx.createOscillator();
      var osc2 = actx.createOscillator();
      var g = actx.createGain();
      var g2 = actx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc2.type = "sine";
      osc2.frequency.value = freq * 2;
      g2.gain.value = 0.14;

      var vib = actx.createOscillator();
      var vibGain = actx.createGain();
      vib.frequency.value = 4.8;
      vibGain.gain.value = freq * 0.006;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);
      vibGain.connect(osc2.frequency);

      osc.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(master);

      var attack = Math.min(0.32, dur * 0.35);
      var release = 0.55;
      var end = t + dur + release;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.setValueAtTime(peak, t + Math.max(attack, dur - 0.05));
      g.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.start(t); osc.stop(end + 0.05);
      osc2.start(t); osc2.stop(end + 0.05);
      vib.start(t); vib.stop(end + 0.1);
      trackSource(osc);
      trackSource(osc2);
      trackSource(vib);
    }

    function playPluck(freq, t, peak) {
      var osc = actx.createOscillator();
      var g = actx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.connect(g);
      g.connect(master);
      var dur = 1.6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.start(t);
      osc.stop(t + dur + 0.05);
      trackSource(osc);
    }

    function schedulePhrase(startTime) {
      // gentle harp/santoor arpeggio at phrase start
      [0, 4, 7, 12].forEach(function (n, i) {
        playPluck(hz(n) / 2, startTime + i * 0.16, 0.03);
      });
      var t = startTime;
      for (var i = 0; i < PHRASE.length; i++) {
        var note = PHRASE[i];
        var dur = note.b * BEAT;
        var freq = hz(note.n);
        var peak = 0.105 * (note.n > 12 ? 0.86 : 1);
        playFlute(freq, t, dur * 0.92, peak);
        if (note.b >= 1.0) playPluck(freq / 2, t, 0.045);
        t += dur;
      }
      return t + 2.4;
    }

    function scheduler() {
      if (!actx || !playing) return;
      while (nextPhraseAt < actx.currentTime + 1.2) {
        nextPhraseAt = schedulePhrase(nextPhraseAt);
      }
      schedTimer = setTimeout(scheduler, 250);
    }
    function startScheduler() {
      if (schedTimer) return;
      scheduler();
    }
    function stopScheduler() {
      if (schedTimer) { clearTimeout(schedTimer); schedTimer = null; }
    }

    function stopMelodySources() {
      melodySources.forEach(function (osc) {
        try { osc.onended = null; osc.stop(); } catch (e) {}
        try { osc.disconnect(); } catch (e) {}
      });
      melodySources.clear();
    }

    function play() {
      if (failed) return;
      try {
        if (!actx) initAudio();
        if (actx.state === "suspended") {
          var p = actx.resume();
          if (p && p.catch) p.catch(function () {});
        }
      } catch (e) {
        failed = true;
        toggle.style.display = "none";
        return;
      }
      playing = true;
      var now = actx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
      master.gain.linearRampToValueAtTime(0.62, now + 2.0);
      nextPhraseAt = now + 0.25;
      startScheduler();
      toggle.setAttribute("aria-pressed", "true");
      if (label) label.textContent = "Mute";
      document.body.dataset.music = "on";
    }

    function stop() {
      playing = false;
      if (actx && master) {
        var now = actx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.5);
      }
      stopScheduler();
      stopMelodySources();
      toggle.setAttribute("aria-pressed", "false");
      if (label) label.textContent = "Unmute";
      document.body.dataset.music = "off";
    }

    toggle.addEventListener("click", function () {
      if (playing) stop(); else play();
    });

    document.body.dataset.music = "off";
    musicApi = {
      play: play,
      stop: stop,
      isPlaying: function () { return playing; }
    };
  })();

})();
