// Landing intro: "this page is in superposition — close your eyes and tap anywhere to observe".
// Particles flicker between two places at once; a tap "measures" them, they collapse into |0⟩ or |1⟩
// (truly 50/50), then the screen opens like eyelids onto the site. Shown once per browser session;
// force it with index.html?intro=1 or replay with QLIntro.start().
(function () {
  const KEY = "ql_intro_seen";
  const COLORS = ["#a78bfa", "#7c5cff", "#22d3ee", "#f472b6", "#eef1ff"];
  const rand = () => (window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 : Math.random());
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function seen() { try { return !!sessionStorage.getItem(KEY); } catch (e) { return true; } }
  function markSeen() { try { sessionStorage.setItem(KEY, "1"); } catch (e) {} }

  function start() {
    if (document.querySelector(".intro")) return;
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.createElement("div");
    root.className = "intro";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Welcome: tap anywhere to observe");
    root.tabIndex = -1;
    root.innerHTML = `
      <div class="intro-lid top"></div><div class="intro-lid bottom"></div>
      <canvas class="intro-cv" aria-hidden="true"></canvas>
      <div class="intro-text">
        <p class="intro-kicker">⚛ QubitVerse</p>
        <h1>Right now, this page is in <em>superposition</em>.</h1>
        <p class="intro-sub">Every particle you see is in two places at once, until someone looks.</p>
        <p class="intro-cta"><b>Close your eyes…</b> then tap anywhere to observe.</p>
        <span class="intro-tap" aria-hidden="true">👆</span>
      </div>
      <div class="intro-result" hidden>
        <p class="intro-kicker">Measurement complete</p>
        <h2>You observed <span class="intro-ket"></span></h2>
        <p class="intro-sub">Before you looked it was <b>both 0 and 1</b>. Looking made it pick one, completely at random. That's quantum measurement, and it's what this whole lab is about.</p>
        <p class="intro-tally"></p>
        <button class="btn btn-primary btn-lg intro-open">Open your eyes →</button>
      </div>
      <button class="intro-skip">Skip intro</button>`;
    document.body.appendChild(root);
    document.body.classList.add("intro-lock");
    root.focus({ preventScroll: true });

    const cv = root.querySelector(".intro-cv");
    const ctx = cv.getContext && cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, parts = [], phase = "super", t0 = 0, tap = null, raf = 0, outcome = 0, autoOpen = 0;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth || 800; H = window.innerHeight || 600;
      cv.width = W * dpr; cv.height = H * dpr;
      if (ctx && ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function makeParticles() {
      const n = Math.round(Math.min(1100, Math.max(350, (W * H) / 900)));
      parts = Array.from({ length: n }, () => {
        const ax = rand() * W, ay = rand() * H, ang = rand() * Math.PI * 2, d = 18 + rand() * 70;
        return { ax, ay, bx: ax + Math.cos(ang) * d, by: ay + Math.sin(ang) * d, ph: rand() * 6.28, w: 1.2 + rand() * 2.2,
          r: 0.8 + rand() * 1.6, c: COLORS[(rand() * COLORS.length) | 0], x: ax, y: ay };
      });
    }
    // Points that spell the measured ket, sampled from text drawn on a hidden canvas
    function textTargets(label) {
      const oc = document.createElement("canvas"), ow = Math.round(W), oh = Math.round(H);
      oc.width = ow; oc.height = oh;
      const o = oc.getContext && oc.getContext("2d");
      let pts = [];
      try {
        const fs = Math.min(ow * 0.3, oh * 0.32, 280);
        o.fillStyle = "#fff"; o.textAlign = "center"; o.textBaseline = "middle";
        o.font = `800 ${fs}px "JetBrains Mono", Inter, system-ui, sans-serif`;
        o.fillText(label, ow / 2, oh * 0.36);
        const data = o.getImageData(0, 0, ow, oh).data, step = ow < 600 ? 4 : 5;
        for (let y = 0; y < oh; y += step) for (let x = 0; x < ow; x += step) if (data[(y * ow + x) * 4 + 3] > 140) pts.push([x, y]);
      } catch (e) { pts = []; }
      if (pts.length < 40) { // fallback: a ring
        for (let i = 0; i < 260; i++) { const a = (i / 260) * Math.PI * 2; pts.push([W / 2 + Math.cos(a) * 90, H * 0.36 + Math.sin(a) * 90]); }
      }
      return pts;
    }

    function frame(now) {
      if (!t0) t0 = now;
      const t = reduce ? 0 : (now - t0) / 1000;
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      if (!tap) { // not observed yet (also covers "skip" before tapping)
        for (const p of parts) {
          // Each particle is drawn at BOTH of its places, its brightness sloshing between them
          const a = 0.5 + 0.5 * Math.sin(t * p.w + p.ph);
          const jx = Math.sin(t * 1.7 + p.ph) * 1.5, jy = Math.cos(t * 1.3 + p.ph) * 1.5;
          ctx.fillStyle = p.c;
          ctx.globalAlpha = 0.12 + 0.6 * a; ctx.beginPath(); ctx.arc(p.ax + jx, p.ay + jy, p.r, 0, 6.283); ctx.fill();
          ctx.globalAlpha = 0.12 + 0.6 * (1 - a); ctx.beginPath(); ctx.arc(p.bx - jx, p.by - jy, p.r, 0, 6.283); ctx.fill();
          if (a > 0.35 && a < 0.65 && p.r > 1.8) { // faint thread showing "both at once"
            ctx.globalAlpha = 0.05; ctx.strokeStyle = p.c; ctx.beginPath(); ctx.moveTo(p.ax, p.ay); ctx.lineTo(p.bx, p.by); ctx.stroke();
          }
        }
      } else {
        const since = reduce ? 1e9 : now - tap.time;
        // Expanding measurement ripple from where you tapped
        const R = since * 1.4;
        if (R < Math.hypot(W, H)) {
          ctx.globalAlpha = Math.max(0, 0.5 - R / Math.hypot(W, H) / 2);
          ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(tap.x, tap.y, R, 0, 6.283); ctx.stroke();
        }
        for (const p of parts) {
          const local = Math.min(1, Math.max(0, (since - p.delay) / 1000));
          const e = ease(local);
          p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e;
          ctx.globalAlpha = p.extra ? 0.7 * (1 - e) : 0.35 + 0.65 * e;
          ctx.fillStyle = p.extra ? p.c : e > 0.98 ? "#eef1ff" : p.c;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.extra ? p.r : p.r * (1 - e) + 1.5 * e, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    function observe(x, y) {
      if (phase !== "super") return;
      phase = "collapse";
      outcome = rand() < 0.5 ? 0 : 1;
      const label = `|${outcome}⟩`;
      tap = { x: x ?? W / 2, y: y ?? H / 2, time: performance.now() };
      const targets = textTargets(label).sort(() => rand() - 0.5);
      parts.forEach((p, i) => {
        // Measurement: each particle randomly ends up in ONE of its two places
        const pickA = rand() < 0.5;
        p.sx = pickA ? p.ax : p.bx; p.sy = pickA ? p.ay : p.by;
        p.delay = Math.hypot(p.sx - tap.x, p.sy - tap.y) / 1.4; // starts when the ripple reaches it
        const tg = targets[i];
        if (tg) { p.tx = tg[0]; p.ty = tg[1]; p.extra = false; }
        else { const a = Math.atan2(p.sy - tap.y, p.sx - tap.x); p.tx = p.sx + Math.cos(a) * 160; p.ty = p.sy + Math.sin(a) * 160; p.extra = true; }
      });
      root.classList.add("collapsed");
      root.querySelector(".intro-text").setAttribute("aria-hidden", "true");
      const res = root.querySelector(".intro-result");
      res.querySelector(".intro-ket").textContent = label;
      // Keep a running tally across replays: it drifts towards 50/50, just like real measurements
      let tally = "";
      try {
        const f = (window.QL && QL.progress.get().flags) || {}, n = (f.observed || 0) + 1, ones = (f.obsOnes || 0) + outcome;
        if (n > 1) tally = `You've observed ${n} times: |0⟩ × ${n - ones}, |1⟩ × ${ones}. Keep looking and it creeps toward 50 / 50.`;
      } catch (e) {}
      res.querySelector(".intro-tally").textContent = tally;
      setTimeout(() => {
        phase = "result";
        res.hidden = false;
        res.querySelector(".intro-open").focus({ preventScroll: true });
        autoOpen = setTimeout(open, 7000);
      }, reduce ? 50 : 1300);
    }

    // Saved when the eyes open, so the badge toast lands on the revealed site rather than under the overlay
    let recorded = false;
    function record() {
      if (recorded || !tap) return;
      recorded = true;
      try {
        if (window.QL && QL.game) {
          QL.game.flag("observed", QL.game.inc());
          if (outcome) QL.game.flag("obsOnes", QL.game.inc());
        }
      } catch (e) {}
    }
    function open() {
      if (phase === "open") return;
      phase = "open";
      record();
      clearTimeout(autoOpen);
      markSeen();
      root.classList.add("opening");
      setTimeout(close, reduce ? 200 : 1100);
    }
    function close() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("keydown", onKey);
      root.remove();
      document.body.classList.remove("intro-lock");
    }
    function skip() { markSeen(); record(); phase = "open"; root.classList.add("opening"); setTimeout(close, reduce ? 100 : 700); }

    function onResize() { size(); if (phase === "super") makeParticles(); }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); skip(); }
      else if (e.key === "Enter" || e.key === " ") {
        if (document.activeElement && document.activeElement.classList.contains("intro-skip")) return;
        e.preventDefault();
        if (phase === "super") observe(); else if (phase === "result") open();
      }
    }
    root.addEventListener("click", (e) => {
      if (e.target.closest(".intro-skip")) return skip();
      if (phase === "super") observe(e.clientX, e.clientY);
      else if (phase === "result") open();
    });
    window.addEventListener("resize", onResize);
    document.addEventListener("keydown", onKey);

    size(); makeParticles();
    if (ctx) raf = requestAnimationFrame(frame);
  }

  window.QLIntro = { start };
  // Run as early as possible so the site never flashes before the intro
  if (document.body && (/[?&]intro=1/.test(location.search) || !seen())) start();
})();
