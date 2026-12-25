// ============================================================
//  QSim — a small, exact state-vector quantum simulator (≤ 8 qubits)
//  Qubit 0 is the TOP wire and the LEFTMOST character of a basis label.
// ============================================================
(function (root) {
  const S2 = Math.SQRT1_2;
  const EPS = 1e-9;

  // Matrices: [m00, m01, m10, m11] with entries [re, im]
  const M = {
    H: () => [[S2, 0], [S2, 0], [S2, 0], [-S2, 0]],
    X: () => [[0, 0], [1, 0], [1, 0], [0, 0]],
    Y: () => [[0, 0], [0, -1], [0, 1], [0, 0]],
    Z: () => [[1, 0], [0, 0], [0, 0], [-1, 0]],
    S: () => [[1, 0], [0, 0], [0, 0], [0, 1]],
    T: () => [[1, 0], [0, 0], [0, 0], [S2, S2]],
    RX: (t) => [[Math.cos(t / 2), 0], [0, -Math.sin(t / 2)], [0, -Math.sin(t / 2)], [Math.cos(t / 2), 0]],
    RY: (t) => [[Math.cos(t / 2), 0], [-Math.sin(t / 2), 0], [Math.sin(t / 2), 0], [Math.cos(t / 2), 0]],
    RZ: (t) => [[Math.cos(t / 2), -Math.sin(t / 2)], [0, 0], [0, 0], [Math.cos(t / 2), Math.sin(t / 2)]],
  };

  // Gate catalogue — used by the palette, inspector and explanations
  const GATES = {
    H:    { kind: "single", label: "H", name: "Hadamard", color: "#7c5cff", desc: "Creates superposition: turns |0⟩ into an equal mix of |0⟩ and |1⟩ (a quantum coin flip)." },
    X:    { kind: "single", label: "X", name: "Pauli-X (NOT)", color: "#f472b6", desc: "Quantum NOT gate: flips |0⟩ ↔ |1⟩. A 180° turn around the X axis of the Bloch sphere." },
    Y:    { kind: "single", label: "Y", name: "Pauli-Y", color: "#fb7185", desc: "Flips the qubit and adds a phase of i. A 180° turn around the Y axis." },
    Z:    { kind: "single", label: "Z", name: "Pauli-Z", color: "#38bdf8", desc: "Phase flip: leaves |0⟩ alone and turns |1⟩ into −|1⟩. Invisible to measurement, but changes interference!" },
    S:    { kind: "single", label: "S", name: "S (√Z)", color: "#22d3ee", desc: "Quarter-turn phase gate: adds a phase of i to |1⟩ (90° around Z)." },
    T:    { kind: "single", label: "T", name: "T (π/8)", color: "#2dd4bf", desc: "Eighth-turn phase gate: 45° around Z. Key ingredient for universal quantum computing." },
    RX:   { kind: "single", label: "Rx", name: "Rotate X", color: "#f59e0b", param: true, desc: "Rotates the qubit by angle θ around the X axis." },
    RY:   { kind: "single", label: "Ry", name: "Rotate Y", color: "#eab308", param: true, desc: "Rotates the qubit by angle θ around the Y axis. Great for preparing any real-valued probability." },
    RZ:   { kind: "single", label: "Rz", name: "Rotate Z", color: "#84cc16", param: true, desc: "Rotates the qubit by angle θ around the Z axis (changes phase only)." },
    CX:   { kind: "double", label: "CX", name: "CNOT", color: "#a78bfa", desc: "Controlled-NOT: flips the target qubit only when the control qubit is |1⟩. The entangling workhorse." },
    CZ:   { kind: "double", label: "CZ", name: "Controlled-Z", color: "#60a5fa", desc: "Adds a minus sign when both qubits are |1⟩. Symmetric — either qubit can be the control." },
    CP:   { kind: "double", label: "CP", name: "Controlled-Phase", color: "#818cf8", param: true, desc: "Adds a phase e^{iθ} when both qubits are |1⟩. Building block of the Quantum Fourier Transform." },
    SWAP: { kind: "double", label: "SW", name: "SWAP", color: "#34d399", desc: "Exchanges the states of two qubits." },
    M:    { kind: "measure", label: "M", name: "Measure", color: "#94a3b8", desc: "Measures the qubit: the superposition collapses to a definite 0 or 1." },
  };

  function zeroState(n) {
    const re = new Float64Array(1 << n), im = new Float64Array(1 << n);
    re[0] = 1;
    return { n, re, im };
  }
  function clone(s) { return { n: s.n, re: Float64Array.from(s.re), im: Float64Array.from(s.im) }; }

  function applySingle(s, q, m, ctrl = -1) {
    const bit = 1 << q, cb = ctrl >= 0 ? 1 << ctrl : 0;
    const { re, im } = s;
    for (let i = 0; i < re.length; i++) {
      if (i & bit) continue;
      if (cb && !(i & cb)) continue;
      const j = i | bit;
      const ar = re[i], ai = im[i], br = re[j], bi = im[j];
      re[i] = m[0][0] * ar - m[0][1] * ai + m[1][0] * br - m[1][1] * bi;
      im[i] = m[0][0] * ai + m[0][1] * ar + m[1][0] * bi + m[1][1] * br;
      re[j] = m[2][0] * ar - m[2][1] * ai + m[3][0] * br - m[3][1] * bi;
      im[j] = m[2][0] * ai + m[2][1] * ar + m[3][0] * bi + m[3][1] * br;
    }
  }
  function applySwap(s, a, b) {
    const ba = 1 << a, bb = 1 << b;
    for (let i = 0; i < s.re.length; i++) {
      if ((i & ba) && !(i & bb)) {
        const j = (i & ~ba) | bb;
        [s.re[i], s.re[j]] = [s.re[j], s.re[i]];
        [s.im[i], s.im[j]] = [s.im[j], s.im[i]];
      }
    }
  }

  function applyGate(s, g) {
    switch (g.type) {
      case "CX": applySingle(s, g.t, M.X(), g.q); break;
      case "CZ": applySingle(s, g.t, M.Z(), g.q); break;
      case "CP": { const th = g.theta ?? Math.PI / 2; applySingle(s, g.t, [[1, 0], [0, 0], [0, 0], [Math.cos(th), Math.sin(th)]], g.q); break; }
      case "SWAP": applySwap(s, g.q, g.t); break;
      case "M": break; // handled by sampler
      default: applySingle(s, g.q, M[g.type](g.theta ?? Math.PI / 2));
    }
  }

  // Measure qubit q in place: collapse & return 0/1
  function measureQubit(s, q, rnd = Math.random) {
    const bit = 1 << q;
    let p1 = 0;
    for (let i = 0; i < s.re.length; i++) if (i & bit) p1 += s.re[i] ** 2 + s.im[i] ** 2;
    const r = rnd() < p1 ? 1 : 0;
    const norm = Math.sqrt(r ? p1 : 1 - p1) || 1;
    for (let i = 0; i < s.re.length; i++) {
      if (((i & bit) ? 1 : 0) !== r) { s.re[i] = 0; s.im[i] = 0; }
      else { s.re[i] /= norm; s.im[i] /= norm; }
    }
    return r;
  }

  function columns(circuit) {
    const cols = [];
    for (const g of circuit.gates) (cols[g.col] = cols[g.col] || []).push(g);
    return cols;
  }

  // Returns array of states: [initial, after col 0, after col 1, ...]
  function run(circuit) {
    const s = zeroState(circuit.n);
    const snaps = [clone(s)];
    const cols = columns(circuit);
    const last = circuit.cols ?? cols.length;
    for (let c = 0; c < last; c++) {
      for (const g of cols[c] || []) applyGate(s, g);
      snaps.push(clone(s));
    }
    return snaps;
  }

  function probabilities(s) {
    const p = new Float64Array(s.re.length);
    for (let i = 0; i < p.length; i++) p[i] = s.re[i] ** 2 + s.im[i] ** 2;
    return p;
  }

  function label(i, n) { let s = ""; for (let q = 0; q < n; q++) s += (i >> q) & 1; return s; }

  // Bloch vector of qubit q (reduced density matrix). |r| < 1 ⇒ entangled with others.
  function bloch(s, q) {
    const bit = 1 << q;
    let p0 = 0, p1 = 0, cr = 0, ci = 0;
    for (let i = 0; i < s.re.length; i++) {
      if (i & bit) continue;
      const j = i | bit;
      p0 += s.re[i] ** 2 + s.im[i] ** 2;
      p1 += s.re[j] ** 2 + s.im[j] ** 2;
      // rho01 = a_i * conj(a_j)
      cr += s.re[i] * s.re[j] + s.im[i] * s.im[j];
      ci += s.im[i] * s.re[j] - s.re[i] * s.im[j];
    }
    const x = 2 * cr, y = -2 * ci, z = p0 - p1;
    return { x, y, z, purity: Math.sqrt(x * x + y * y + z * z), p1 };
  }

  // Shot sampler with optional noise (depolarizing per gate + readout flips)
  function sample(circuit, shots = 1024, noise = { gate: 0, readout: 0 }) {
    const n = circuit.n;
    const mGates = circuit.gates.filter((g) => g.type === "M");
    const measured = mGates.length ? [...new Set(mGates.map((g) => g.q))].sort((a, b) => a - b) : [...Array(n).keys()];
    const lastCol = Math.max(-1, ...circuit.gates.map((g) => g.col));
    const midCircuit = mGates.some((m) => circuit.gates.some((g) => g.col > m.col && (g.q === m.q || g.t === m.q)));
    const counts = {};
    const key = (bits) => measured.map((q) => bits[q]).join("");
    const flip = (b) => (noise.readout && Math.random() < noise.readout ? 1 - b : b);

    if (!noise.gate && !midCircuit) {
      const p = probabilities(run(circuit).at(-1));
      const cdf = []; let acc = 0;
      for (let i = 0; i < p.length; i++) { acc += p[i]; cdf.push(acc); }
      for (let k = 0; k < shots; k++) {
        const r = Math.random() * acc;
        let i = cdf.findIndex((c) => c >= r); if (i < 0) i = p.length - 1;
        const bits = []; for (let q = 0; q < n; q++) bits[q] = flip((i >> q) & 1);
        const kk = key(bits); counts[kk] = (counts[kk] || 0) + 1;
      }
      return { counts, measured, shots };
    }

    const cols = columns(circuit);
    const paulis = [M.X(), M.Y(), M.Z()];
    for (let k = 0; k < shots; k++) {
      const s = zeroState(n);
      const bits = Array(n).fill(null);
      for (let c = 0; c <= lastCol; c++) {
        for (const g of cols[c] || []) {
          if (g.type === "M") { bits[g.q] = measureQubit(s, g.q); continue; }
          applyGate(s, g);
          if (noise.gate) for (const q of g.t != null ? [g.q, g.t] : [g.q])
            if (Math.random() < noise.gate) applySingle(s, q, paulis[(Math.random() * 3) | 0]);
        }
      }
      for (const q of measured) if (bits[q] === null) bits[q] = measureQubit(s, q);
      for (const q of measured) bits[q] = flip(bits[q]);
      const kk = key(bits); counts[kk] = (counts[kk] || 0) + 1;
    }
    return { counts, measured, shots };
  }

  // ---------- Pretty printing ----------
  function fmtNum(v) {
    const a = Math.abs(v);
    const known = [[1, "1"], [S2, "1/√2"], [0.5, "1/2"], [S2 / 2, "1/(2√2)"], [0.25, "1/4"], [Math.sqrt(3) / 2, "√3/2"], [1 / Math.sqrt(3), "1/√3"]];
    for (const [k, s] of known) if (Math.abs(a - k) < 1e-6) return s;
    return a.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  }
  function fmtAmp(re, im) {
    if (Math.abs(im) < 1e-6) return (re < 0 ? "−" : "") + fmtNum(re);
    if (Math.abs(re) < 1e-6) return (im < 0 ? "−" : "") + (Math.abs(Math.abs(im) - 1) < 1e-6 ? "" : fmtNum(im)) + "i";
    return `(${re.toFixed(3)}${im < 0 ? " − " : " + "}${Math.abs(im).toFixed(3)}i)`;
  }
  function phaseSym(re, im, m) {
    const r = re / m, i = im / m;
    if (Math.abs(r - 1) < 1e-6) return "+";
    if (Math.abs(r + 1) < 1e-6) return "−";
    if (Math.abs(i - 1) < 1e-6) return "+i";
    if (Math.abs(i + 1) < 1e-6) return "−i";
    return null;
  }
  function dirac(s) {
    const terms = [];
    for (let i = 0; i < s.re.length; i++) {
      const m = Math.hypot(s.re[i], s.im[i]);
      if (m > 1e-6) terms.push({ i, m, re: s.re[i], im: s.im[i] });
    }
    const ket = (i) => `|${label(i, s.n)}⟩`;
    if (terms.length === 1) {
      const t = terms[0];
      const a = fmtAmp(t.re, t.im);
      return (a === "1" ? "" : a === "−1" ? "−" : a + " ") + ket(t.i);
    }
    const m0 = terms[0].m;
    const syms = terms.map((t) => (Math.abs(t.m - m0) < 1e-6 ? phaseSym(t.re, t.im, t.m) : null));
    if (syms.every((x) => x)) {
      let body = "";
      terms.forEach((t, k) => {
        const sy = syms[k];
        if (k === 0) body += (sy === "+" ? "" : sy === "+i" ? "i" : sy) + ket(t.i);
        else body += ` ${sy.startsWith("−") ? "−" : "+"} ${sy.includes("i") ? "i" : ""}${ket(t.i)}`;
      });
      return `${fmtNum(m0)} (${body})`;
    }
    return terms.map((t, k) => {
      const a = fmtAmp(t.re, t.im);
      const neg = a.startsWith("−");
      return (k === 0 ? (neg ? "−" : "") : neg ? " − " : " + ") + a.replace(/^−/, "") + ket(t.i);
    }).join("");
  }

  // Plain-English explanation of a gate in context
  function explainGate(g, before, after) {
    const q = `q${g.q}`, t = `q${g.t}`;
    const bA = bloch(after, g.q);
    switch (g.type) {
      case "H": return `<b>H on ${q}</b> — ${q} enters superposition (${Math.round((1 - bA.p1) * 100)}% |0⟩ / ${Math.round(bA.p1 * 100)}% |1⟩ if measured now).`;
      case "X": return `<b>X on ${q}</b> — flips ${q} like a classical NOT.`;
      case "Y": return `<b>Y on ${q}</b> — flips ${q} and adds a phase of i.`;
      case "Z": return `<b>Z on ${q}</b> — flips the phase of the |1⟩ part. Probabilities don't change, but interference will!`;
      case "S": return `<b>S on ${q}</b> — rotates ${q} a quarter-turn around Z (phase i).`;
      case "T": return `<b>T on ${q}</b> — rotates ${q} an eighth-turn around Z (phase e^{iπ/4}).`;
      case "RX": case "RY": case "RZ":
        return `<b>${GATES[g.type].label}(${fmtAngle(g.theta)}) on ${q}</b> — rotates ${q} by ${fmtAngle(g.theta)} around the ${g.type[1]} axis.`;
      case "CX": {
        const ent = bloch(after, g.t).purity < 0.99;
        return `<b>CNOT ${q}→${t}</b> — flips ${t} wherever ${q} is 1.${ent ? ` <span style="color:#f472b6">${q} and ${t} are now entangled! 🔗</span>` : ""}`;
      }
      case "CZ": return `<b>CZ ${q}·${t}</b> — adds a minus sign to the |11⟩ part.`;
      case "CP": return `<b>CP(${fmtAngle(g.theta)}) ${q}·${t}</b> — adds a phase of ${fmtAngle(g.theta)} to the part where both are 1.`;
      case "SWAP": return `<b>SWAP ${q}↔${t}</b> — the two qubits exchange states.`;
      case "M": return `<b>Measure ${q}</b> — reads ${q}: ${Math.round((1 - bA.p1) * 100)}% chance of 0, ${Math.round(bA.p1 * 100)}% chance of 1.`;
    }
    return "";
  }

  function fmtAngle(t) {
    const r = t / Math.PI;
    const known = { 1: "π", 0.5: "π/2", 0.25: "π/4", 0.75: "3π/4", 2: "2π", 1.5: "3π/2", "-0.5": "−π/2", "-1": "−π", "-0.25": "−π/4" };
    for (const k in known) if (Math.abs(r - Number(k)) < 1e-6) return known[k];
    return (t * 180 / Math.PI).toFixed(0) + "°";
  }

  // ---------- Example circuits ----------
  const g = (type, q, col, extra = {}) => ({ type, q, col, ...extra });
  const W1 = 2 * Math.asin(1 / Math.sqrt(3)); // puts 1/3 of the probability on q0 = 1
  const TEMPLATES = [
    { id: "coin", name: "Quantum Coin Flip", level: "basic", n: 1, desc: "One Hadamard = a perfectly fair quantum coin.", look: "Run 1024 shots: roughly half 0s and half 1s, different every time. That's true randomness.", gates: [g("H", 0, 0), g("M", 0, 1)] },
    { id: "minus", name: "Minus State |−⟩ (X·H)", level: "basic", n: 1, desc: "Same 50/50 odds as the coin, but with a minus sign: the arrow points to −X.", look: "The histogram looks exactly like the coin flip, but the Bloch arrow points the opposite way. Same odds, different phase.", gates: [g("X", 0, 0), g("H", 0, 1)] },
    { id: "plusi", name: "Plus-i State |+i⟩ (H·S)", level: "basic", n: 1, desc: "H makes a superposition, S turns its phase a quarter turn. The arrow points along +Y.", look: "Still 50/50 when measured, but watch the arrow swing from +X to +Y at step 2.", gates: [g("H", 0, 0), g("S", 0, 1)] },
    { id: "interference", name: "Interference (H·H)", level: "basic", n: 1, desc: "Two coin flips cancel out and you always get 0. Classical coins can't do this!", look: "Always 0. Step through it: after the first H it's 50/50, after the second the |1⟩ paths cancel out.", gates: [g("H", 0, 0), g("H", 0, 1), g("M", 0, 2)] },
    { id: "phase", name: "Phase Kick (H·Z·H)", level: "basic", n: 1, desc: "An invisible phase flip becomes a visible bit flip.", look: "Always 1. Z didn't change the odds at step 2, but the final H reveals it.", gates: [g("H", 0, 0), g("Z", 0, 1), g("H", 0, 2), g("M", 0, 3)] },
    { id: "bell", name: "Bell Pair Φ⁺ (Entanglement)", level: "basic", n: 2, desc: "H + CNOT links two qubits: results are always equal (00 or 11).", look: "Only 00 and 11, never 01 or 10. Both Bloch arrows shrink to the centre: neither qubit has a state of its own any more.", gates: [g("H", 0, 0), g("CX", 0, 1, { t: 1 }), g("M", 0, 2), g("M", 1, 2)] },
    { id: "phiminus", name: "Bell Pair Φ⁻", level: "intermediate", n: 2, desc: "Like Φ⁺ (always agree) but with a minus sign between 00 and 11.", look: "Same 50/50 split of 00 and 11 as Φ⁺. Open the State vector tab to see the minus sign.", gates: [g("X", 0, 0), g("H", 0, 1), g("CX", 0, 2, { t: 1 }), g("M", 0, 3), g("M", 1, 3)] },
    { id: "psi", name: "Bell Pair Ψ⁺ (Anti-correlated)", level: "intermediate", n: 2, desc: "Entangled qubits that always disagree: 01 or 10.", look: "Only 01 and 10: whatever one qubit says, the other says the opposite.", gates: [g("H", 0, 0), g("X", 1, 0), g("CX", 0, 1, { t: 1 }), g("M", 0, 2), g("M", 1, 2)] },
    { id: "psiminus", name: "Bell Pair Ψ⁻ (Singlet)", level: "intermediate", n: 2, desc: "The 'singlet': always opposite, whichever direction you measure in. The star of Bell tests.", look: "01 and 10 with a minus sign between them (see the State vector tab).", gates: [g("X", 0, 0), g("X", 1, 0), g("H", 0, 1), g("CX", 0, 2, { t: 1 }), g("M", 0, 3), g("M", 1, 3)] },
    { id: "superdense", name: "Superdense Coding (send 11)", level: "intermediate", n: 2, desc: "Send 2 classical bits by transmitting only 1 qubit.", look: "Always 11: the two bits Alice encoded with X and Z.", gates: [g("H", 0, 0), g("CX", 0, 1, { t: 1 }), g("X", 0, 2), g("Z", 0, 3), g("CX", 0, 4, { t: 1 }), g("H", 0, 5), g("M", 0, 6), g("M", 1, 6)] },
    { id: "deutsch", name: "Deutsch Algorithm", level: "intermediate", n: 2, desc: "Decides whether f(x) is constant or balanced with ONE query. Result 1 ⇒ balanced.", look: "q0 always reads 1, which means the hidden function is balanced. One question was enough.", gates: [g("X", 1, 0), g("H", 0, 1), g("H", 1, 1), g("CX", 0, 2, { t: 1 }), g("H", 0, 3), g("M", 0, 4)] },
    { id: "ghz", name: "GHZ State (3 qubits)", level: "intermediate", n: 3, desc: "Three-way entanglement: all 000 or all 111.", look: "Only 000 and 111. Read any one qubit and you know the other two.", gates: [g("H", 0, 0), g("CX", 0, 1, { t: 1 }), g("CX", 1, 2, { t: 2 }), g("M", 0, 3), g("M", 1, 3), g("M", 2, 3)] },
    { id: "w", name: "W State (3 qubits)", level: "intermediate", n: 3, desc: "Three qubits share exactly one '1': |100⟩, |010⟩ or |001⟩, each with probability ⅓.", look: "Exactly one qubit reads 1 in every shot: 100, 010 or 001, about ⅓ each. Steps 2–5 are a 'controlled rotation' built from Ry and CNOT.", gates: [g("RY", 0, 0, { theta: W1 }), g("X", 0, 1), g("RY", 1, 1, { theta: Math.PI / 4 }), g("CX", 0, 2, { t: 1 }), g("RY", 1, 3, { theta: -Math.PI / 4 }), g("CX", 0, 4, { t: 1 }), g("X", 0, 5), g("X", 2, 5), g("CX", 0, 6, { t: 2 }), g("CX", 1, 7, { t: 2 }), g("M", 0, 8), g("M", 1, 8), g("M", 2, 8)] },
    { id: "grover2", name: "Grover Search (find 11)", level: "advanced", n: 2, desc: "Finds the marked item among 4 in a single step — 100% success.", look: "11 with 100% probability after one Grover step.", gates: [g("H", 0, 0), g("H", 1, 0), g("CZ", 0, 1, { t: 1 }), g("H", 0, 2), g("H", 1, 2), g("X", 0, 3), g("X", 1, 3), g("CZ", 0, 4, { t: 1 }), g("X", 0, 5), g("X", 1, 5), g("H", 0, 6), g("H", 1, 6), g("M", 0, 7), g("M", 1, 7)] },
    { id: "teleport", name: "Quantum Teleportation", level: "advanced", n: 3, desc: "Moves q0's state (Ry(π/3)) onto q2 using entanglement. Check q2's Bloch sphere at the end!", look: "Compare q0's arrow at step 1 with q2's arrow at the last step. They match: the state has moved.", gates: [g("RY", 0, 0, { theta: Math.PI / 3 }), g("H", 1, 0), g("CX", 1, 1, { t: 2 }), g("CX", 0, 2, { t: 1 }), g("H", 0, 3), g("CX", 1, 4, { t: 2 }), g("CZ", 0, 5, { t: 2 })] },
    { id: "bv", name: "Bernstein–Vazirani (101)", level: "advanced", n: 4, desc: "Finds a hidden bit-string in one query. Reads 101 on q0–q2.", look: "q0–q2 read 101, the hidden string, every time.", gates: [g("X", 3, 0), g("H", 0, 1), g("H", 1, 1), g("H", 2, 1), g("H", 3, 1), g("CX", 0, 2, { t: 3 }), g("CX", 2, 3, { t: 3 }), g("H", 0, 4), g("H", 1, 4), g("H", 2, 4), g("M", 0, 5), g("M", 1, 5), g("M", 2, 5)] },
    { id: "qft", name: "QFT on |110⟩ (3 qubits)", level: "pro", n: 3, desc: "Quantum Fourier Transform — the engine inside Shor's algorithm. Watch the phases spin on the Bloch spheres.", look: "All 8 outcomes are equally likely. The answer is in the phases: open the State vector tab.", gates: [g("X", 0, 0), g("X", 1, 0), g("H", 0, 1), g("CP", 1, 2, { t: 0, theta: Math.PI / 2 }), g("CP", 2, 3, { t: 0, theta: Math.PI / 4 }), g("H", 1, 4), g("CP", 2, 5, { t: 1, theta: Math.PI / 2 }), g("H", 2, 6), g("SWAP", 0, 7, { t: 2 })] },
  ];

  const QSim = { GATES, TEMPLATES, zeroState, clone, applyGate, run, probabilities, label, bloch, sample, dirac, explainGate, fmtAngle, measureQubit, matrices: M };
  if (typeof module !== "undefined") module.exports = QSim;
  root.QSim = QSim;
})(typeof window !== "undefined" ? window : globalThis);
