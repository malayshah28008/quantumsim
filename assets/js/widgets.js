// ============================================================
//  Interactive widgets, hydrated from <div data-widget="…">.
//  Used by articles (lesson.html) and the Start Here guide.
//    cat     – Schrödinger's box with a half-life slider
//    milk    – milk diffusing in coffee (decoherence analogy)
//    slit    – double-slit experiment with a which-path detector
//    states  – Bell / GHZ / W state explorer (alias of runner)
//    runner  – pick an example, see probabilities, run shots
//    gates   – single-qubit gate playground on a Bloch sphere
//  Needs quantum.js (+ bloch.js for "gates").
// ============================================================
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const game = () => (window.QL && QL.game) || null;
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------- Reference data (also used by guide.html) ----------------
  const GATE_INFO = {
    H: {
      name: "Hadamard", short: "Superposition maker",
      one: "Turns a definite 0 or 1 into a 50/50 blend, and turns the blend back again.",
      analogy: "Like setting a coin spinning: heads-up becomes 'spinning'. Unlike a real coin, a second H makes it land exactly how it started.",
      sphere: "Half turn (180°) around the diagonal between the X and Z axes. Poles ↔ equator.",
      rows: [["|0⟩", "|+⟩"], ["|1⟩", "|−⟩"], ["|+⟩", "|0⟩"], ["|−⟩", "|1⟩"]],
      matrix: "1/√2 · [ 1  1 ; 1 −1 ]", tip: "The first gate in almost every quantum algorithm.",
    },
    X: {
      name: "Pauli-X (NOT)", short: "Bit flip",
      one: "Flips the qubit: 0 becomes 1 and 1 becomes 0.",
      analogy: "A light switch: flip it and on becomes off.",
      sphere: "Half turn around the X axis: north pole ↔ south pole.",
      rows: [["|0⟩", "|1⟩"], ["|1⟩", "|0⟩"], ["|+⟩", "|+⟩"], ["|−⟩", "−|−⟩"]],
      matrix: "[ 0 1 ; 1 0 ]", tip: "The only gate here with a direct classical twin (NOT).",
    },
    Y: {
      name: "Pauli-Y", short: "Bit + phase flip",
      one: "Flips the bit like X and also adds a phase (a factor of i).",
      analogy: "Flipping a pancake over and turning the plate at the same time.",
      sphere: "Half turn around the Y axis.",
      rows: [["|0⟩", "i|1⟩"], ["|1⟩", "−i|0⟩"], ["|+i⟩", "|+i⟩"], ["|+⟩", "−i|−⟩"]],
      matrix: "[ 0 −i ; i 0 ]", tip: "Y = i·X·Z: a bit flip and a phase flip together.",
    },
    Z: {
      name: "Pauli-Z", short: "Phase flip",
      one: "Leaves |0⟩ alone and puts a minus sign on |1⟩. The odds don't change.",
      analogy: "Turning a wave upside down: it's just as tall, but now its peaks cancel where they used to add up.",
      sphere: "Half turn around the Z axis: |+⟩ ↔ |−⟩. The poles stay put.",
      rows: [["|0⟩", "|0⟩"], ["|1⟩", "−|1⟩"], ["|+⟩", "|−⟩"], ["|−⟩", "|+⟩"]],
      matrix: "[ 1 0 ; 0 −1 ]", tip: "Invisible to measurement on its own. Put H after it to reveal it.",
    },
    S: {
      name: "S (phase)", short: "Quarter-turn of phase",
      one: "Multiplies the |1⟩ part by i: a 90° turn of the phase.",
      analogy: "A clock's minute hand moving from 12 to 3. Two S gates make half a turn, which is Z.",
      sphere: "Quarter turn (90°) around Z: |+⟩ → |+i⟩ → |−⟩ → |−i⟩.",
      rows: [["|0⟩", "|0⟩"], ["|1⟩", "i|1⟩"], ["|+⟩", "|+i⟩"], ["|+i⟩", "|−⟩"]],
      matrix: "[ 1 0 ; 0 i ]", tip: "S · S = Z. The 'undo' gate is S† (three S gates).",
    },
    T: {
      name: "T (π/8)", short: "Eighth-turn of phase",
      one: "Turns the phase of |1⟩ by 45°.",
      analogy: "The finest notch on a dial: T·T = S and four T's make Z.",
      sphere: "45° turn around Z.",
      rows: [["|0⟩", "|0⟩"], ["|1⟩", "e^{iπ/4}|1⟩"], ["|+⟩", "halfway from |+⟩ to |+i⟩"]],
      matrix: "[ 1 0 ; 0 e^{iπ/4} ]", tip: "H + T + CNOT can approximate any quantum program.",
    },
    CX: {
      name: "CNOT (controlled-X)", short: "Conditional flip, entangler",
      one: "Flips the target qubit only if the control qubit is 1.",
      analogy: "A hallway light that only toggles when the master switch is on. Feed the control a superposition and the two qubits become entangled.",
      sphere: "A two-qubit gate: when it entangles, each qubit's arrow shrinks toward the centre.",
      rows: [["|00⟩", "|00⟩"], ["|01⟩", "|01⟩"], ["|10⟩", "|11⟩"], ["|11⟩", "|10⟩"]],
      matrix: "control = first qubit", tip: "H on q0, then CNOT q0→q1, gives a Bell pair.",
    },
    M: {
      name: "Measure", short: "Look at the answer",
      one: "Reads the qubit: you get 0 or 1, and the superposition is gone.",
      analogy: "Opening Schrödinger's box: one definite answer, and it stays that way.",
      sphere: "The arrow snaps to the north pole (0) or the south pole (1).",
      rows: [["α|0⟩ + β|1⟩", "0 with chance |α|², 1 with chance |β|²"]],
      matrix: "not a rotation, it's irreversible", tip: "Probability = |amplitude|².",
    },
  };

  // The six "compass points" of a single qubit. prep = gates applied to |0⟩.
  const STATES1 = [
    { id: "0", ket: "|0⟩", formula: "|0⟩", where: "North pole (+Z)", prep: [], odds: "100% → 0", v: [0, 0, 1] },
    { id: "1", ket: "|1⟩", formula: "|1⟩", where: "South pole (−Z)", prep: ["X"], odds: "100% → 1", v: [0, 0, -1] },
    { id: "+", ket: "|+⟩", formula: "(|0⟩ + |1⟩)/√2", where: "Equator, +X", prep: ["H"], odds: "50 / 50", v: [1, 0, 0] },
    { id: "-", ket: "|−⟩", formula: "(|0⟩ − |1⟩)/√2", where: "Equator, −X", prep: ["X", "H"], odds: "50 / 50", v: [-1, 0, 0] },
    { id: "+i", ket: "|+i⟩", formula: "(|0⟩ + i|1⟩)/√2", where: "Equator, +Y", prep: ["H", "S"], odds: "50 / 50", v: [0, 1, 0] },
    { id: "-i", ket: "|−i⟩", formula: "(|0⟩ − i|1⟩)/√2", where: "Equator, −Y", prep: ["H", "S", "Z"], odds: "50 / 50", v: [0, -1, 0] },
  ];

  const STATE_INFO = {
    bell: { title: "Bell state Φ⁺", text: "Perfect agreement. Measure both qubits and they always match (00 or 11), but which one you get is 50/50." },
    phiminus: { title: "Bell state Φ⁻", text: "Also always agree, but with a minus sign between the two parts. Same odds as Φ⁺; the sign shows up in interference experiments." },
    psi: { title: "Bell state Ψ⁺", text: "Perfect disagreement: always 01 or 10. Learn one qubit and you know the other is the opposite." },
    psiminus: { title: "Bell state Ψ⁻ (singlet)", text: "Opposite results in every measurement direction, not just 0/1. Used in the Nobel-winning Bell tests." },
    ghz: { title: "GHZ state", text: "Three qubits, all-or-nothing: 000 or 111. Very fragile: lose one qubit and the other two are no longer entangled." },
    w: { title: "W state", text: "Three qubits share exactly one '1': 100, 010 or 001, each ⅓. Robust: lose one qubit and the other two stay entangled." },
  };
  const STATE_IDS = ["bell", "phiminus", "psi", "psiminus", "ghz", "w"];

  const gateLabel = (g) => {
    const Q = window.QSim;
    if (g.type === "CX") return `CNOT q${g.q}→q${g.t}`;
    if (g.type === "CZ") return `CZ q${g.q},q${g.t}`;
    if (g.type === "CP") return `CP(${Q.fmtAngle(g.theta)}) q${g.q},q${g.t}`;
    if (g.type === "SWAP") return `SWAP q${g.q},q${g.t}`;
    if (/^R[XYZ]$/.test(g.type)) return `R${g.type[1].toLowerCase()}(${Q.fmtAngle(g.theta)}) q${g.q}`;
    return `${g.type} q${g.q}`;
  };
  const recipe = (t) => t.gates.filter((g) => g.type !== "M").sort((a, b) => a.col - b.col)
    .map((g) => `<span class="rc-g">${esc(gateLabel(g))}</span>`).join('<span class="rc-arrow">→</span>');

  // ---------------- cat ----------------
  function cat(el) {
    let opened = false, tally = { alive: 0, dead: 0 };
    el.innerHTML = `
      <div class="wg-head"><b>🐱 Schrödinger's box</b><span class="wg-kicker">Try it</span></div>
      <div class="cat-stage">
        <div class="cat-box" aria-live="polite">
          <div class="cat-ghost"><span>😺</span><span>👻</span></div>
          <div class="cat-out hidden"></div>
          <div class="cat-lid">?</div>
        </div>
        <div class="cat-side">
          <label class="wg-label">Time in the box: <b class="cat-t"></b>
            <input type="range" class="cat-range" min="0" max="4" step="0.25" value="1" aria-label="Time in half-lives"></label>
          <div class="ket cat-ket"></div>
          <div class="pbar"><span class="pb-a"></span><span class="pb-d"></span></div>
          <div class="flex between small muted"><span class="cat-pa"></span><span class="cat-pd"></span></div>
          <div class="flex gap-1 wrap mt-2">
            <button class="btn btn-primary btn-sm cat-open">Open the box 👀</button>
            <button class="btn btn-ghost btn-sm cat-reset" disabled>Close &amp; new cat</button>
          </div>
          <p class="cat-msg small"></p>
          <div class="cat-tally small muted"></div>
        </div>
      </div>`;
    const $ = (s) => el.querySelector(s);
    const range = $(".cat-range");
    const pAlive = () => Math.pow(0.5, +range.value);
    function draw() {
      const p = pAlive();
      const t = +range.value;
      $(".cat-t").textContent = t === 0 ? "just closed" : `${t} half-li${t === 1 ? "fe" : "ves"}`;
      $(".cat-ket").innerHTML = `|cat⟩ = ${Math.sqrt(p).toFixed(2)}|alive⟩ + ${Math.sqrt(1 - p).toFixed(2)}|dead⟩`;
      $(".pb-a").style.width = p * 100 + "%";
      $(".pb-d").style.width = (1 - p) * 100 + "%";
      $(".cat-pa").textContent = `alive ${Math.round(p * 100)}%`;
      $(".cat-pd").textContent = `dead ${Math.round((1 - p) * 100)}%`;
      $(".cat-ghost").style.setProperty("--pa", p.toFixed(2));
      const n = tally.alive + tally.dead;
      $(".cat-tally").textContent = n ? `Opened ${n}× · alive ${tally.alive} (${Math.round((tally.alive / n) * 100)}%) · dead ${tally.dead}` : "Open the box a few times and compare the tally with the odds.";
      if (!opened) $(".cat-msg").textContent = "The box is closed. On paper the cat is in a superposition of alive and dead, with the odds shown above.";
    }
    range.oninput = draw;
    $(".cat-open").onclick = () => {
      opened = true;
      const alive = Math.random() < pAlive();
      tally[alive ? "alive" : "dead"]++;
      el.classList.add("is-open");
      $(".cat-out").classList.remove("hidden");
      $(".cat-out").innerHTML = alive ? "😺<small>Alive!</small>" : "👻<small>Not this time</small>";
      $(".cat-msg").innerHTML = alive
        ? "<b>Alive!</b> Opening the box is a measurement: you saw one definite answer, and it won't change if you look again."
        : "<b>The atom decayed.</b> One definite outcome. (It's a thought experiment, so no real cats are involved.)";
      range.disabled = true; $(".cat-open").disabled = true; $(".cat-reset").disabled = false;
      const g = game(); if (g) g.flag("cat", g.inc());
      draw();
    };
    $(".cat-reset").onclick = () => {
      opened = false;
      el.classList.remove("is-open");
      $(".cat-out").classList.add("hidden");
      range.disabled = false; $(".cat-open").disabled = false; $(".cat-reset").disabled = true;
      draw();
    };
    draw();
  }

  // ---------------- milk ----------------
  function milk(el) {
    el.innerHTML = `
      <div class="wg-head"><b>🥛 Milk in coffee</b><span class="wg-kicker">Try it</span></div>
      <canvas class="milk-cv" aria-label="Cup of coffee seen from above"></canvas>
      <div class="flex between items-center wrap gap-1 mt-1">
        <div class="flex gap-1 wrap">
          <button class="btn btn-primary btn-sm m-pour">Pour milk</button>
          <button class="btn btn-ghost btn-sm m-stir" disabled>Stir ↻</button>
          <button class="btn btn-ghost btn-sm m-unstir" disabled>Un-stir ↺</button>
          <button class="btn btn-ghost btn-sm m-reset">Reset</button>
        </div>
        <div class="meter"><span>Mixed</span><div class="progress"><div class="m-bar" style="width:0%"></div></div><b class="m-pct">0%</b></div>
      </div>
      <p class="small m-msg">Pour a drop of milk into the coffee.</p>`;
    const cv = el.querySelector(".milk-cv"), ctx = cv.getContext("2d");
    const $ = (s) => el.querySelector(s);
    let W = 0, H = 0, R = 0, ps = [], omega = 0, running = false, unstirred = false, mixed = 0;
    function size() {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth || 520; H = 240;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) / 2 - 12;
    }
    function gauss() { return Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random()); }
    function mixMeasure() {
      if (!ps.length) return 0;
      const G = 8, cells = new Map();
      for (const p of ps) { const k = ((p.x + R) / (2 * R) * G | 0) + "," + ((p.y + R) / (2 * R) * G | 0); cells.set(k, (cells.get(k) || 0) + 1); }
      let total = 0; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const cx = (i + 0.5) / G * 2 - 1, cy = (j + 0.5) / G * 2 - 1; if (cx * cx + cy * cy < 0.8) total++; }
      let h = 0; for (const c of cells.values()) { const q = c / ps.length; h -= q * Math.log(q); }
      return Math.max(0, Math.min(1, h / Math.log(total)));
    }
    function step() {
      const turb = 0.35 + Math.abs(omega) * R * 0.9;
      for (const p of ps) {
        const r = Math.hypot(p.x, p.y) || 1;
        const a = omega * (1.2 - (r / R) * 0.7);
        const c = Math.cos(a), s = Math.sin(a);
        const x = p.x * c - p.y * s, y = p.x * s + p.y * c;
        p.x = x + gauss() * turb; p.y = y + gauss() * turb;
        const rr = Math.hypot(p.x, p.y);
        if (rr > R - 3) { const k = (R - 3) / rr; p.x *= k; p.y *= k; }
      }
      omega *= 0.985;
      if (Math.abs(omega) < 0.0005) omega = 0;
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;
      ctx.beginPath(); ctx.arc(cx, cy, R + 8, 0, Math.PI * 2); ctx.fillStyle = "#e8e4dc"; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = "#3a2416"; ctx.fill();
      ctx.fillStyle = "rgba(255,240,220,0.5)";
      for (const p of ps) { ctx.beginPath(); ctx.arc(cx + p.x, cy + p.y, 2.3, 0, Math.PI * 2); ctx.fill(); }
    }
    function update() {
      mixed = mixMeasure();
      const pct = Math.round(mixed * 100);
      $(".m-bar").style.width = pct + "%"; $(".m-pct").textContent = pct + "%";
      if (unstirred && omega === 0 && ps.length) $(".m-msg").innerHTML = "<b>Un-stirring doesn't un-mix it.</b> Where each drop of milk went is now spread over trillions of molecules, and you can't gather it back. Decoherence works the same way: a qubit's delicate superposition leaks into its surroundings and can't be collected again. That's why quantum computers are kept ultra-cold and isolated.";
      else if (ps.length && pct >= 90 && !unstirred) $(".m-msg").innerHTML = "Fully mixed. Now press <b>Un-stir</b>: can you get the milk drop back?";
    }
    function loop() {
      if (!el.isConnected) { running = false; return; }
      step(); draw(); update();
      if (omega !== 0 || (ps.length && mixed < 0.97)) requestAnimationFrame(loop); else running = false;
    }
    const start = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
    $(".m-pour").onclick = () => {
      for (let i = 0; i < 500; i++) ps.push({ x: gauss() * R * 0.06, y: -R * 0.45 + gauss() * R * 0.06 });
      $(".m-pour").disabled = true; $(".m-stir").disabled = false; $(".m-unstir").disabled = false;
      $(".m-msg").textContent = "Left alone, the milk spreads slowly by random jiggling. Give it a stir!";
      start();
    };
    $(".m-stir").onclick = () => { omega = 0.06; unstirred = false; $(".m-msg").textContent = "Stirring stretches the milk into swirls, and the swirls blur into each other…"; start(); };
    $(".m-unstir").onclick = () => { omega = -0.06; unstirred = true; $(".m-msg").textContent = "Stirring backwards… let's see if the drop comes back."; start(); };
    $(".m-reset").onclick = () => {
      ps = []; omega = 0; unstirred = false;
      $(".m-pour").disabled = false; $(".m-stir").disabled = true; $(".m-unstir").disabled = true;
      $(".m-msg").textContent = "Pour a drop of milk into the coffee."; draw(); update();
    };
    size(); draw();
    if (window.ResizeObserver) new ResizeObserver(() => { size(); draw(); }).observe(cv);
  }

  // ---------------- slit ----------------
  function slit(el) {
    el.innerHTML = `
      <div class="wg-head"><b>🌊 Double-slit experiment</b><span class="wg-kicker">Try it</span></div>
      <canvas class="slit-cv" aria-label="Particles passing through two slits onto a screen"></canvas>
      <div class="flex between items-center wrap gap-1 mt-1">
        <div class="flex gap-1 wrap">
          <button class="btn btn-ghost btn-sm s-one">Fire 1</button>
          <button class="btn btn-primary btn-sm s-stream">▶ Fire a stream</button>
          <button class="btn btn-ghost btn-sm s-reset">Reset</button>
        </div>
        <label class="switch"><input type="checkbox" class="s-det"> <span>👁 Detector at the slits</span></label>
      </div>
      <p class="small s-msg"></p>`;
    const cv = el.querySelector(".slit-cv"), ctx = cv.getContext("2d");
    const $ = (s) => el.querySelector(s);
    const BINS = 60;
    let W = 0, H = 0, hits = [], bins = new Array(BINS).fill(0), stream = false, flying = null, raf = 0, pending = 0;
    const det = () => $(".s-det").checked;
    function size() {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth || 560; H = 250;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const geo = () => ({ src: 26, bar: W * 0.36, scr: W - 96, s1: H / 2 - 28, s2: H / 2 + 28 });
    const sinc = (x) => (x === 0 ? 1 : Math.sin(x) / x);
    const I = (u) => det()
      ? Math.exp(-(((u - 0.3) / 0.2) ** 2)) + Math.exp(-(((u + 0.3) / 0.2) ** 2))
      : Math.cos(9 * u) ** 2 * sinc(2.2 * u) ** 2;
    function sampleU() { for (;;) { const u = Math.random() * 2 - 1; if (Math.random() * 1.05 < I(u)) return u; } }
    const yOf = (u) => H / 2 + u * (H / 2 - 14);
    function land(u) {
      hits.push({ y: yOf(u), j: Math.random() });
      bins[Math.min(BINS - 1, ((u + 1) / 2 * BINS) | 0)]++;
      if (hits.length > 4000) hits.shift();
      pending++;
      if (pending >= 50) flush();
    }
    function flush() { const g = game(); if (g && pending) g.flag("slit", g.inc(pending)); pending = 0; }
    function draw() {
      const G = geo();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fillRect(0, 0, W, H);
      // source
      ctx.fillStyle = "#7c5cff"; ctx.beginPath(); ctx.arc(G.src, H / 2, 9, 0, Math.PI * 2); ctx.fill();
      // barrier with two slits
      ctx.fillStyle = "#475569";
      ctx.fillRect(G.bar - 4, 0, 8, G.s1 - 7); ctx.fillRect(G.bar - 4, G.s1 + 7, 8, G.s2 - G.s1 - 14); ctx.fillRect(G.bar - 4, G.s2 + 7, 8, H - G.s2 - 7);
      if (det()) { ctx.font = "14px sans-serif"; ctx.fillText("👁", G.bar + 8, G.s1 + 5); ctx.fillText("👁", G.bar + 8, G.s2 + 5); }
      // screen + hits
      ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(G.scr - 12, 0, 24, H);
      ctx.fillStyle = det() ? "rgba(251,191,36,0.75)" : "rgba(34,211,238,0.75)";
      for (const h of hits) ctx.fillRect(G.scr - 11 + h.j * 20, h.y - 1, 2, 2);
      // histogram
      const max = Math.max(1, ...bins), bh = (H - 28) / BINS;
      ctx.fillStyle = "rgba(124,92,255,0.8)";
      bins.forEach((b, i) => { const w = (b / max) * 66; ctx.fillRect(G.scr + 18, 14 + i * bh, w, Math.max(1, bh - 1)); });
      // particle in flight
      if (flying) {
        const f = flying, t = f.t;
        let x, y;
        if (t < 0.5) { x = G.src + (G.bar - G.src) * (t / 0.5); y = H / 2 + (f.slitY - H / 2) * (t / 0.5); }
        else { x = G.bar + (G.scr - G.bar) * ((t - 0.5) / 0.5); y = f.slitY + (f.y - f.slitY) * ((t - 0.5) / 0.5); }
        if (!det() && t >= 0.5) {
          ctx.strokeStyle = "rgba(34,211,238,0.25)";
          const r = (t - 0.5) * 2 * (G.scr - G.bar);
          for (const sy of [G.s1, G.s2]) { ctx.beginPath(); ctx.arc(G.bar, sy, r, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke(); }
        } else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    function msg() {
      const n = bins.reduce((a, b) => a + b, 0);
      $(".s-msg").innerHTML = (det()
        ? "<b>Detector on:</b> we know which slit each particle used, so the stripes vanish. Just two plain bands, like paintballs through two gaps."
        : "<b>Detector off:</b> each particle lands at a single spot, yet together they build <b>stripes</b>, an interference pattern. Each particle behaves like a wave that passes through <b>both</b> slits.")
        + ` <span class="muted">(${n} particles)</span>`;
    }
    function loop() {
      if (!el.isConnected) return;
      if (stream) for (let i = 0; i < 8; i++) land(sampleU());
      if (flying) { flying.t += 0.025; if (flying.t >= 1) { land(flying.u); flying = null; } }
      draw(); msg();
      if (stream || flying) raf = requestAnimationFrame(loop); else { raf = 0; flush(); }
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
    $(".s-one").onclick = () => {
      if (flying) return;
      const u = sampleU(), G = geo();
      flying = { t: 0, u, y: yOf(u), slitY: det() ? (u < 0 ? G.s1 : G.s2) : (Math.random() < 0.5 ? G.s1 : G.s2) };
      if (reduced()) { land(u); flying = null; draw(); msg(); return; }
      start();
    };
    $(".s-stream").onclick = () => {
      stream = !stream;
      $(".s-stream").textContent = stream ? "⏸ Stop" : "▶ Fire a stream";
      if (stream) start();
    };
    const reset = () => { hits = []; bins.fill(0); flush(); draw(); msg(); };
    $(".s-reset").onclick = reset;
    $(".s-det").onchange = reset;
    size(); draw(); msg();
    if (window.ResizeObserver) new ResizeObserver(() => { size(); draw(); }).observe(cv);
  }

  // ---------------- runner / states ----------------
  function runner(el, kind) {
    const Q = window.QSim;
    const ids = (el.dataset.ids ? el.dataset.ids.split(",") : kind === "states" ? STATE_IDS : ["coin", "interference", "bell", "ghz", "w"])
      .map((s) => s.trim()).filter((id) => Q.TEMPLATES.some((t) => t.id === id));
    let cur = el.dataset.start && ids.includes(el.dataset.start) ? el.dataset.start : ids[0];
    el.innerHTML = `
      <div class="wg-head"><b>${kind === "states" ? "🧬 Entangled-state explorer" : "▶ Run an example right here"}</b><span class="wg-kicker">Try it</span></div>
      <div class="filters r-chips">${ids.map((id) => `<button class="chip" data-id="${id}">${esc((STATE_INFO[id] || {}).title || Q.TEMPLATES.find((t) => t.id === id).name)}</button>`).join("")}</div>
      <div class="r-body">
        <div class="r-info"></div>
        <div class="r-chart">
          <div class="r-bars"></div>
          <div class="flex gap-1 wrap mt-2">
            <button class="btn btn-primary btn-sm r-run">▶ Run 1024 shots</button>
            <button class="btn btn-ghost btn-sm r-once">Measure once</button>
            <a class="btn btn-ghost btn-sm r-open" href="#">Open in lab ↗</a>
          </div>
          <div class="r-res small muted mt-1"></div>
        </div>
      </div>`;
    const $ = (s) => el.querySelector(s);
    const tpl = () => Q.TEMPLATES.find((t) => t.id === cur);
    const final = () => Q.run(tpl()).at(-1);
    function collect() { if (STATE_IDS.includes(cur)) { const g = game(); if (g) g.flag("states", g.addToSet(cur)); } }
    function bars(values, mode, hi) {
      const t = tpl(), N = 1 << t.n;
      const max = mode === "p" ? 1 : Math.max(1, ...values);
      let html = "";
      for (let i = 0; i < N; i++) {
        const v = values[i] || 0;
        const h = (v / max) * 100;
        const txt = mode === "p" ? (v > 1e-9 ? Math.round(v * 100) + "%" : "") : v ? String(v) : "";
        html += `<div class="r-col${hi === i ? " hi" : ""}"><span class="r-val">${txt}</span><div class="r-bar" style="height:${h}%"></div><span class="r-lab">${Q.label(i, t.n)}</span></div>`;
      }
      $(".r-bars").innerHTML = html;
    }
    function show() {
      const t = tpl(), info = STATE_INFO[cur];
      el.querySelectorAll(".r-chips .chip").forEach((c) => c.classList.toggle("active", c.dataset.id === cur));
      $(".r-info").innerHTML = `
        <h4>${esc(info ? info.title : t.name)}</h4>
        <p>${esc(info ? info.text : t.desc)}</p>
        <div class="ket">${esc(Q.dirac(final()))}</div>
        <div class="small muted mt-1">Recipe (starting from all |0⟩):</div>
        <div class="recipe">${recipe(t)}</div>
        ${t.look ? `<div class="look"><b>👀 What to look for:</b> ${esc(t.look)}</div>` : ""}`;
      $(".r-open").href = "lab.html#t=" + cur;
      bars(Q.probabilities(final()), "p");
      $(".r-res").textContent = "Bars show the theoretical probabilities. Press Run to sample real random shots.";
    }
    function shoot(n) {
      const p = Q.probabilities(final()), counts = new Array(p.length).fill(0);
      let last = 0;
      for (let k = 0; k < n; k++) {
        let r = Math.random(), i = 0;
        while (i < p.length - 1 && r >= p[i]) { r -= p[i]; i++; }
        counts[i]++; last = i;
      }
      return { counts, last };
    }
    el.querySelectorAll(".r-chips .chip").forEach((c) => (c.onclick = () => { cur = c.dataset.id; show(); collect(); }));
    $(".r-run").onclick = () => {
      const { counts } = shoot(1024);
      bars(counts, "c");
      const t = tpl();
      const top = counts.map((c, i) => [c, i]).filter(([c]) => c).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([c, i]) => `${Q.label(i, t.n)}: ${c}`).join(" · ");
      $(".r-res").textContent = `1024 shots → ${top}. Run again: the numbers wobble because each shot is random.`;
      collect();
    };
    $(".r-once").onclick = () => {
      const { last } = shoot(1);
      bars(Q.probabilities(final()), "p", last);
      $(".r-res").innerHTML = `You measured <b>|${Q.label(last, tpl().n)}⟩</b>. One shot gives one answer; only many shots reveal the odds.`;
      collect();
    };
    show();
  }

  // ---------------- gates playground ----------------
  function gates(el) {
    const Q = window.QSim;
    el.innerHTML = `
      <div class="wg-head"><b>🎛️ Gate playground</b><span class="wg-kicker">Click a gate</span></div>
      <div class="gp">
        <div class="gp-sphere"><canvas class="gp-cv" aria-label="Bloch sphere"></canvas><div class="gp-name small"></div></div>
        <div class="gp-side">
          <div class="wg-label">1 · Start from</div>
          <div class="filters gp-starts">${STATES1.map((s) => `<button class="chip" data-s="${s.id}">${s.ket}</button>`).join("")}</div>
          <div class="wg-label mt-2">2 · Apply gates</div>
          <div class="gp-gates">${["H", "X", "Y", "Z", "S", "T", "M"].map((g) => `<button class="gbtn g-${g}" data-g="${g}" title="${esc(GATE_INFO[g].name)}">${g}</button>`).join("")}</div>
          <div class="ket gp-ket mt-2"></div>
          <div class="pbar mt-1"><span class="pb-a gp-p0"></span><span class="pb-d gp-p1"></span></div>
          <div class="flex between small muted"><span class="gp-l0"></span><span class="gp-l1"></span></div>
          <div class="gp-hist small muted mt-1"></div>
        </div>
      </div>
      <div class="gp-explain"></div>`;
    const $ = (s) => el.querySelector(s);
    const sphere = new BlochSphere($(".gp-cv"), { trail: true, autoSpin: 0 });
    let s = Q.zeroState(1), hist = [];
    function prep(id) {
      s = Q.zeroState(1);
      for (const g of STATES1.find((x) => x.id === id).prep) Q.applyGate(s, { type: g, q: 0 });
      hist = [];
      el.querySelectorAll(".gp-starts .chip").forEach((c) => c.classList.toggle("active", c.dataset.s === id));
      $(".gp-explain").innerHTML = `<p class="muted">Pick a gate to see what it does. Each gate is a rotation of the arrow.</p>`;
      draw(true);
    }
    function named() {
      const b = Q.bloch(s, 0);
      const m = STATES1.find((x) => Math.abs(x.v[0] - b.x) < 1e-6 && Math.abs(x.v[1] - b.y) < 1e-6 && Math.abs(x.v[2] - b.z) < 1e-6);
      return m ? `This is ${m.ket} (${m.where})` : "A state between the six compass points";
    }
    function draw(instant) {
      const b = Q.bloch(s, 0);
      sphere.set(b.x, b.y, b.z, instant);
      const p1 = b.p1, p0 = 1 - p1;
      $(".gp-ket").textContent = "|ψ⟩ = " + Q.dirac(s);
      $(".gp-p0").style.width = p0 * 100 + "%"; $(".gp-p1").style.width = p1 * 100 + "%";
      $(".gp-l0").textContent = `P(0) = ${Math.round(p0 * 100)}%`; $(".gp-l1").textContent = `P(1) = ${Math.round(p1 * 100)}%`;
      $(".gp-hist").textContent = hist.length ? "Applied: " + hist.join(" → ") : "No gates applied yet.";
      $(".gp-name").textContent = named();
    }
    function explain(g, extra) {
      const i = GATE_INFO[g];
      $(".gp-explain").innerHTML = `
        <div class="gp-ex-head"><span class="gbtn g-${g} static">${g}</span><div><b>${esc(i.name)}</b> <span class="muted">· ${esc(i.short)}</span></div></div>
        <p>${esc(i.one)} ${extra ? `<b>${extra}</b>` : ""}</p>
        <p class="muted small">🧠 ${esc(i.analogy)}</p>
        <p class="muted small">🌐 On the sphere: ${esc(i.sphere)}</p>`;
    }
    el.querySelectorAll(".gp-starts .chip").forEach((c) => (c.onclick = () => prep(c.dataset.s)));
    el.querySelectorAll(".gp-gates .gbtn").forEach((b) => (b.onclick = () => {
      const g = b.dataset.g;
      if (g === "M") {
        const r = Q.measureQubit(s, 0);
        hist.push(`M=${r}`);
        explain("M", `You got ${r}.`);
      } else {
        Q.applyGate(s, { type: g, q: 0 });
        hist.push(g);
        explain(g);
        const gm = game(); if (gm) gm.flag("gates", gm.addToSet(g));
      }
      if (hist.length > 12) hist = hist.slice(-12);
      draw(false);
    }));
    prep("0");
  }

  const builders = { cat, milk, slit, gates, runner: (el) => runner(el, "runner"), states: (el) => runner(el, "states") };
  function mount(root) {
    (root || document).querySelectorAll("[data-widget]").forEach((el) => {
      if (el.dataset.mounted) return;
      const b = builders[el.dataset.widget];
      if (!b) return;
      el.dataset.mounted = "1";
      el.classList.add("wg", "wg-" + el.dataset.widget);
      try { b(el); } catch (e) { console.warn("widget failed", el.dataset.widget, e); el.innerHTML = '<p class="muted">This interactive needs a modern browser.</p>'; }
    });
  }
  window.QLWidgets = { mount, GATE_INFO, STATES1, STATE_INFO, STATE_IDS, recipe };
  document.addEventListener("DOMContentLoaded", () => mount());
})();
