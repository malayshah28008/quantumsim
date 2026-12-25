// ============================================================
//  Gamification: ranks (levels), badges, daily challenge,
//  level-up celebration and the XP chip in the nav.
//  Loaded on every page right after common.js.
// ============================================================
(function () {
  const { progress, toast, esc, auth } = QL;

  // ---------------- Ranks ----------------
  const RANKS = [
    [0, "Observer", "🔭"], [100, "Qubit Cadet", "🌱"], [250, "Superposer", "🌗"],
    [500, "Gate Apprentice", "🎛️"], [850, "Circuit Builder", "🧩"], [1300, "Entangler", "🔗"],
    [1900, "Interference Engineer", "🌊"], [2700, "Algorithm Architect", "🧠"],
    [3700, "Quantum Pro", "🏆"], [5000, "Quantum Master", "⚛️"],
  ];
  function level(xp) {
    let i = 0;
    while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++;
    const [min, name, icon] = RANKS[i];
    const nxt = RANKS[i + 1];
    return {
      n: i + 1, name, icon, min,
      next: nxt ? nxt[0] : null, nextName: nxt ? nxt[1] : null,
      pct: nxt ? Math.round(((xp - min) / (nxt[0] - min)) * 100) : 100,
    };
  }

  const XP_TABLE = [
    ["📘 Finish a lesson", 50], ["🧪 Complete a lab mission", 75], ["🛠️ Finish a tutorial", 30],
    ["📰 Read an article", 20], ["🧠 Perfect quiz score", 25], ["📅 Daily challenge (right)", 30],
    ["📅 Daily challenge (just trying)", 10], ["🧭 Finish the Start Here guide", 40],
  ];

  // ---------------- Badges ----------------
  const posts = () => window.QL_POSTS || [];
  const lessons = () => posts().filter((x) => x.type === "lesson");
  const levelDone = (p, lv) => { const ls = lessons().filter((l) => l.level === lv); return ls.length > 0 && ls.every((l) => p.completed[l.id]); };
  const MISSIONS = ["m-flip", "m-coin", "m-minus", "m-plusi", "m-bell", "m-disagree", "m-ghz", "m-w"];
  const f = (p) => p.flags || {};
  const BADGES = [
    { id: "observe", emoji: "👁️", name: "First Observation", desc: "Collapse a wave function on the welcome screen", test: (p) => (f(p).observed || 0) >= 1 },
    { id: "first", emoji: "🎉", name: "First Step", desc: "Complete your first lesson", test: (p) => lessons().some((l) => p.completed[l.id]) },
    { id: "basic", emoji: "🌱", name: "Quantum Sprout", desc: "Finish the Basic track", test: (p) => levelDone(p, "basic") },
    { id: "inter", emoji: "⚙️", name: "Gate Master", desc: "Finish the Intermediate track", test: (p) => levelDone(p, "intermediate") },
    { id: "adv", emoji: "🚀", name: "Algorithmist", desc: "Finish the Advanced track", test: (p) => levelDone(p, "advanced") },
    { id: "pro", emoji: "🏆", name: "Quantum Pro", desc: "Finish the Pro track", test: (p) => levelDone(p, "pro") },
    { id: "gates", emoji: "🎛️", name: "Gate Explorer", desc: "Try H, X, Y, Z, S and T in the Start Here playground", test: (p) => (f(p).gates || []).length >= 6 },
    { id: "ent", emoji: "🔗", name: "Entangler", desc: "Complete the Bell-pair lab mission", test: (p) => !!p.completed["m-bell"] },
    { id: "missions", emoji: "🎯", name: "Mission Complete", desc: "Finish all 8 lab missions", test: (p) => MISSIONS.every((m) => p.completed[m]) },
    { id: "states", emoji: "🧬", name: "State Collector", desc: "Explore all six entangled states (4 Bell states, GHZ, W)", test: (p) => (f(p).states || []).length >= 6 },
    { id: "cat", emoji: "🐱", name: "Cat Whisperer", desc: "Open Schrödinger's box 10 times", test: (p) => (f(p).cat || 0) >= 10 },
    { id: "slit", emoji: "🌊", name: "Wave Watcher", desc: "Fire 300 particles through the double slit", test: (p) => (f(p).slit || 0) >= 300 },
    { id: "reader", emoji: "📰", name: "Bookworm", desc: "Read 5 articles", test: (p) => posts().filter((x) => x.type === "article" && p.completed[x.id]).length >= 5 },
    { id: "quiz", emoji: "🧠", name: "Quiz Whiz", desc: "Ace 5 quizzes with a perfect score", test: (p) => Object.values(p.quiz || {}).filter((q) => q.perfect).length >= 5 },
    { id: "daily", emoji: "📅", name: "Daily Devotee", desc: "Answer 5 daily challenges", test: (p) => Object.keys(p.daily || {}).length >= 5 },
    { id: "builder", emoji: "💾", name: "Archivist", desc: "Save 3 circuits", test: (p) => (p.circuits || []).length >= 3 },
    { id: "streak", emoji: "🔥", name: "On Fire", desc: "Reach a 3-day streak", test: (p) => p.streak && p.streak.count >= 3 },
    { id: "week", emoji: "🗓️", name: "Week Warrior", desc: "Reach a 7-day streak", test: (p) => p.streak && p.streak.count >= 7 },
    { id: "lv5", emoji: "⭐", name: "Rising Star", desc: "Reach Level 5 (Circuit Builder)", test: (p) => p.xp >= RANKS[4][0] },
    { id: "xp", emoji: "⚡", name: "1K Club", desc: "Earn 1,000 XP", test: (p) => p.xp >= 1000 },
  ];
  const earned = (p) => BADGES.filter((b) => b.test(p));

  // ---------------- Daily challenge ----------------
  const DAILY = [
    { q: "What does the X gate do to |0⟩?", o: ["Leaves it as |0⟩", "Turns it into |1⟩", "Makes a 50/50 superposition", "Measures it"], a: 1, why: "X is the quantum NOT gate: it flips 0 ↔ 1." },
    { q: "Which gate turns |0⟩ into the equal superposition |+⟩?", o: ["X", "Z", "H", "S"], a: 2, why: "The Hadamard gate H is the 'superposition maker'." },
    { q: "A qubit is in |+⟩. What is the chance of measuring 0?", o: ["0%", "25%", "50%", "100%"], a: 2, why: "|+⟩ = (|0⟩ + |1⟩)/√2, and (1/√2)² = ½." },
    { q: "Applying H twice to |0⟩ gives…", o: ["|0⟩: H undoes itself", "|1⟩", "A random result", "|+⟩"], a: 0, why: "The two |1⟩ paths cancel out (interference), so H·H = do nothing." },
    { q: "What does the S gate do?", o: ["Flips 0 and 1", "Adds a quarter-turn (90°) of phase to |1⟩", "Measures the qubit", "Swaps two qubits"], a: 1, why: "S multiplies the |1⟩ part by i: a 90° turn around the Z axis." },
    { q: "How many S gates make one Z gate?", o: ["1", "2", "4", "8"], a: 1, why: "Two quarter turns (90° + 90°) make a half turn (180°), which is Z." },
    { q: "How many T gates make one S gate?", o: ["2", "3", "4", "8"], a: 0, why: "T is a 45° phase turn; 45° + 45° = 90° = S." },
    { q: "In Schrödinger's cat story, what plays the role of a measurement?", o: ["Closing the box", "Opening the box and looking", "Waiting an hour", "Choosing the cat"], a: 1, why: "Opening the box forces one definite outcome. (Strictly, the Geiger counter already 'measures' the atom. That's decoherence.)" },
    { q: "You measure a Φ⁺ Bell pair many times. Which results appear?", o: ["Only 00 and 11", "Only 01 and 10", "All four equally", "Only 00"], a: 0, why: "Φ⁺ = (|00⟩ + |11⟩)/√2: the qubits always agree." },
    { q: "Which two gates make a Bell pair from |00⟩?", o: ["X then Z", "H then CNOT", "S then T", "Two H gates"], a: 1, why: "H makes q0 a superposition, then CNOT copies that 'choice' onto q1 as entanglement." },
    { q: "The 3-qubit W state gives which results?", o: ["000 or 111", "100, 010 or 001", "Any of the 8", "Only 111"], a: 1, why: "In a W state exactly one qubit is 1, and each choice has probability ⅓." },
    { q: "Lose one qubit of a GHZ state. The remaining two are…", o: ["Still entangled", "No longer entangled", "Destroyed", "Copied"], a: 1, why: "GHZ is all-or-nothing. A W state keeps the other two entangled, which makes it more robust." },
    { q: "Where is |1⟩ on the Bloch sphere?", o: ["North pole", "South pole", "On the equator", "At the centre"], a: 1, why: "|0⟩ is the north pole and |1⟩ the south pole." },
    { q: "Where do |+⟩ and |−⟩ live on the Bloch sphere?", o: ["At the poles", "On the equator", "At the centre", "Outside the sphere"], a: 1, why: "All 50/50 states sit on the equator: |+⟩ at +X, |−⟩ at −X." },
    { q: "Why is milk stirred into coffee a good picture of decoherence?", o: ["Milk is a quantum particle", "Once spread out, the information can't be gathered back", "Coffee measures milk", "Stirring backwards un-mixes it"], a: 1, why: "A qubit's superposition leaks into its surroundings the same way, and it can't be un-stirred." },
    { q: "The amplitude of |1⟩ is 0.6. What's the probability of measuring 1?", o: ["0.6", "0.36", "0.4", "0.064"], a: 1, why: "Probability = |amplitude|² = 0.6² = 0.36." },
    { q: "CNOT with q0 as control acts on |10⟩ (q0 = 1, q1 = 0). Result?", o: ["|10⟩", "|11⟩", "|00⟩", "|01⟩"], a: 1, why: "The control is 1, so the target flips: |10⟩ → |11⟩." },
    { q: "Can entanglement send messages faster than light?", o: ["Yes, instantly", "No, each side alone only sees random results", "Only with 3 qubits", "Only in space"], a: 1, why: "The correlations only show up when the two sides compare notes over a normal channel." },
    { q: "Why can't you copy an unknown qubit?", o: ["It's too small", "The no-cloning theorem forbids it", "Copiers are too slow", "You can, with CNOT"], a: 1, why: "Quantum mechanics forbids perfect copies of unknown states, which is great for quantum cryptography." },
    { q: "Which gate is the 'phase flip' that swaps |+⟩ and |−⟩?", o: ["X", "Z", "H", "M"], a: 1, why: "Z leaves |0⟩ alone and puts a minus sign on |1⟩." },
    { q: "What happens to a superposition when you measure it?", o: ["Nothing", "It collapses to one definite result", "It doubles", "It speeds up"], a: 1, why: "Measurement gives a single outcome, and the qubit stays in that state afterwards." },
    { q: "Double slit: what happens if you detect which slit each particle uses?", o: ["Stripes get sharper", "The interference stripes disappear", "The particles stop", "Nothing changes"], a: 1, why: "Which-path information destroys interference, leaving two plain bands." },
    { q: "How many amplitudes describe the state of 10 qubits?", o: ["10", "20", "100", "1,024"], a: 3, why: "n qubits need 2ⁿ amplitudes, and 2¹⁰ = 1,024. That's why quantum is hard to simulate." },
    { q: "Grover's algorithm searches N items in roughly how many steps?", o: ["N", "N/2", "√N", "1"], a: 2, why: "About (π/4)·√N steps, a quadratic speed-up." },
    { q: "Which quantum algorithm threatens today's RSA encryption?", o: ["Grover's", "Shor's", "Deutsch's", "Dijkstra's"], a: 1, why: "Shor's algorithm factors large numbers efficiently on a big enough quantum computer." },
    { q: "In this lab, the label |10⟩ means…", o: ["q0 = 1 and q1 = 0", "q0 = 0 and q1 = 1", "The number ten", "Both qubits are 1"], a: 0, why: "Labels are read left to right starting with q0." },
    { q: "What does H do to |1⟩?", o: ["Makes |+⟩", "Makes |−⟩", "Makes |0⟩", "Nothing"], a: 1, why: "H|1⟩ = (|0⟩ − |1⟩)/√2 = |−⟩." },
    { q: "The Ψ⁻ 'singlet' Bell state always gives…", o: ["Matching results", "Opposite results", "Unrelated random results", "Only zeros"], a: 1, why: "Ψ⁻ = (|01⟩ − |10⟩)/√2 is anti-correlated in every measurement direction." },
    { q: "Best description of a qubit before measurement?", o: ["Secretly 0 or 1, we just don't know", "A combination of 0 and 1 with amplitudes that can interfere", "Always exactly 0.5", "A tiny spinning ball"], a: 1, why: "Hidden-value theories can't explain interference or Bell-test results." },
    { q: "The 2022 Nobel Prize in Physics went to experiments with entangled photons by…", o: ["Einstein, Bohr & Planck", "Aspect, Clauser & Zeilinger", "Feynman, Shor & Grover", "Curie, Dirac & Pauli"], a: 1, why: "Their Bell tests showed nature really is 'spooky': no local hidden variables." },
  ];
  const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  function daily() {
    const d = new Date();
    const dayNum = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
    const key = todayKey();
    return { key, q: DAILY[dayNum % DAILY.length], answer: (progress.get().daily || {})[key] || null };
  }
  function answerDaily(j) {
    const { key, q, answer } = daily();
    if (answer) return answer;
    const ok = j === q.a;
    progress.mutate((p) => { p.daily = p.daily || {}; p.daily[key] = { j, ok }; p.xp += ok ? 30 : 10; });
    return { j, ok };
  }

  // Update a per-user counter or set in progress.flags (used by widgets)
  function flag(name, fn) {
    return progress.mutate((p) => { p.flags = p.flags || {}; p.flags[name] = fn(p.flags[name]); });
  }
  const addToSet = (v) => (arr) => { arr = arr || []; return arr.includes(v) ? arr : arr.concat(v); };
  const inc = (n = 1) => (v) => (v || 0) + n;

  // ---------------- Reactions to progress ----------------
  QL.onProgress = function (before, after) {
    const gained = after.xp - before.xp;
    const lb = level(before.xp), la = level(after.xp);
    const had = new Set(earned(before).map((b) => b.id));
    const fresh = earned(after).filter((b) => !had.has(b.id));
    renderXpChip(gained > 0);
    if (gained > 0) xpPop(gained);
    fresh.forEach((b, i) => setTimeout(() => toast(`🏅 Badge unlocked: <b>${b.emoji} ${esc(b.name)}</b>`, "success", 4200), 350 + i * 450));
    if (la.n > lb.n) setTimeout(() => celebrate(la), 250);
  };

  function xpPop(n) {
    const chip = document.querySelector(".xp-chip");
    const pop = document.createElement("div");
    pop.className = "xp-pop";
    pop.textContent = `+${n} XP`;
    if (chip) {
      const r = chip.getBoundingClientRect();
      pop.style.left = r.left + r.width / 2 + "px";
      pop.style.top = r.bottom + 4 + "px";
    } else { pop.style.right = "24px"; pop.style.top = "76px"; }
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1400);
  }

  function celebrate(lv) {
    document.querySelector(".lvlup")?.remove();
    const el = document.createElement("div");
    el.className = "lvlup";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Level up");
    el.innerHTML = `<canvas></canvas>
      <div class="lvlup-card">
        <div class="lvlup-kicker">LEVEL UP!</div>
        <div class="lvlup-icon">${lv.icon}</div>
        <h2>Level ${lv.n} · ${esc(lv.name)}</h2>
        <p class="muted">${lv.next ? `Next rank: <b>${esc(lv.nextName)}</b> at ${lv.next.toLocaleString()} XP` : "You've reached the top rank. Legendary!"}</p>
        <button class="btn btn-primary mt-2">Keep going →</button>
      </div>`;
    document.body.appendChild(el);
    const close = () => el.remove();
    el.querySelector("button").onclick = close;
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
    el.querySelector("button").focus();
    confetti(el.querySelector("canvas"));
  }

  function confetti(c) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const colors = ["#7c5cff", "#22d3ee", "#f472b6", "#34d399", "#fbbf24"];
    const ps = Array.from({ length: 160 }, () => ({
      x: c.width / 2 + (Math.random() - 0.5) * 120, y: c.height * 0.45,
      vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 10,
      r: 3 + Math.random() * 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3,
      col: colors[(Math.random() * colors.length) | 0],
    }));
    const t0 = performance.now();
    (function frame(t) {
      if (!c.isConnected || t - t0 > 3200) return;
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of ps) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      }
      requestAnimationFrame(frame);
    })(t0);
  }

  // ---------------- UI pieces ----------------
  function renderXpChip(bump) {
    const el = document.getElementById("xpChip");
    if (!el) return;
    const p = progress.get();
    if (!auth.getUser() && !p.xp) { el.innerHTML = ""; return; }
    const lv = level(p.xp);
    const alive = p.streak && [new Date().toDateString(), new Date(Date.now() - 864e5).toDateString()].includes(p.streak.last);
    el.innerHTML = `<a class="xp-chip${bump ? " bump" : ""}" href="${auth.getUser() ? "dashboard.html" : "learn.html"}"
        title="Level ${lv.n} · ${esc(lv.name)}${lv.next ? ` · ${lv.next - p.xp} XP to ${esc(lv.nextName)}` : ""}">
      <span class="xp-lv">${lv.icon} Lv ${lv.n}</span>
      <span class="xp-bar"><i style="width:${lv.pct}%"></i></span>
      <span class="xp-num">${p.xp.toLocaleString()} XP</span>
      ${alive && p.streak.count ? `<span class="xp-streak" title="Day streak">🔥${p.streak.count}</span>` : ""}
    </a>`;
  }
  QL.renderXpChip = renderXpChip;

  function renderRank(el) {
    if (!el) return;
    const p = progress.get();
    const lv = level(p.xp);
    el.innerHTML = `
      <div class="rank-card">
        <div class="rank-ico">${lv.icon}</div>
        <div class="rank-main">
          <div class="muted small">Your rank</div>
          <h3>Level ${lv.n} · ${esc(lv.name)}</h3>
          <div class="progress mt-1"><div style="width:${lv.pct}%"></div></div>
          <div class="flex between small muted mt-1"><span>${p.xp.toLocaleString()} XP</span>
            <span>${lv.next ? `${(lv.next - p.xp).toLocaleString()} XP to <b>${esc(lv.nextName)}</b>` : "Top rank reached"}</span></div>
        </div>
      </div>
      <details class="rank-ladder">
        <summary>All 10 ranks &amp; how to earn XP</summary>
        <div class="ladder-grid">
          <ol class="ladder">${RANKS.map(([min, name, icon], i) => `<li class="${p.xp >= min ? "got" : ""}${i + 1 === lv.n ? " now" : ""}"><span>${icon}</span> <b>Lv ${i + 1}</b> ${esc(name)} <em>${min.toLocaleString()} XP</em></li>`).join("")}</ol>
          <ul class="xp-table">${XP_TABLE.map(([t, n]) => `<li><span>${t}</span><b>+${n}</b></li>`).join("")}</ul>
        </div>
      </details>`;
  }

  function renderDaily(el) {
    if (!el) return;
    const { q, answer } = daily();
    const total = Object.keys(progress.get().daily || {}).length;
    el.innerHTML = `
      <div class="daily-card">
        <div class="flex between items-center wrap gap-1">
          <b>📅 Daily challenge</b>
          <span class="tag ${answer ? (answer.ok ? "tag-basic" : "") : "tag-pro"}">${answer ? (answer.ok ? "✓ Solved" : "Answered") : "+30 XP"}</span>
        </div>
        <p class="daily-q">${esc(q.q)}</p>
        <div class="daily-opts">${q.o.map((o, j) => {
          let cls = "";
          if (answer) cls = j === q.a ? "right" : j === answer.j ? "wrong" : "dim";
          return `<button class="daily-opt ${cls}" data-j="${j}" ${answer ? "disabled" : ""}>${esc(o)}</button>`;
        }).join("")}</div>
        ${answer ? `<div class="daily-res ${answer.ok ? "ok" : "no"}">${answer.ok ? "🎉 Correct! +30 XP." : "Not quite, but +10 XP for trying."} ${esc(q.why)}
          <div class="muted small mt-1">New question tomorrow · ${total} answered so far</div></div>` : ""}
      </div>`;
    el.querySelectorAll(".daily-opt").forEach((b) => (b.onclick = () => { answerDaily(+b.dataset.j); renderDaily(el); el.dispatchEvent(new CustomEvent("daily-answered", { bubbles: true })); }));
  }

  function renderBadges(el) {
    if (!el) return;
    const p = progress.get();
    el.innerHTML = BADGES.map((b) => `<div class="badge ${b.test(p) ? "earned" : "locked"}" title="${esc(b.desc)}"><span class="b-ico">${b.emoji}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`).join("");
  }

  QL.game = { RANKS, level, BADGES, MISSIONS, earned, DAILY, daily, answerDaily, flag, addToSet, inc, celebrate, renderRank, renderDaily, renderBadges, XP_TABLE };
  window.QL_BADGES = BADGES; // backwards compatibility
})();
