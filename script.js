/* =========================================================
   Kunal & Pranali — Wedding Invitation
   Pure vanilla JS · no dependencies
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var musicApi = null;
  var petalsApi = null;

  /* ---------------- Petals / bokeh / tap-burst canvas ---------------- */
  (function petals() {
    var canvas = document.getElementById("petals");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0;
    var flakes = [];
    var bursts = [];
    var burstCap = 120;
    var burstTotal = 0;
    var running = false;
    var rafId = null;
    var lastT = 0;

    var COLORS = ["#e8a020", "#f2b63f", "#d9822b", "#f6d27a", "#e0952b"];
    var BURST_COLORS = ["#e8a020", "#f2b63f", "#d9822b", "#f6d27a", "#ffe08a", "#c2185b", "#e0457b", "#d81b60"];

    document.body.dataset.burst = "0";

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      burstCap = w < 600 ? 70 : 130;
      build();
      while (bursts.length > burstCap) bursts.shift();
    }

    function build() {
      var count = w < 600 ? 14 : 26;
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

    function burst(x, y, count) {
      if (reduceMotion) return 0;
      var n = count || (w < 600 ? 18 : 22);
      for (var i = 0; i < n; i++) {
        bursts.push({
          x: x + (Math.random() - 0.5) * 36,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 5.4,
          vy: -(1.8 + Math.random() * 4.6),
          r: 2.6 + Math.random() * 3.8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.26,
          color: BURST_COLORS[(Math.random() * BURST_COLORS.length) | 0],
          life: 1,
          decay: 0.012 + Math.random() * 0.008
        });
      }
      while (bursts.length > burstCap) bursts.shift();
      burstTotal++;
      document.body.dataset.burst = String(burstTotal);
      if (!document.hidden) start();
      return n;
    }

    function paint(now) {
      var dt = lastT ? Math.min(2.5, (now - lastT) / 16.667) : 1;
      lastT = now || 0;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.swaySpeed * dt;
        f.x += (f.vx + Math.sin(f.sway) * 0.6) * dt;
        f.y += f.vy * dt;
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
      for (var j = bursts.length - 1; j >= 0; j--) {
        var b = bursts[j];
        b.vy += 0.085 * dt;
        b.vx *= Math.pow(0.985, dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vrot * dt;
        b.life -= b.decay * dt;
        if (b.life <= 0 || b.y > h + 40) { bursts.splice(j, 1); continue; }
        var a = b.life < 0.35 ? b.life / 0.35 : 1;
        ctx.globalAlpha = Math.max(0, a) * 0.95;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.r, b.r * 0.62, b.rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (!running) return;
      paint(now);
      rafId = requestAnimationFrame(loop);
    }
    function start() {
      if (reduceMotion) return;
      if (rafId === null) { running = true; lastT = 0; rafId = requestAnimationFrame(loop); }
    }
    function stop() {
      running = false;
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    }

    resize();
    if (!reduceMotion) start(); else { running = false; paint(0); }

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (!reduceMotion) start();
    });

    petalsApi = { burst: burst };
  })();

  /* ---------------- Gateway: pull the golden thread ---------------- */
  var gateway = document.getElementById("gateway");
  var threadPull = document.getElementById("threadPull");
  var site = document.getElementById("site");
  var hero = document.getElementById("hero");
  var entered = false;

  function enter() {
    if (entered) return;
    entered = true;
    gateway.classList.add("is-open");
    site.classList.add("is-visible");
    site.removeAttribute("aria-hidden");
    gateway.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.body.dataset.entered = "true";
    // auto-start the melody softly (inside the user gesture)
    if (musicApi && !musicApi.isPlaying()) {
      try { musicApi.play(); } catch (e) {}
    }
    // royal folded letter unfolds as you enter
    setTimeout(function () {
      if (hero) hero.classList.add("is-unfolded");
    }, 280);
    // soft celebratory petal shower as the letter opens
    setTimeout(function () {
      if (petalsApi) petalsApi.burst(window.innerWidth / 2, window.innerHeight * 0.36, window.innerWidth < 600 ? 20 : 26);
    }, 760);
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

  /* ---------------- Tap / click petal bursts ---------------- */
  (function burstFx() {
    if (reduceMotion || !petalsApi) return;
    function size() { return window.innerWidth < 600 ? 18 : 22; }
    if (hero) {
      hero.addEventListener("click", function (e) {
        if (e.target && e.target.closest && e.target.closest("a, button")) return;
        petalsApi.burst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight * 0.4, size());
      });
    }
    var cards = document.querySelectorAll(".card");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener("click", function (e) {
          var r = card.getBoundingClientRect();
          var x = e.clientX > 0 ? e.clientX : r.left + r.width / 2;
          var y = e.clientY > 0 ? e.clientY : r.top + r.height / 3;
          petalsApi.burst(x, y, size());
        });
      })(cards[i]);
    }
  })();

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

  /* ---------------- Swaying floral garlands (scroll + breeze) ---------------- */
  (function garlandSway() {
    if (reduceMotion) return;
    var garlands = document.querySelectorAll(".garland");
    if (!garlands.length) return;
    var ticking = false;
    function update() {
      ticking = false;
      var sy = window.scrollY || window.pageYOffset || 0;
      var deg = Math.sin(sy / 150) * 2.4;
      for (var i = 0; i < garlands.length; i++) garlands[i].style.setProperty("--garland-sway", deg.toFixed(2) + "deg");
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ---------------- Scroll-rotating sacred mandala ---------------- */
  (function mandala() {
    var svg = document.getElementById("mandala");
    if (!svg) return;
    var NS = "http://www.w3.org/2000/svg";
    function node(name, attrs) {
      var n = document.createElementNS(NS, name);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      return n;
    }
    var g = node("g", {});
    g.appendChild(node("circle", { cx: 100, cy: 100, r: 96, fill: "none", stroke: "#c9a227", "stroke-width": 1.2, "stroke-dasharray": "2 5" }));
    g.appendChild(node("circle", { cx: 100, cy: 100, r: 84, fill: "none", stroke: "#c9a227", "stroke-width": 1 }));
    var i, p;
    for (i = 0; i < 12; i++) {
      p = node("path", { d: "M100 100 C 88 74, 88 40, 100 16 C 112 40, 112 74, 100 100 Z", fill: "none", stroke: "#c9a227", "stroke-width": 1.2, transform: "rotate(" + (i * 30) + " 100 100)" });
      g.appendChild(p);
    }
    for (i = 0; i < 12; i++) {
      p = node("path", { d: "M100 100 C 93 84, 93 64, 100 48 C 107 64, 107 84, 100 100 Z", fill: "rgba(232,160,32,0.16)", stroke: "#c9a227", "stroke-width": 1, transform: "rotate(" + (i * 30 + 15) + " 100 100)" });
      g.appendChild(p);
    }
    for (i = 0; i < 24; i++) {
      var a = (i * 15) * Math.PI / 180;
      g.appendChild(node("circle", { cx: (100 + Math.cos(a) * 90).toFixed(2), cy: (100 + Math.sin(a) * 90).toFixed(2), r: i % 2 ? 1.5 : 2.3, fill: "#c9a227", opacity: 0.9 }));
    }
    g.appendChild(node("circle", { cx: 100, cy: 100, r: 30, fill: "none", stroke: "#c9a227", "stroke-width": 1.2 }));
    g.appendChild(node("circle", { cx: 100, cy: 100, r: 6, fill: "rgba(232,160,32,0.35)", stroke: "#c9a227", "stroke-width": 1 }));
    svg.appendChild(g);

    if (reduceMotion) return;
    var ticking = false;
    function update() {
      ticking = false;
      var sy = window.scrollY || window.pageYOffset || 0;
      svg.style.setProperty("--mandala-rot", (sy * 0.07).toFixed(2) + "deg");
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ---------------- Time-of-day sky phases ---------------- */
  (function skyPhases() {
    var sky = document.getElementById("sky");
    if (!sky) return;
    var sangeet = document.querySelector('.card[data-event="sangeet"]');
    var vidhi = document.querySelector('.card[data-event="vidhi"]');
    if (!sangeet || !vidhi) return;
    var sCenter = 0, vCenter = 0, ticking = false;

    function docCenter(el) {
      var r = el.getBoundingClientRect();
      return r.top + (window.scrollY || window.pageYOffset || 0) + r.height / 2;
    }
    function measure() {
      sCenter = docCenter(sangeet);
      vCenter = docCenter(vidhi);
    }
    function update() {
      ticking = false;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var ref = (window.scrollY || window.pageYOffset || 0) + vh * 0.5;
      var phase = ref < sCenter - vh * 0.12 ? "afternoon" : (ref < vCenter - vh * 0.12 ? "evening" : "morning");
      if (sky.dataset.phase !== phase) sky.dataset.phase = phase;
      if (document.body.dataset.sky !== phase) document.body.dataset.sky = phase;
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { measure(); onScroll(); });
    window.addEventListener("load", function () { measure(); onScroll(); });
    measure();
    update();
  })();

  /* ---------------- Alternating-glide cards + SVG parallax ---------------- */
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
            (function (c, delay) {
              c.style.transitionDelay = delay + "ms";
              c.classList.add("is-in");
              setTimeout(function () { c.style.transitionDelay = ""; }, 1400);
            })(card, (i % 2) * 90);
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
