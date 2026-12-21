/* =========================================================
   Kunal & Pranali — Wedding Invitation
   Pure vanilla JS · no dependencies
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Petals / bokeh canvas ---------------- */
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
          bokeh: Math.random() < 0.22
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

        ctx.globalAlpha = f.alpha;
        if (f.bokeh) {
          var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.2);
          g.addColorStop(0, f.color);
          g.addColorStop(1, "rgba(232,160,32,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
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

  /* ---------------- Gateway ---------------- */
  var gateway = document.getElementById("gateway");
  var enterBtn = document.getElementById("enterBtn");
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
    setTimeout(function () {
      if (gateway && gateway.parentNode) gateway.style.display = "none";
    }, 1000);
  }
  if (enterBtn) enterBtn.addEventListener("click", enter);
  if (gateway) gateway.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); }
  });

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

      // gold foil speckle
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

      // label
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
        var step = 16 * 4; // sample every 16th pixel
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

  /* ---------------- Card reveal on scroll ---------------- */
  (function revealCards() {
    var cards = document.querySelectorAll(".card");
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
        if (card.classList.contains("is-in")) continue;
        var rect = card.getBoundingClientRect();
        if (rect.top < vh * 0.9) {
          card.style.transitionDelay = (i % 2) * 90 + "ms";
          card.classList.add("is-in");
        }
      }
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(check); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    check();
  })();

  /* ---------------- Ambient music (Web Audio) ---------------- */
  (function music() {
    var toggle = document.getElementById("musicToggle");
    if (!toggle) return;
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { toggle.style.display = "none"; return; }

    var actx = null;
    var master = null;
    var playing = false;
    var chimeTimer = null;

    function initAudio() {
      actx = new AudioCtx();
      master = actx.createGain();
      master.gain.value = 0;
      master.connect(actx.destination);

      // Soft tanpura-like drone: Sa, Pa, Sa(octave)
      var freqs = [130.81, 196.0, 261.63]; // C3, G3, C4
      freqs.forEach(function (f, i) {
        var osc = actx.createOscillator();
        var gain = actx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        osc.detune.value = (i - 1) * 4;
        gain.gain.value = 0.16 / (i + 1);

        // slow amplitude LFO for breathing texture
        var lfo = actx.createOscillator();
        var lfoGain = actx.createGain();
        lfo.frequency.value = 0.06 + i * 0.017;
        lfoGain.gain.value = 0.05 / (i + 1);
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        lfo.start();

        osc.connect(gain);
        gain.connect(master);
        osc.start();
      });
    }

    function chime() {
      if (!playing || !actx) return;
      var notes = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5 D5 E5 G5 A5
      var f = notes[(Math.random() * notes.length) | 0];
      var now = actx.currentTime;
      var osc = actx.createOscillator();
      var g = actx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.09, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 2.5);
      chimeTimer = setTimeout(chime, 2600 + Math.random() * 3200);
    }

    function play() {
      if (!actx) initAudio();
      if (actx.state === "suspended") actx.resume();
      playing = true;
      master.gain.cancelScheduledValues(actx.currentTime);
      master.gain.setValueAtTime(master.gain.value, actx.currentTime);
      master.gain.linearRampToValueAtTime(0.5, actx.currentTime + 1.6);
      toggle.setAttribute("aria-pressed", "true");
      chimeTimer = setTimeout(chime, 800);
    }

    function stop() {
      playing = false;
      if (chimeTimer) { clearTimeout(chimeTimer); chimeTimer = null; }
      if (actx && master) {
        master.gain.cancelScheduledValues(actx.currentTime);
        master.gain.setValueAtTime(master.gain.value, actx.currentTime);
        master.gain.linearRampToValueAtTime(0.0001, actx.currentTime + 0.6);
      }
      toggle.setAttribute("aria-pressed", "false");
    }

    toggle.addEventListener("click", function () {
      if (playing) stop(); else play();
    });
  })();

})();
