// ============================================================
//  Interactive project animations
// ============================================================
(function () {
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;

  // Canvas helper: DPR-aware sizing + render loop that pauses when off-screen
  function stage(canvas, draw) {
    const ctx = canvas.getContext("2d");
    const st = { ctx, w: 0, h: 0, t: 0, visible: false };
    const resize = () => {
      const r = canvas.getBoundingClientRect(), d = devicePixelRatio || 1;
      st.w = r.width; st.h = r.height;
      canvas.width = r.width * d; canvas.height = r.height * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => { st.visible = e.isIntersecting; }).observe(canvas);
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (st.visible) { st.t += dt; draw(st, dt); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return st;
  }
  const glow = (ctx, x, y, r, color, a = 1) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, "transparent");
    ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  };
  const text = (ctx, s, x, y, size = 14, color = "#eef1ff", weight = 600, align = "center") => {
    ctx.font = `${weight} ${size}px Inter, system-ui, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(s, x, y);
  };

  // What each project gives you, in the order to do them. Feeds the roadmap and the
  // "after this project" box at the top of each project (visible even when Pro-locked).
  const OUTCOMES = [
    { id: "coin", emoji: "🪙", title: "Quantum Coin", pro: false, idea: "Superposition + interference",
      short: "Explain why a qubit is not just a random coin",
      can: ["Put a qubit in superposition with one H gate", "Predict why H → H gives 0 every single time", "Explain interference: wrong answers can cancel out"],
      world: "Interference is the engine of every quantum algorithm: it boosts right answers and cancels wrong ones." },
    { id: "bloch", emoji: "🌐", title: "Bloch Sphere", pro: false, idea: "Picturing any qubit",
      short: "Picture any qubit as a point on a globe",
      can: ["Read any single-qubit state as a point on a globe", "See what X, H and S do: flip, move to the equator, rotate", "Turn a position on the globe into % chances of 0 and 1"],
      world: "Engineers at IBM and Google control real qubits by rotating them on this sphere with tiny microwave pulses." },
    { id: "interference", emoji: "🌊", title: "Photon Interferometer", pro: false, idea: "One particle, two paths",
      short: "Show how looking destroys quantum behaviour",
      can: ["Explain how one photon travels both paths at once", "Steer the result with a phase knob", "Show why peeking at the path destroys interference"],
      world: "The same setup powers quantum sensors, the LIGO gravitational-wave detector and photonic quantum computers." },
    { id: "entanglement", emoji: "🔗", title: "Entanglement", pro: false, idea: "Two qubits, one shared fate",
      short: "Build an entangled pair from H + CNOT",
      can: ["Build a Bell pair with just H + CNOT", "Show the results always match, however far apart", "Explain why it still can't send a message faster than light"],
      world: "Entanglement is how quantum key distribution makes unhackable encryption keys, and the backbone of a future quantum internet." },
    { id: "chshWrap", emoji: "🧪", title: "Bell Test (CHSH)", pro: true, idea: "Proving nature is quantum",
      short: "Beat the classical limit of 2 and reach ≈ 2.83",
      can: ["Run the experiment that proves nature is not classical", "Score ≈ 2.83 where any classical system is capped at 2", "Choose measurement angles like a real lab"],
      world: "This experiment won the 2022 Nobel Prize in Physics, and it's used to certify that quantum devices are genuinely quantum." },
    { id: "grover", emoji: "🔍", title: "Grover's Search", pro: true, idea: "Your first quantum algorithm",
      short: "Find 1 item in 16 in 3 steps, not ~8",
      can: ["Find a hidden item among 16 in 3 steps instead of about 8", "Explain the two moves: mark (oracle) and amplify (diffusion)", "See why stopping too late overshoots"],
      world: "Grover speeds up search and optimisation, and it's why security experts moved to longer encryption keys (AES-256)." },
    { id: "teleport", emoji: "📡", title: "Teleportation", pro: true, idea: "Moving quantum information",
      short: "Move a qubit's state using entanglement + 2 bits",
      can: ["Move a qubit's state from Alice to Bob, step by step", "Explain why it needs 2 ordinary bits, so it's not faster than light", "Explain why the original is destroyed (no copying allowed)"],
      world: "Teleportation links quantum processors together and powers the quantum repeaters a quantum internet needs." },
  ];
  const tagFor = (o) => `<em class="tag ${o.pro ? "tag-pro" : "tag-basic"}">${o.pro ? "Pro" : "Free"}</em>`;
  function outcomes() {
    const rm = $("roadmap");
    if (rm) rm.innerHTML = `
      <div class="section-head center"><span class="eyebrow">🗺️ Your path</span><h2>7 experiments, one new idea each</h2>
        <p class="text-2">Go in order: each one only needs the ideas before it. Finish them all (plus the lessons) to earn your certificate.</p></div>
      <ol class="rm-list">${OUTCOMES.map((o, i) => `
        <li><a href="#${o.id}"><span class="rm-n">${i + 1}</span><span class="rm-top">${o.emoji} <b>${o.title}</b> ${tagFor(o)}</span>
          <span class="rm-idea">${o.idea}</span><span class="rm-get">🎯 ${o.short}</span></a></li>`).join("")}
        <li class="rm-end"><a href="dashboard.html"><span class="rm-n">🎓</span><span class="rm-top"><b>Certificate</b> <em class="tag tag-pro">Pro</em></span>
          <span class="rm-idea">Proof of what you learned</span><span class="rm-get">🎯 Download it from your dashboard</span></a></li>
      </ol>`;
    OUTCOMES.forEach((o, i) => {
      const target = $(o.id);
      if (!target) return;
      const next = OUTCOMES[i + 1];
      const box = document.createElement("div");
      box.className = "outcome";
      box.innerHTML = `
        <div class="oc-step">Step ${i + 1} of ${OUTCOMES.length} · ${o.idea}</div>
        <div class="oc-grid">
          <div><h4>🎯 After this, you can</h4><ul>${o.can.map((c) => `<li>${c}</li>`).join("")}</ul></div>
          <div><h4>🌍 Why it matters</h4><p>${o.world}</p></div>
          <div><h4>➡️ Next</h4><p>${next ? `<a href="#${next.id}">${next.emoji} ${next.title}</a> ${tagFor(next)}` : `<a href="dashboard.html">🎓 Your certificate</a>, plus build your own circuits in the <a href="lab.html">lab</a>`}</p></div>
        </div>`;
      // Projects: under the intro paragraph. The Bell test lives inside the entanglement section: just above its card.
      const lead = target.matches("section") && target.querySelector(":scope > .lead");
      if (lead) lead.after(box);
      else target.before(box);
    });
  }

  function lockPro(id, title) {
    if (QL.isPro()) return;
    const wrap = $(id);
    const ov = document.createElement("div");
    ov.className = "lock-overlay";
    ov.innerHTML = `<div class="lock-card"><div class="lk">🔒</div><h3 class="mt-1">${title}</h3>
      <p class="text-2 mt-1">This project is part of <b>QubitVerse Pro</b> — every advanced project, the full 5-qubit lab and noise simulation.</p>
      <a class="btn btn-primary mt-2" href="pricing.html?from=project&item=${encodeURIComponent(title)}">Unlock Pro — $${QL.config.proPrice}/mo</a></div>`;
    wrap.appendChild(ov);
  }

  // =========================================================
  // 1. ENTANGLEMENT
  // =========================================================
  function entanglement() {
    const S = { phase: "idle", t0: 0, a: null, b: null, flash: 0, pairs: 0, same: 0, burst: [] };
    const COL0 = "#22d3ee", COL1 = "#f472b6";
    const st = stage($("entCanvas"), (st) => {
      const { ctx, w, h, t } = st;
      ctx.clearRect(0, 0, w, h);
      const cy = h * 0.5, ax = w * 0.17, bx = w * 0.83, cx = w / 2;
      // source
      glow(ctx, cx, cy, 46, "rgba(124,92,255,0.6)", 0.6 + 0.2 * Math.sin(t * 3));
      ctx.strokeStyle = "rgba(167,139,250,.7)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 18, 0, TAU); ctx.stroke();
      text(ctx, "Source", cx, cy + 40, 12, "#b4bbdf", 500);
      text(ctx, "ALICE", ax, 34, 13, "#b4bbdf", 700);
      text(ctx, "BOB", bx, 34, 13, "#b4bbdf", 700);
      text(ctx, "← could be light-years apart →", cx, h - 22, 12, "#7d86b3", 500);

      let p = 1;
      if (S.phase === "flying") { p = Math.min(1, (t - S.t0) / 1.1); if (p >= 1) S.phase = "ready"; }
      const ease = 1 - Math.pow(1 - p, 3);
      const pa = cx + (ax - cx) * ease, pb = cx + (bx - cx) * ease;

      if (S.phase !== "idle") {
        const entangledLink = S.phase === "flying" || S.phase === "ready";
        if (entangledLink && $("entType").value !== "none") {
          // wavy entanglement link
          for (let k = 0; k < 2; k++) {
            ctx.beginPath();
            for (let x = pa; x <= pb; x += 4) {
              const u = (x - pa) / Math.max(1, pb - pa);
              const y = cy + Math.sin(u * 14 + t * 6 + k * Math.PI) * 10 * Math.sin(u * Math.PI);
              x === pa ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            const g = ctx.createLinearGradient(pa, 0, pb, 0);
            g.addColorStop(0, COL0); g.addColorStop(1, COL1);
            ctx.strokeStyle = g; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
          }
        }
        drawParticle(ctx, pa, cy, S.a, t, 0);
        drawParticle(ctx, pb, cy, S.b, t, 1);
        if (S.phase === "ready") {
          text(ctx, S.a == null ? "superposition: |0⟩ + |1⟩" : "", ax, cy + 62, 12, "#b4bbdf", 500);
          text(ctx, S.b == null ? "superposition: |0⟩ + |1⟩" : "", bx, cy + 62, 12, "#b4bbdf", 500);
        }
        if (S.a != null) text(ctx, `measured ${S.a}`, ax, cy + 62, 14, S.a ? COL1 : COL0, 700);
        if (S.b != null) text(ctx, `${S.collapsedB ? "collapsed to" : "measured"} ${S.b}`, bx, cy + 62, 14, S.b ? COL1 : COL0, 700);
        if (S.collapsedB && t - S.flash < 1.2) text(ctx, "⚡ Bob's particle collapsed instantly!", cx, cy - 90, 15, "#fbbf24", 700);
      } else {
        text(ctx, "Press “Create entangled pair” to begin", cx, cy - 80, 15, "#b4bbdf", 500);
      }
      // bursts
      S.burst = S.burst.filter((b) => t - b.t < 0.8);
      for (const b of S.burst) {
        const k = (t - b.t) / 0.8;
        ctx.strokeStyle = b.c; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, cy, 30 + k * 50, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
      }
    });

    function drawParticle(ctx, x, y, bit, t, side) {
      if (bit == null) {
        // superposed: shimmering two-colour orb
        glow(ctx, x, y, 48, "rgba(124,92,255,0.5)");
        const g = ctx.createLinearGradient(x - 22, y - 22, x + 22, y + 22);
        const s = 0.5 + 0.5 * Math.sin(t * 4 + side);
        g.addColorStop(0, COL0); g.addColorStop(s, "#a78bfa"); g.addColorStop(1, COL1);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(x, y, 32, 10, t * 2 + side, 0, TAU); ctx.stroke();
        text(ctx, "?", x, y + 1, 18, "#fff", 800);
      } else {
        const c = bit ? COL1 : COL0;
        glow(ctx, x, y, 46, c, 0.55);
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill();
        // spin arrow
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = "round";
        const d = bit ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(x, y - d * 12); ctx.lineTo(x, y + d * 12);
        ctx.moveTo(x - 6, y + d * 6); ctx.lineTo(x, y + d * 12); ctx.lineTo(x + 6, y + d * 6); ctx.stroke();
      }
    }

    const type = () => $("entType").value;
    const stats = () => {
      $("entPairs").textContent = S.pairs;
      $("entSame").textContent = S.pairs ? Math.round((S.same / S.pairs) * 100) + "%" : "–";
    };
    const finish = () => {
      if (S.a == null || S.b == null || S.counted) return;
      S.counted = true; S.pairs++; if (S.a === S.b) S.same++;
      $("entLast").textContent = `${S.a}, ${S.b}`;
      stats();
    };
    const create = () => { Object.assign(S, { phase: "flying", t0: st.t, a: null, b: null, collapsedB: false, counted: false }); };
    const measure = (who) => {
      if (S.phase === "idle" || S.phase === "flying") { if (S.phase === "idle") create(); return QL.toast("Wait for the particles to arrive, then measure.", "info", 1800); }
      if ((who === "A" && S.a != null) || (who === "B" && S.b != null)) return;
      const r = Math.random() < 0.5 ? 0 : 1;
      const ax = st.w * 0.17, bx = st.w * 0.83;
      if (type() === "none") {
        if (who === "A") S.a = r; else S.b = r;
      } else {
        const other = type() === "phi" ? r : 1 - r;
        if (who === "A") { S.a = r; if (S.b == null) { S.b = other; S.collapsedB = true; } }
        else { S.b = r; if (S.a == null) { S.a = other; } }
        S.flash = st.t;
        S.burst.push({ x: ax, t: st.t, c: S.a ? COL1 : COL0 }, { x: bx, t: st.t, c: S.b ? COL1 : COL0 });
      }
      if (who === "A" || type() === "none") S.burst.push({ x: who === "A" ? ax : bx, t: st.t, c: r ? COL1 : COL0 });
      S.phase = "measured";
      finish();
    };
    $("entCreate").onclick = create;
    $("entMeasA").onclick = () => measure("A");
    $("entMeasB").onclick = () => measure("B");
    $("entType").onchange = () => { S.pairs = 0; S.same = 0; stats(); $("entLast").textContent = "–"; create(); };
    $("entRun").onclick = () => {
      for (let i = 0; i < 100; i++) {
        const a = Math.random() < 0.5 ? 0 : 1;
        const b = type() === "phi" ? a : type() === "psi" ? 1 - a : Math.random() < 0.5 ? 0 : 1;
        S.pairs++; if (a === b) S.same++;
        if (i === 99) { Object.assign(S, { phase: "measured", a, b, collapsedB: type() !== "none", counted: true, flash: st.t }); $("entLast").textContent = `${a}, ${b}`; }
      }
      stats();
      QL.progress.addXP(5);
    };

    // ---- CHSH ----
    const angs = [["angA", "aV"], ["angA2", "a2V"], ["angB", "bV"], ["angB2", "b2V"]];
    angs.forEach(([i, v]) => $(i).addEventListener("input", () => ($(v).textContent = $(i).value + "°")));
    $("chshRun").onclick = () => {
      const [a, a2, b, b2] = angs.map(([i]) => ($(i).value * Math.PI) / 180);
      const N = 1000;
      const E = (x, y) => {
        let s = 0;
        const pSame = Math.cos(x - y) ** 2;
        for (let k = 0; k < N; k++) s += Math.random() < pSame ? 1 : -1;
        return s / N;
      };
      const vals = [E(a, b), E(a, b2), E(a2, b), E(a2, b2)];
      const Sv = Math.abs(vals[0] - vals[1] + vals[2] + vals[3]);
      $("chshFill").style.width = Math.min(100, (Sv / 4) * 100) + "%";
      $("chshOut").innerHTML = `S = <b style="color:${Sv > 2 ? "#34d399" : "#fbbf24"}">${Sv.toFixed(3)}</b> ${Sv > 2 ? "— beats every classical theory! 🎉" : "— within the classical limit. Try the default angles."}`;
    };
  }

  // =========================================================
  // 2. QUANTUM COIN
  // =========================================================
  function coin() {
    const S = { spinning: false, t0: 0, result: null, hist: [], label: "" };
    const st = stage($("coinCanvas"), (st) => {
      const { ctx, w, h, t } = st;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.44, R = Math.min(w, h) * 0.22;
      let sx = 1, face = S.result;
      if (S.spinning) {
        const k = (t - S.t0) / 1.1;
        sx = Math.cos(k * TAU * 4);
        face = sx > 0 ? 0 : 1;
        if (k >= 1) { S.spinning = false; S.hist.push(S.result); if (S.hist.length > 24) S.hist.shift(); counts(); }
      }
      const c = face == null ? "#7c5cff" : face ? "#f472b6" : "#22d3ee";
      glow(ctx, cx, cy, R * 1.9, c, 0.35);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(Math.max(0.04, Math.abs(sx)), 1);
      const g = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
      g.addColorStop(0, "#fff"); g.addColorStop(0.25, c); g.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, face == null ? "?" : S.spinning ? "" : `|${face}⟩`, 0, 2, R * 0.5, "#fff", 800);
      ctx.restore();
      text(ctx, S.spinning ? S.label : S.result == null ? "Choose an experiment below" : `Result: ${S.result}`, cx, cy + R + 36, 15, "#b4bbdf", 600);
      // history dots
      const n = S.hist.length, gap = 18, x0 = cx - ((n - 1) * gap) / 2;
      S.hist.forEach((b, i) => { ctx.fillStyle = b ? "#f472b6" : "#22d3ee"; ctx.beginPath(); ctx.arc(x0 + i * gap, h - 30, 6, 0, TAU); ctx.fill(); });
      if (n) text(ctx, "history", cx, h - 12, 10, "#7d86b3", 500);
    });
    const counts = () => {
      $("c0").textContent = S.hist.filter((b) => b === 0).length + (S.extra0 || 0);
      $("c1").textContent = S.hist.filter((b) => b === 1).length + (S.extra1 || 0);
    };
    const flip = (mode) => {
      if (S.spinning) return;
      if (S.mode !== mode) { S.hist = []; S.extra0 = S.extra1 = 0; }
      S.mode = mode;
      $("cMode").textContent = { classic: "Classical", q1: "H", q2: "H·H" }[mode];
      S.result = mode === "q2" ? 0 : Math.random() < 0.5 ? 0 : 1;
      S.label = mode === "classic" ? "spinning… (it's secretly heads or tails)" : mode === "q1" ? "in superposition (|0⟩+|1⟩)/√2" : "H·H: the |1⟩ paths cancel…";
      S.spinning = true; S.t0 = st.t;
    };
    $("coinClassic").onclick = () => flip("classic");
    $("coinQ1").onclick = () => flip("q1");
    $("coinQ2").onclick = () => flip("q2");
    $("coinReset").onclick = () => { S.hist = []; S.result = null; S.extra0 = S.extra1 = 0; $("cMode").textContent = "–"; counts(); };
  }

  // =========================================================
  // 3. BLOCH EXPLORER
  // =========================================================
  function blochExplorer() {
    const sphere = new BlochSphere($("blochBig"), { color: "#22d3ee", trail: true });
    let s = QSim.zeroState(1);
    const ops = [["X", "X"], ["Y", "Y"], ["Z", "Z"], ["H", "H"], ["S", "S"], ["T", "T"],
      ["Rx +45°", "RX", Math.PI / 4], ["Ry +45°", "RY", Math.PI / 4], ["Rz +45°", "RZ", Math.PI / 4]];
    $("blochGates").innerHTML = ops.map(([l, g], i) => `<button class="btn btn-sm" data-i="${i}" style="border-color:${QSim.GATES[g].color}55">${l}</button>`).join("") +
      `<button class="btn btn-ghost btn-sm" id="blReset">Reset |0⟩</button>`;
    $("blochGates").querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => {
      const [, type, theta] = ops[+b.dataset.i];
      QSim.applyGate(s, { type, q: 0, theta });
      update(true);
    }));
    $("blReset").onclick = () => { s = QSim.zeroState(1); sphere.trail = []; update(true); };
    const setFromSliders = () => {
      const th = ($("thR").value * Math.PI) / 180, ph = ($("phR").value * Math.PI) / 180;
      s.re[0] = Math.cos(th / 2); s.im[0] = 0;
      s.re[1] = Math.sin(th / 2) * Math.cos(ph); s.im[1] = Math.sin(th / 2) * Math.sin(ph);
      update(false);
    };
    $("thR").oninput = setFromSliders; $("phR").oninput = setFromSliders;
    function update(syncSliders) {
      const b = QSim.bloch(s, 0);
      sphere.set(b.x, b.y, b.z);
      const th = Math.acos(Math.max(-1, Math.min(1, b.z))), ph = (Math.atan2(b.y, b.x) + TAU) % TAU;
      if (syncSliders) { $("thR").value = Math.round((th * 180) / Math.PI); $("phR").value = Math.round((ph * 180) / Math.PI); }
      $("thV").textContent = Math.round((th * 180) / Math.PI) + "°";
      $("phV").textContent = Math.round((ph * 180) / Math.PI) + "°";
      $("blochState").textContent = "|ψ⟩ = " + QSim.dirac(s);
      const p1 = b.p1;
      $("p0V").textContent = Math.round((1 - p1) * 100) + "%"; $("p0B").style.width = (1 - p1) * 100 + "%";
      $("p1V").textContent = Math.round(p1 * 100) + "%"; $("p1B").style.width = p1 * 100 + "%";
    }
    update(true);
  }

  // =========================================================
  // 4. MACH–ZEHNDER INTERFEROMETER
  // =========================================================
  function interferometer() {
    const S = { photons: [], lastEmit: 0, d: [0, 0], flash: [0, 0] };
    const P = (st, x, y) => ({ x: st.w * x, y: st.h * y });
    const along = (pts, u) => {
      const segs = []; let L = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); segs.push(l); L += l; }
      let d = u * L;
      for (let i = 0; i < segs.length; i++) {
        if (d <= segs[i]) { const k = d / segs[i]; return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k }; }
        d -= segs[i];
      }
      return pts.at(-1);
    };
    const phase = () => ($("mzPh").value * Math.PI) / 180;
    const pA = () => ($("mzBlock").checked ? 0.5 : Math.cos(phase() / 2) ** 2);
    const updTheory = () => { const a = pA(); $("mzTh").textContent = `${Math.round(a * 100)}% / ${Math.round((1 - a) * 100)}%`; $("mzPhV").textContent = $("mzPh").value + "°"; };
    $("mzPh").oninput = updTheory; $("mzBlock").onchange = updTheory; updTheory();
    $("mzReset").onclick = () => { S.d = [0, 0]; $("mzD0").textContent = 0; $("mzD1").textContent = 0; };

    stage($("mzCanvas"), (st) => {
      const { ctx, t } = st;
      ctx.clearRect(0, 0, st.w, st.h);
      const src = P(st, 0.06, 0.74), bs1 = P(st, 0.26, 0.74), mTL = P(st, 0.26, 0.26), mBR = P(st, 0.72, 0.74), bs2 = P(st, 0.72, 0.26);
      const dA = P(st, 0.92, 0.26), dB = P(st, 0.72, 0.07), ps = P(st, 0.49, 0.26), blk = P(st, 0.37, 0.26);
      const blocked = $("mzBlock").checked;
      // beams
      ctx.lineWidth = 2; ctx.strokeStyle = "rgba(244,114,182,.22)";
      const line = (a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
      line(src, bs1); line(bs1, mTL); line(bs1, mBR); line(mBR, bs2); line(bs2, dA); line(bs2, dB);
      line(mTL, blocked ? blk : bs2);
      if (blocked) { ctx.strokeStyle = "rgba(244,114,182,.08)"; line(blk, bs2); }
      // components
      const splitter = (p, lbl) => {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = "rgba(34,211,238,.25)"; ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 1.5;
        ctx.fillRect(-22, -4, 44, 8); ctx.strokeRect(-22, -4, 44, 8); ctx.restore();
        text(ctx, lbl, p.x - 30, p.y + 26, 11, "#7dd3fc", 600);
      };
      const mirror = (p) => {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = "#cbd5e1"; ctx.fillRect(-22, -3, 44, 6); ctx.restore();
      };
      splitter(bs1, "Splitter 1"); splitter(bs2, "Splitter 2"); mirror(mTL); mirror(mBR);
      ctx.fillStyle = "rgba(251,191,36,.18)"; ctx.strokeStyle = "#fbbf24";
      ctx.fillRect(ps.x - 16, ps.y - 16, 32, 32); ctx.strokeRect(ps.x - 16, ps.y - 16, 32, 32);
      text(ctx, "φ", ps.x, ps.y + 1, 15, "#fde68a", 700);
      if (blocked) { ctx.fillStyle = "#475569"; ctx.fillRect(blk.x - 8, blk.y - 20, 16, 40); text(ctx, "block", blk.x, blk.y + 32, 10, "#94a3b8", 500); }
      ctx.fillStyle = "#f472b6"; ctx.fillRect(src.x - 18, src.y - 12, 26, 24); text(ctx, "laser", src.x - 5, src.y + 26, 10, "#f9a8d4", 500);
      const det = (p, i, lbl, ang) => {
        glow(ctx, p.x, p.y, 40, i ? "#f472b6" : "#22d3ee", Math.max(0, 1 - (t - S.flash[i]) * 2.5));
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang);
        ctx.fillStyle = "#1e293b"; ctx.strokeStyle = i ? "#f472b6" : "#22d3ee"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 16, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
        text(ctx, lbl, p.x + (i ? 44 : 0), p.y + (i ? 0 : 30), 11, "#b4bbdf", 600);
      };
      det(dA, 0, "Detector A", 0); det(dB, 1, "Detector B", -Math.PI / 2);

      // emit photons
      if (t - S.lastEmit > 0.45) {
        S.lastEmit = t;
        const ph = { t0: t, done: false };
        if (blocked) ph.path = Math.random() < 0.5 ? "up" : "low";
        ph.det = Math.random() < (blocked ? 0.5 : pA()) ? 0 : 1;
        S.photons.push(ph);
      }
      const T1 = 0.5, T2 = 1.3, T3 = 1.7; // src→bs1, bs1→bs2, bs2→det
      for (const ph of S.photons) {
        const k = t - ph.t0;
        const dot = (p, a = 1) => { glow(ctx, p.x, p.y, 14, "#fbbf24", a); ctx.fillStyle = "#fff"; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; };
        if (k < T1) dot(along([src, bs1], k / T1));
        else if (k < T2) {
          const u = (k - T1) / (T2 - T1);
          const up = along([bs1, mTL, bs2], u), low = along([bs1, mBR, bs2], u);
          if (!blocked) { dot(up, 0.6); dot(low, 0.6); }
          else if (ph.path === "low") dot(low);
          else { const end = along([bs1, mTL, bs2], u); if (end.x < blk.x - 8) dot(end); else if (!ph.absorbed) { ph.absorbed = true; ph.done = true; } }
        } else if (k < T3 && !ph.absorbed) {
          dot(along([bs2, ph.det ? dB : dA], (k - T2) / (T3 - T2)));
        } else if (!ph.done) {
          ph.done = true; S.d[ph.det]++; S.flash[ph.det] = t;
          $("mzD0").textContent = S.d[0]; $("mzD1").textContent = S.d[1];
        }
      }
      S.photons = S.photons.filter((p) => t - p.t0 < T3 + 0.1);
    });
  }

  // =========================================================
  // 5. GROVER
  // =========================================================
  function grover() {
    const N = 16;
    let amps, shown, target, it, marked;
    const reset = () => {
      amps = Array(N).fill(1 / Math.sqrt(N)); shown = [...amps]; it = 0; marked = false;
      target = target ?? Math.floor(Math.random() * N);
      upd();
    };
    const upd = () => {
      $("grIt").textContent = it;
      $("grP").textContent = (amps[target] ** 2 * 100).toFixed(1) + "%";
      $("grT").textContent = "#" + target;
    };
    const canvas = $("grCanvas");
    let layout = null;
    stage(canvas, (st) => {
      const { ctx, w, h } = st;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < N; i++) shown[i] += (amps[i] - shown[i]) * 0.12;
      const padL = 40, padR = 16, top = 30, bottom = h - 40, zero = top + (bottom - top) * 0.62;
      const scale = (zero - top) / 1.0;
      const bw = (w - padL - padR) / N;
      layout = { padL, bw, top, bottom };
      // axis + grid
      ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, zero); ctx.lineTo(w - padR, zero); ctx.stroke();
      ctx.setLineDash([2, 4]); ctx.strokeStyle = "rgba(255,255,255,.07)";
      for (const v of [0.5, 1]) { const y = zero - v * scale; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke(); text(ctx, v.toFixed(1), padL - 8, y, 10, "#7d86b3", 500, "right"); }
      ctx.setLineDash([]);
      text(ctx, "0", padL - 8, zero, 10, "#7d86b3", 500, "right");
      text(ctx, "amplitude", padL, 14, 11, "#7d86b3", 500, "left");
      // mean line
      const mean = shown.reduce((a, b) => a + b, 0) / N;
      ctx.setLineDash([6, 5]); ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(padL, zero - mean * scale); ctx.lineTo(w - padR, zero - mean * scale); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "average", w - padR, zero - mean * scale - 10, 10, "#fde68a", 600, "right");
      for (let i = 0; i < N; i++) {
        const a = shown[i], x = padL + i * bw + 2, bwid = bw - 4;
        const y = a >= 0 ? zero - a * scale : zero, hgt = Math.abs(a) * scale;
        ctx.fillStyle = i === target ? "#f472b6" : "#7c5cff";
        const r = Math.min(4, bwid / 2, hgt);
        ctx.beginPath();
        if (a >= 0) { ctx.moveTo(x, zero); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.lineTo(x + bwid - r, y); ctx.quadraticCurveTo(x + bwid, y, x + bwid, y + r); ctx.lineTo(x + bwid, zero); }
        else { ctx.moveTo(x, zero); ctx.lineTo(x, zero + hgt - r); ctx.quadraticCurveTo(x, zero + hgt, x + r, zero + hgt); ctx.lineTo(x + bwid - r, zero + hgt); ctx.quadraticCurveTo(x + bwid, zero + hgt, x + bwid, zero + hgt - r); ctx.lineTo(x + bwid, zero); }
        ctx.fill();
        text(ctx, String(i), x + bwid / 2, bottom + 14, 10, i === target ? "#f9a8d4" : "#7d86b3", 600);
      }
      text(ctx, "click a bar to hide the treasure there", w / 2, h - 8, 10, "#7d86b3", 500);
    });
    canvas.addEventListener("click", (e) => {
      if (!layout) return;
      const r = canvas.getBoundingClientRect();
      const i = Math.floor((e.clientX - r.left - layout.padL) / layout.bw);
      if (i >= 0 && i < N) { target = i; reset(); }
    });
    const oracle = () => { amps[target] *= -1; marked = !marked; upd(); };
    const diffuse = () => { const m = amps.reduce((a, b) => a + b, 0) / N; amps = amps.map((a) => 2 * m - a); if (marked) { it++; marked = false; } upd(); };
    $("grOracle").onclick = oracle;
    $("grDiff").onclick = diffuse;
    $("grAuto").onclick = () => { if (!marked) oracle(); setTimeout(diffuse, 700); };
    $("grReset").onclick = reset;
    reset();
  }

  // =========================================================
  // 6. TELEPORTATION
  // =========================================================
  function teleport() {
    const colors = ["#fbbf24", "#a78bfa", "#22d3ee"];
    const sph = [0, 1, 2].map((q) => new BlochSphere($("tp" + q), { color: colors[q] }));
    let states = [], bits = [0, 0], cur = 0, msg = { th: 1, ph: 0.6 };
    const STEPS = [
      ["Message", () => `Alice holds a qubit <b>q0</b> in a secret state ψ (θ = ${Math.round((msg.th * 180) / Math.PI)}°, φ = ${Math.round((msg.ph * 180) / Math.PI)}°). She can't just measure it and send the numbers — measuring would destroy it. And the no-cloning theorem forbids copying it.`],
      ["Entangle", () => `A <b>Bell pair</b> is created: H on q1, then CNOT q1→q2. Alice keeps q1, Bob takes q2 far away. Notice q1 and q2 shrink to the centre — they no longer have individual states.`],
      ["Alice's gates", () => `Alice applies <b>CNOT q0→q1</b> then <b>H on q0</b>. Now the message is spread across all three qubits. Bob's qubit already holds ψ — just scrambled in one of four possible ways.`],
      ["Measure", () => `Alice measures q0 and q1 and gets <b>${bits[0]}${bits[1]}</b>. She phones Bob these 2 classical bits. Until the call arrives, Bob's qubit looks random to him — so nothing travels faster than light.`],
      ["Bob fixes", () => `Bob applies ${bits[1] ? "<b>X</b>" : "no X"} (because bit 2 = ${bits[1]}) and ${bits[0] ? "<b>Z</b>" : "no Z"} (because bit 1 = ${bits[0]}). <span style="color:#34d399">✅ q2 is now exactly ψ</span> — compare it to step 1! Alice's original was destroyed, so the state truly moved.`],
    ];
    function build() {
      const s = QSim.zeroState(3);
      QSim.applyGate(s, { type: "RY", q: 0, theta: msg.th });
      QSim.applyGate(s, { type: "RZ", q: 0, theta: msg.ph });
      states = [QSim.clone(s)];
      QSim.applyGate(s, { type: "H", q: 1 }); QSim.applyGate(s, { type: "CX", q: 1, t: 2 });
      states.push(QSim.clone(s));
      QSim.applyGate(s, { type: "CX", q: 0, t: 1 }); QSim.applyGate(s, { type: "H", q: 0 });
      states.push(QSim.clone(s));
      bits = [QSim.measureQubit(s, 0), QSim.measureQubit(s, 1)];
      states.push(QSim.clone(s));
      if (bits[1]) QSim.applyGate(s, { type: "X", q: 2 });
      if (bits[0]) QSim.applyGate(s, { type: "Z", q: 2 });
      states.push(QSim.clone(s));
    }
    function show() {
      const s = states[cur];
      sph.forEach((sp, q) => { const b = QSim.bloch(s, q); sp.set(b.x, b.y, b.z); });
      $("tpDirac").textContent = QSim.dirac(s);
      $("tpSteps").innerHTML = STEPS.map(([l], i) => `<button class="btn btn-sm ${i === cur ? "active" : ""}" data-i="${i}">${i + 1}. ${l}</button>`).join("");
      $("tpSteps").querySelectorAll("button").forEach((b) => (b.onclick = () => { cur = +b.dataset.i; show(); }));
      $("tpNarr").innerHTML = `<h3 class="mb-1">Step ${cur + 1}: ${STEPS[cur][0]}</h3><p class="text-2">${STEPS[cur][1]()}</p>`;
      $("tpNext").textContent = cur === STEPS.length - 1 ? "↺ Start over" : "Next step →";
    }
    $("tpNext").onclick = () => { cur = cur === STEPS.length - 1 ? 0 : cur + 1; if (cur === 0) build(); show(); };
    $("tpRand").onclick = () => { msg = { th: Math.random() * Math.PI, ph: Math.random() * TAU }; cur = 0; build(); show(); };
    build(); show();
  }

  document.addEventListener("DOMContentLoaded", () => {
    outcomes();
    entanglement(); coin(); blochExplorer(); interferometer(); grover(); teleport();
    lockPro("chshWrap", "Bell test (CHSH)");
    lockPro("groverWrap", "Grover's Search Visualizer");
    lockPro("tpWrap", "Quantum Teleportation");
  });
})();
