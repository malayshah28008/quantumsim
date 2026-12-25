// ============================================================
//  Virtual Lab — circuit editor, live simulation & visualisation
// ============================================================
(function () {
  const { GATES, TEMPLATES } = QSim;
  const CELL = 58, LBL = 78, MINCOLS = 12;
  const $ = (id) => document.getElementById(id);
  const esc = QL.esc;

  let circuit = { n: 2, gates: [] };
  let ncols = MINCOLS;
  let selectedId = null;
  let armed = null;
  let step = null;            // null = show the end of the circuit
  let history = [], future = [];
  let noise = { gate: 0, readout: 0 };
  let shots = null, histMode = "prob";
  let spheres = [];
  let playTimer = null;
  let nextId = 1;
  // Id of the example the circuit was loaded from, until the user edits it.
  // Missions ignore unedited examples so loading a template doesn't "solve" them.
  let fromTemplate = QL.LS.get("ql_lab_tpl", null);

  const maxQubits = () => (QL.isPro() ? QL.config.proMaxQubits : QL.config.freeMaxQubits);
  const span = (g) => (g.t != null ? [Math.min(g.q, g.t), Math.max(g.q, g.t)] : [g.q, g.q]);
  const lastUsedCol = () => circuit.gates.reduce((m, g) => Math.max(m, g.col + 1), 0);
  const withIds = (gates) => gates.map((g) => ({ ...g, id: nextId++ }));

  // ---------------- Persistence / sharing ----------------
  const encode = (c) => btoa(unescape(encodeURIComponent(JSON.stringify({ n: c.n, g: c.gates.map((g) => [g.type, g.q, g.col, g.t ?? null, g.theta ?? null]) }))));
  function decode(str) {
    const o = JSON.parse(decodeURIComponent(escape(atob(str))));
    return { n: o.n, gates: o.g.map(([type, q, col, t, theta]) => { const g = { type, q, col }; if (t != null) g.t = t; if (theta != null) g.theta = theta; return g; }) };
  }
  function persist() { QL.LS.set("ql_lab_current", encode(circuit)); QL.LS.set("ql_lab_tpl", fromTemplate); }

  function loadInitial() {
    const h = location.hash;
    try {
      if (h.startsWith("#c=")) return decode(decodeURIComponent(h.slice(3)));
      if (h.startsWith("#t=")) {
        const t = TEMPLATES.find((x) => x.id === h.slice(3));
        if (t) return { n: t.n, gates: t.gates.map((g) => ({ ...g })) };
      }
      const saved = QL.LS.get("ql_lab_current", null);
      if (saved) return decode(saved);
    } catch (e) { console.warn("Could not load circuit", e); }
    return { n: 2, gates: [] };
  }

  // ---------------- History ----------------
  function snapshot() { return JSON.stringify({ c: circuit, t: fromTemplate }); }
  function restore(str) { const o = JSON.parse(str); circuit = o.c; fromTemplate = o.t; }
  function commit(mutator, templateId = null) {
    history.push(snapshot());
    if (history.length > 100) history.shift();
    future = [];
    mutator();
    fromTemplate = templateId;
    shots = null;
    if (histMode === "shots") setHistMode("prob");
    step = null;
    persist();
    render();
  }
  function undo() { if (!history.length) return; future.push(snapshot()); restore(history.pop()); shots = null; persist(); render(); }
  function redo() { if (!future.length) return; history.push(snapshot()); restore(future.pop()); shots = null; persist(); render(); }

  // ---------------- Placement ----------------
  function occupied(col, lo, hi, ignoreId) {
    return circuit.gates.some((g) => {
      if (g.col !== col || g.id === ignoreId) return false;
      const [a, b] = span(g);
      return !(b < lo || a > hi);
    });
  }
  function freeCol(col, lo, hi, ignoreId) {
    while (occupied(col, lo, hi, ignoreId)) col++;
    return col;
  }

  function placeNew(type, q, col) {
    if (circuit.n > maxQubits()) { upgradeModal(`This circuit uses ${circuit.n} qubits. Upgrade to Pro to edit it.`); return; }
    const def = GATES[type];
    const g = { id: nextId++, type, q, col };
    if (def.kind === "double") {
      if (circuit.n < 2) { QL.toast("Two-qubit gates need at least 2 qubits — add one with the + button.", "error"); return; }
      g.t = q + 1 < circuit.n ? q + 1 : q - 1;
    }
    if (def.param) g.theta = Math.PI / 2;
    const [lo, hi] = span(g);
    g.col = freeCol(col, lo, hi);
    commit(() => circuit.gates.push(g));
    selectedId = g.id;
    render();
  }

  function moveGate(id, q, col) {
    if (circuit.n > maxQubits()) { upgradeModal(`This circuit uses ${circuit.n} qubits. Upgrade to Pro to edit it.`); return; }
    const g0 = circuit.gates.find((g) => g.id === id);
    if (!g0) return;
    const g = { ...g0, q };
    if (g0.t != null) {
      let t = q + (g0.t - g0.q);
      if (t < 0 || t >= circuit.n) t = q + 1 < circuit.n ? q + 1 : q - 1;
      g.t = t;
    }
    const [lo, hi] = span(g);
    g.col = freeCol(col, lo, hi, id);
    commit(() => Object.assign(g0, g));
  }

  function removeGate(id) {
    commit(() => (circuit.gates = circuit.gates.filter((g) => g.id !== id)));
    if (selectedId === id) selectedId = null;
    render();
  }

  // ---------------- Palette ----------------
  function renderPalette() {
    const groups = [
      ["Superposition & flips", ["H", "X", "Y", "Z"]],
      ["Phase", ["S", "T"]],
      ["Rotations", ["RX", "RY", "RZ"]],
      ["Multi-qubit", ["CX", "CZ", "CP", "SWAP"]],
      ["Read out", ["M"]],
    ];
    $("palette").innerHTML = groups.map(([name, list]) => `
      <div class="palette-group"><h5>${name}</h5><div class="palette">
        ${list.map((t) => `<div class="pgate ${armed === t ? "armed" : ""}" draggable="true" data-type="${t}" style="background:${GATES[t].color}" title="${esc(GATES[t].name + " — " + GATES[t].desc)}">${GATES[t].label}</div>`).join("")}
      </div></div>`).join("");
    $("palette").querySelectorAll(".pgate").forEach((el) => {
      el.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", "new:" + el.dataset.type); e.dataTransfer.effectAllowed = "copy"; });
      el.addEventListener("click", () => {
        armed = armed === el.dataset.type ? null : el.dataset.type;
        renderPalette(); renderBoard();
        if (armed) QL.toast(`<b>${GATES[armed].name}</b> selected — now tap a spot on a wire.`, "info", 2200);
        showInspectorFor(armed ? { type: armed, preview: true } : null);
      });
    });
  }

  // ---------------- Board ----------------
  function renderBoard() {
    const n = circuit.n;
    ncols = Math.max(MINCOLS, lastUsedCol() + 2);
    const board = $("board");
    const W = LBL + ncols * CELL + 10, H = n * CELL + 22;
    board.style.width = W + "px"; board.style.height = H + "px";
    let html = "";
    for (let c = 0; c < ncols; c++) html += `<div class="col-num" data-col="${c}" style="left:${LBL + c * CELL}px;top:${n * CELL + 4}px;width:${CELL}px" title="Jump to step ${c + 1}">${c + 1}</div>`;
    for (let q = 0; q < n; q++) {
      const y = q * CELL + CELL / 2;
      html += `<div class="q-label" style="top:${q * CELL}px;height:${CELL}px"><b>q${q}</b> |0⟩</div>`;
      html += `<div class="wire" style="left:${LBL - 8}px;top:${y - 1}px;width:${ncols * CELL + 8}px"></div>`;
      for (let c = 0; c < ncols; c++)
        html += `<div class="cell ${armed ? "armable" : ""}" data-q="${q}" data-c="${c}" style="left:${LBL + c * CELL + 3}px;top:${q * CELL + 3}px;width:${CELL - 6}px;height:${CELL - 6}px"></div>`;
    }
    const S = CELL - 14; // gate size
    const pos = (q, c, s = S) => `left:${LBL + c * CELL + (CELL - s) / 2}px;top:${q * CELL + (CELL - s) / 2}px;width:${s}px;height:${s}px`;
    for (const g of circuit.gates) {
      const d = GATES[g.type], sel = g.id === selectedId ? "sel" : "";
      const common = `data-id="${g.id}" draggable="true" title="${esc(d.name)}"`;
      if (d.kind === "double") {
        const [lo, hi] = span(g);
        const x = LBL + g.col * CELL + CELL / 2 - 1.25;
        html += `<div class="connector" style="left:${x}px;top:${lo * CELL + CELL / 2}px;height:${(hi - lo) * CELL}px;background:${d.color}"></div>`;
        const dot = (q) => `<div class="gate-el dot ${sel}" ${common} style="${pos(q, g.col, 16)};background:${d.color}"></div>`;
        if (g.type === "CX") {
          html += dot(g.q);
          html += `<div class="gate-el target ${sel}" ${common} style="${pos(g.t, g.col, 34)};border-color:${d.color};color:${d.color}">+</div>`;
        } else if (g.type === "CZ") {
          html += dot(g.q) + dot(g.t);
        } else if (g.type === "CP") {
          html += dot(g.q);
          html += `<div class="gate-el ${sel}" ${common} style="${pos(g.t, g.col)};background:${d.color}">P<small>${QSim.fmtAngle(g.theta)}</small></div>`;
        } else if (g.type === "SWAP") {
          for (const q of [g.q, g.t]) html += `<div class="gate-el swapx ${sel}" ${common} style="${pos(q, g.col, 30)};color:${d.color}">✕</div>`;
        }
      } else if (g.type === "M") {
        html += `<div class="gate-el ${sel}" ${common} style="${pos(g.q, g.col)};background:#334155;border:1px solid #64748b"><svg width="24" height="18" viewBox="0 0 24 18"><path d="M3 15 A9 9 0 0 1 21 15" fill="none" stroke="#e2e8f0" stroke-width="2"/><line x1="12" y1="15" x2="18" y2="5" stroke="#e2e8f0" stroke-width="2"/></svg></div>`;
      } else {
        html += `<div class="gate-el ${sel}" ${common} style="${pos(g.q, g.col)};background:${d.color}">${d.label}${d.param ? `<small>${QSim.fmtAngle(g.theta)}</small>` : ""}</div>`;
      }
    }
    // playhead & dimming of future columns while stepping
    const total = lastUsedCol();
    const cur = step == null ? total : step;
    if (step != null && step < total) html += `<div class="dim-col" style="left:${LBL + step * CELL}px;top:0;width:${(total - step) * CELL}px;height:${n * CELL}px"></div>`;
    html += `<div class="playhead" style="left:${LBL + cur * CELL - 1}px;height:${n * CELL + 6}px"></div>`;
    board.innerHTML = html;

    // events
    board.querySelectorAll(".cell").forEach((cell) => {
      const q = +cell.dataset.q, c = +cell.dataset.c;
      cell.addEventListener("dragover", (e) => { e.preventDefault(); cell.classList.add("drop-hover"); });
      cell.addEventListener("dragleave", () => cell.classList.remove("drop-hover"));
      cell.addEventListener("drop", (e) => {
        e.preventDefault();
        cell.classList.remove("drop-hover");
        const data = e.dataTransfer.getData("text/plain");
        if (data.startsWith("new:")) placeNew(data.slice(4), q, c);
        else if (data.startsWith("move:")) moveGate(+data.slice(5), q, c);
      });
      cell.addEventListener("click", () => {
        if (armed) placeNew(armed, q, c);
        else if (selectedId) { selectedId = null; render(); }
      });
    });
    board.querySelectorAll(".gate-el").forEach((el) => {
      const id = +el.dataset.id;
      el.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", "move:" + id); e.dataTransfer.effectAllowed = "move"; });
      el.addEventListener("click", (e) => { e.stopPropagation(); selectedId = id; armed = null; renderPalette(); render(); });
      el.addEventListener("dblclick", (e) => { e.stopPropagation(); removeGate(id); });
    });
    board.querySelectorAll(".col-num").forEach((el) => el.addEventListener("click", () => setStep(Math.min(+el.dataset.col + 1, lastUsedCol()))));
  }

  // ---------------- Inspector ----------------
  function showInspectorFor(g) {
    const box = $("inspector");
    if (!g) {
      box.innerHTML = `<div class="panel-title">Inspector</div><p class="muted" style="font-size:.86rem">Click any gate on the circuit to see what it does and adjust it.</p>`;
      return;
    }
    const d = GATES[g.type];
    let html = `<div class="panel-title">Inspector</div>
      <div class="flex items-center gap-1 mb-1"><div class="pgate" style="width:34px;background:${d.color};cursor:default;font-size:.8rem">${d.label}</div><h4>${d.name}</h4></div>
      <p>${d.desc}</p>`;
    if (g.preview) { box.innerHTML = html + `<p class="muted">Tap a spot on any wire to place it.</p>`; return; }
    if (d.param) {
      html += `<div class="form-group"><label>Angle θ = <b id="angV">${QSim.fmtAngle(g.theta)}</b></label>
        <input type="range" id="angR" min="-180" max="180" step="15" value="${Math.round(g.theta * 180 / Math.PI)}" />
        <div class="flex gap-1 mt-1 wrap">${[["π/4", 45], ["π/2", 90], ["π", 180], ["−π/2", -90]].map(([l, v]) => `<button class="btn btn-sm" data-ang="${v}">${l}</button>`).join("")}</div></div>`;
    }
    if (d.kind === "double") {
      const opts = [...Array(circuit.n).keys()].filter((q) => q !== g.q).map((q) => `<option value="${q}" ${q === g.t ? "selected" : ""}>q${q}</option>`).join("");
      html += `<div class="form-group"><label>${g.type === "SWAP" ? "Second qubit" : "Target qubit"} (control: q${g.q})</label><select class="input" id="tgtSel">${opts}</select></div>`;
      if (g.type === "CX") html += `<button class="btn btn-sm btn-block mb-1" id="flipCT">⇅ Swap control & target</button>`;
    }
    html += `<button class="btn btn-sm btn-danger btn-block" id="delGate">Delete gate</button>`;
    box.innerHTML = html;

    const ang = $("angR");
    if (ang) {
      const apply = (deg) => {
        const theta = (deg * Math.PI) / 180;
        commit(() => { const x = circuit.gates.find((z) => z.id === g.id); if (x) x.theta = theta; });
      };
      ang.addEventListener("input", () => { $("angV").textContent = QSim.fmtAngle((ang.value * Math.PI) / 180); });
      ang.addEventListener("change", () => apply(+ang.value));
      box.querySelectorAll("[data-ang]").forEach((b) => b.addEventListener("click", () => apply(+b.dataset.ang)));
    }
    $("tgtSel")?.addEventListener("change", (e) => {
      const t = +e.target.value;
      commit(() => {
        const x = circuit.gates.find((z) => z.id === g.id);
        x.t = t;
        const [lo, hi] = span(x);
        x.col = freeCol(x.col, lo, hi, x.id);
      });
    });
    $("flipCT")?.addEventListener("click", () => commit(() => { const x = circuit.gates.find((z) => z.id === g.id); [x.q, x.t] = [x.t, x.q]; }));
    $("delGate").addEventListener("click", () => removeGate(g.id));
  }

  // ---------------- Simulation & panels ----------------
  let snaps = [];
  function currentState() {
    const total = lastUsedCol();
    return snaps[step == null ? total : Math.min(step, total)];
  }

  function measuredQubits() {
    const m = [...new Set(circuit.gates.filter((g) => g.type === "M").map((g) => g.q))].sort((a, b) => a - b);
    return m.length ? m : [...Array(circuit.n).keys()];
  }

  function renderHist() {
    const measured = measuredQubits();
    let data;
    if (histMode === "shots" && shots) {
      const keys = allKeys(measured.length);
      data = keys.map((k) => ({ k, v: (shots.counts[k] || 0) / shots.shots, raw: shots.counts[k] || 0 }));
    } else {
      const st = currentState();
      const p = QSim.probabilities(st);
      const agg = {};
      for (let i = 0; i < p.length; i++) {
        const k = measured.map((q) => (i >> q) & 1).join("");
        agg[k] = (agg[k] || 0) + p[i];
      }
      data = allKeys(measured.length).map((k) => ({ k, v: agg[k] || 0 }));
    }
    if ($("hideZeros").checked) data = data.filter((d) => d.v > 1e-6);
    const rot = data.length > 10;
    const grid = [0.25, 0.5, 0.75, 1].map((v) => `<div class="hist-grid" style="bottom:${v * 100}%"><span>${v * 100}%</span></div>`).join("");
    $("hist").innerHTML = `
      <div class="muted" style="font-size:.78rem;margin-bottom:4px">Outcome order: ${measured.map((q) => "q" + q).join(" ")} ${histMode === "shots" && shots ? `· ${shots.shots} shots${noise.gate || noise.readout ? " · with noise" : ""}` : step != null ? "· at current step" : ""}</div>
      <div class="hist" style="height:${rot ? 200 : 230}px">${grid}${data.map((d) => `
        <div class="bar-col" data-tip="<b>|${d.k}⟩</b><br>${histMode === "shots" && shots ? `${d.raw} counts · ` : ""}${(d.v * 100).toFixed(1)}%">
          ${!rot && d.v > 0.005 ? `<div class="bar-val">${(d.v * 100).toFixed(d.v > 0.995 || d.v < 0.1 ? 0 : 1)}%</div>` : ""}
          <div class="bar" style="height:${d.v * 88}%"></div>
        </div>`).join("")}</div>
      <div class="hist-labels ${rot ? "rot" : ""}">${data.map((d) => `<span>${d.k}</span>`).join("")}</div>`;
    const tip = $("tooltip");
    $("hist").querySelectorAll(".bar-col").forEach((el) => {
      el.addEventListener("mousemove", (e) => { tip.innerHTML = el.dataset.tip; tip.style.display = "block"; tip.style.left = e.clientX + 14 + "px"; tip.style.top = e.clientY - 10 + "px"; });
      el.addEventListener("mouseleave", () => (tip.style.display = "none"));
    });
  }
  function allKeys(m) { const out = []; for (let i = 0; i < 1 << m; i++) { let s = ""; for (let b = 0; b < m; b++) s += (i >> b) & 1; out.push(s); } return out; }

  function renderBloch() {
    const grid = $("blochGrid");
    if (spheres.length !== circuit.n) {
      grid.innerHTML = [...Array(circuit.n).keys()].map((q) => `
        <div class="bloch-cell"><div class="bl-title"><b>q${q}</b><span id="ent${q}"></span></div>
        <canvas id="bl${q}"></canvas><div class="bl-meta" id="blm${q}"></div></div>`).join("");
      const colors = ["#22d3ee", "#a78bfa", "#f472b6", "#34d399", "#fbbf24"];
      spheres = [...Array(circuit.n).keys()].map((q) => new BlochSphere($("bl" + q), { color: colors[q % colors.length] }));
    }
    const st = currentState();
    spheres.forEach((sp, q) => {
      const b = QSim.bloch(st, q);
      sp.set(b.x, b.y, b.z);
      $("ent" + q).innerHTML = b.purity < 0.99 ? `<span class="ent-badge" title="This qubit is entangled with others — it has no individual state, so its arrow shrinks.">🔗 entangled</span>` : "";
      $("blm" + q).textContent = `P(1) = ${(b.p1 * 100).toFixed(0)}%`;
    });
  }

  function renderExplain() {
    const total = lastUsedCol();
    const cur = step == null ? total : step;
    if (!total) {
      $("tab-explain").innerHTML = `<div class="dirac">|${"0".repeat(circuit.n)}⟩</div>
        <p class="muted mt-2">All qubits start in |0⟩. Drag an <b>H</b> gate onto q0 to create your first superposition — or pick an example from the dropdown above.</p>`;
      return;
    }
    let items = `<li class="${cur === 0 ? "current" : ""}" data-step="0"><span class="snum">0</span><div>Start: every qubit is |0⟩.<div class="st">${QSim.dirac(snaps[0])}</div></div></li>`;
    for (let c = 0; c < total; c++) {
      const gs = circuit.gates.filter((g) => g.col === c);
      if (!gs.length) continue;
      items += `<li class="${cur === c + 1 ? "current" : ""}" data-step="${c + 1}"><span class="snum">${c + 1}</span><div>${gs.map((g) => QSim.explainGate(g, snaps[c], snaps[c + 1])).join("<br>")}<div class="st">${QSim.dirac(snaps[c + 1])}</div></div></li>`;
    }
    $("tab-explain").innerHTML = `<div class="muted mb-1" style="font-size:.85rem">Current state ${step != null ? `(after step ${cur})` : ""}:</div>
      <div class="dirac mb-2">${QSim.dirac(currentState())}</div>
      <ul class="explain-list">${items}</ul>`;
    $("tab-explain").querySelectorAll("[data-step]").forEach((li) => li.addEventListener("click", () => setStep(+li.dataset.step)));
  }

  function renderState() {
    const st = currentState();
    const rows = [];
    for (let i = 0; i < st.re.length; i++) {
      const re = st.re[i], im = st.im[i], p = re * re + im * im;
      if (p < 1e-9 && st.re.length > 8) continue;
      const ph = Math.atan2(im, re), hue = ((ph * 180) / Math.PI + 360) % 360;
      rows.push(`<tr><td>|${QSim.label(i, circuit.n)}⟩</td>
        <td>${re.toFixed(3)} ${im < 0 ? "−" : "+"} ${Math.abs(im).toFixed(3)}i</td>
        <td><div style="display:flex;align-items:center;gap:8px"><div class="pbar" style="width:${p * 100}px"></div>${(p * 100).toFixed(1)}%</div></td>
        <td>${p > 1e-9 ? `<span class="phase-dot" style="background:hsl(${hue},80%,60%)"></span>${Math.round((ph * 180) / Math.PI)}°` : "—"}</td></tr>`);
    }
    $("tab-state").innerHTML = `<p class="muted mb-2" style="font-size:.86rem">The full quantum state: each basis outcome has a complex <b>amplitude</b>. Probability = |amplitude|². Phase (colour) is what makes interference possible.${st.re.length > 8 ? " Zero rows hidden." : ""}</p>
      <div style="overflow-x:auto"><table class="sv-table"><thead><tr><th>Basis</th><th>Amplitude</th><th>Probability</th><th>Phase</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  }

  // ---------------- Missions (gamified challenges) ----------------
  const near = (a, b) => Math.abs(a - b) < 0.02;
  const MISSIONS = [
    { id: "m-flip", icon: "🔁", title: "Flip it", n: 1, text: "Using 1 qubit, make the result 1 every time.", check: (p) => near(p[1], 1) },
    { id: "m-coin", icon: "🪙", title: "Fair coin", n: 1, text: "Make a qubit that lands 0 or 1 with exactly 50/50 odds.", check: (p) => near(p[0], 0.5) && near(p[1], 0.5) },
    { id: "m-minus", icon: "➖", title: "Phase ninja", n: 1, text: "Prepare the |−⟩ state (Bloch arrow pointing to −X).", hint: "Flip first, then superpose: X, then H.", check: (p, s) => near(QSim.bloch(s, 0).x, -1) },
    { id: "m-plusi", icon: "🧭", title: "Point to +Y", n: 1, text: "Prepare |+i⟩: the Bloch arrow pointing along +Y.", hint: "H takes you to the equator (+X). S rotates a quarter turn around the equator.", check: (p, s) => near(QSim.bloch(s, 0).y, 1) },
    { id: "m-bell", icon: "🔗", title: "Entangle!", n: 2, text: "Create a Bell pair: only 00 and 11, each 50%.", hint: "H on q0, then a CNOT with control q0 and target q1.", check: (p) => near(p[0], 0.5) && near(p[3], 0.5) },
    { id: "m-disagree", icon: "↔️", title: "Always disagree", n: 2, text: "Make two entangled qubits that always give opposite answers (01 or 10).", hint: "Build the Bell pair, then add an X on q1 (before or after the CNOT).", check: (p) => near(p[1], 0.5) && near(p[2], 0.5) },
    { id: "m-ghz", icon: "🌐", title: "Three-way link", n: 3, text: "Entangle 3 qubits into GHZ: only 000 and 111. (Pro: needs 3 qubits)", hint: "H on q0, CNOT q0→q1, then CNOT q1→q2.", check: (p) => near(p[0], 0.5) && near(p[7], 0.5) },
    { id: "m-w", icon: "🧩", title: "Share the one", n: 3, text: "Build the W state: only 100, 010 and 001, each ⅓. (Pro: needs 3 qubits)", hint: "Follow the W-state tutorial: Ry(70.5°) on q0, a controlled Ry(90°) on q1, then set q2 = NOT(q0 OR q1).", check: (p) => near(p[1], 1 / 3) && near(p[2], 1 / 3) && near(p[4], 1 / 3) },
  ];
  function renderMissions() {
    const prog = QL.progress.get();
    $("tab-missions").innerHTML = `<p class="muted mb-2" style="font-size:.86rem">Solve challenges to earn XP. Set the qubit count shown on each mission, build a circuit, and it's checked automatically.</p>` +
      (fromTemplate ? `<div class="banner mb-2" style="font-size:.86rem">👀 You're viewing an example. Missions only count circuits you build or change yourself. Edit a gate (or press 🗑 and start fresh) to play.</div>` : "") +
      MISSIONS.map((m) => {
        const done = !!prog.completed[m.id];
        const active = circuit.n === m.n && !done;
        return `<div class="mission ${done ? "done" : ""} ${active ? "active" : ""}"><div class="mi">${done ? "✅" : m.icon}</div>
          <div><h5>${m.title} <span class="tag">${m.n} qubit${m.n > 1 ? "s" : ""}</span> <span class="tag">+75 XP</span></h5><p>${m.text}</p>
          ${m.hint && !done ? `<details class="m-hint"><summary>💡 Hint</summary>${m.hint}</details>` : ""}</div></div>`;
      }).join("");
  }
  function checkMissions() {
    if (!lastUsedCol() || fromTemplate) return;
    const s = snaps[lastUsedCol()];
    const p = QSim.probabilities(s);
    for (const m of MISSIONS) {
      if (m.n !== circuit.n || QL.progress.isDone(m.id)) continue;
      if (m.check(p, s)) {
        QL.progress.complete(m.id, 75);
        QL.toast(`🎉 Mission complete: <b>${m.title}</b> (+75 XP)${QL.auth.getUser() ? "" : "<br><small>Sign in to keep your progress.</small>"}`, "success", 4500);
      }
    }
  }

  // ---------------- Step controls ----------------
  function setStep(s) {
    const total = lastUsedCol();
    step = s >= total ? null : Math.max(0, s);
    render(false);
  }
  function renderStepbar() {
    const total = lastUsedCol();
    const cur = step == null ? total : step;
    $("stRange").max = total; $("stRange").value = cur;
    $("stLabel").textContent = total ? `Step ${cur} / ${total}` : "Empty circuit";
    $("stPlay").textContent = playTimer ? "⏸" : "▶";
  }
  function togglePlay() {
    if (playTimer) { clearInterval(playTimer); playTimer = null; renderStepbar(); return; }
    const total = lastUsedCol();
    if (!total) return;
    let s = step == null || step >= total ? 0 : step;
    setStep(s);
    playTimer = setInterval(() => {
      s++;
      if (s > total) { clearInterval(playTimer); playTimer = null; renderStepbar(); return; }
      setStep(s);
    }, 900);
    renderStepbar();
  }

  // ---------------- Render all ----------------
  function render(full = true) {
    snaps = QSim.run({ ...circuit, cols: lastUsedCol() });
    $("qNum").textContent = circuit.n;
    $("undoBtn").disabled = !history.length;
    $("redoBtn").disabled = !future.length;
    const ng = circuit.gates.length;
    $("statusText").textContent = `${circuit.n} qubit${circuit.n > 1 ? "s" : ""} · ${ng} gate${ng === 1 ? "" : "s"}`;
    renderBoard();
    renderHist();
    renderBloch();
    renderExplain();
    renderState();
    renderStepbar();
    if (full) {
      showInspectorFor(circuit.gates.find((g) => g.id === selectedId) || (armed ? { type: armed, preview: true } : null));
      checkMissions();
      renderMissions();
      updateLimitBanner();
    }
  }

  function updateLimitBanner() {
    const b = $("limitBanner");
    if (circuit.n > maxQubits()) {
      b.classList.remove("hidden");
      b.innerHTML = `🔒 This circuit uses ${circuit.n} qubits. The free plan includes ${QL.config.freeMaxQubits} — you can view it, but <a href="pricing.html?from=lab">upgrade to Pro</a> to edit circuits up to ${QL.config.proMaxQubits} qubits.`;
    } else b.classList.add("hidden");
  }

  // ---------------- Modals ----------------
  function openModal(html) { $("modalBody").innerHTML = html; $("modal").classList.add("open"); }
  function closeModal() { $("modal").classList.remove("open"); }
  $("modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.dataset.close != null) closeModal(); });

  function upgradeModal(reason) {
    openModal(`<div class="center"><div style="font-size:2.6rem">🚀</div><h3 class="mt-1">Unlock the full lab</h3>
      <p class="text-2 mt-1">${reason}</p>
      <ul class="feature-list" style="text-align:left;margin:18px 0">
        <li>Up to ${QL.config.proMaxQubits} qubits & every advanced template</li><li>Realistic noise & error simulation</li>
        <li>All Advanced + Pro lessons and projects</li><li>Certificates & progress reports</li></ul>
      <div class="flex gap-1" style="justify-content:center"><button class="btn btn-ghost" data-close>Maybe later</button>
      <a class="btn btn-primary" href="pricing.html?from=lab">Go Pro — $${QL.config.proPrice}/mo</a></div></div>`);
  }

  function qiskitCode() {
    const mq = measuredQubits();
    const hasM = circuit.gates.some((g) => g.type === "M");
    const lines = ["from qiskit import QuantumCircuit", "from qiskit.primitives import StatevectorSampler", "from math import pi", "",
      `qc = QuantumCircuit(${circuit.n}, ${mq.length})`];
    const ang = (t) => { const s = QSim.fmtAngle(t); return s.endsWith("°") ? t.toFixed(6) : s.replace("π", "pi").replace("−", "-"); };
    const sorted = [...circuit.gates].sort((a, b) => a.col - b.col || a.q - b.q);
    for (const g of sorted) {
      switch (g.type) {
        case "CX": lines.push(`qc.cx(${g.q}, ${g.t})`); break;
        case "CZ": lines.push(`qc.cz(${g.q}, ${g.t})`); break;
        case "CP": lines.push(`qc.cp(${ang(g.theta)}, ${g.q}, ${g.t})`); break;
        case "SWAP": lines.push(`qc.swap(${g.q}, ${g.t})`); break;
        case "M": lines.push(`qc.measure(${g.q}, ${mq.indexOf(g.q)})`); break;
        case "RX": case "RY": case "RZ": lines.push(`qc.${g.type.toLowerCase()}(${ang(g.theta)}, ${g.q})`); break;
        default: lines.push(`qc.${g.type.toLowerCase()}(${g.q})`);
      }
    }
    if (!hasM) lines.push(`qc.measure(range(${circuit.n}), range(${circuit.n}))`);
    lines.push("", "print(qc.draw())", "result = StatevectorSampler().run([qc], shots=1024).result()",
      "print(result[0].data.c.get_counts())  # note: Qiskit prints bit-strings right-to-left (q0 is the last digit)");
    return lines.join("\n");
  }

  function tour() {
    const steps = [
      ["👋", "Welcome to the lab!", "This is a real quantum simulator. Each horizontal line is a <b>qubit</b> that starts at |0⟩."],
      ["🖱️", "Drag & drop gates", "Drag a gate from the left onto a wire (or tap the gate, then tap the wire). Gates are the operations of a quantum program."],
      ["🌐", "Watch it live", "The <b>Bloch spheres</b> show each qubit's state as an arrow, the <b>histogram</b> shows measurement odds, and <b>What's happening?</b> explains every step in plain English."],
      ["⏯️", "Step through time", "Use the step bar under the circuit to replay your circuit gate by gate — perfect for learning."],
      ["🎯", "Try a mission", "Open the <b>Missions</b> tab to earn XP, or load an example like <i>Bell Pair</i> from the dropdown."],
    ];
    let i = 0;
    const show = () => {
      const [ic, t, body] = steps[i];
      openModal(`<div class="center"><div style="font-size:2.6rem">${ic}</div><h3 class="mt-1">${t}</h3><p class="text-2 mt-1">${body}</p>
        <div class="muted mt-2" style="font-size:.8rem">${i + 1} / ${steps.length}</div>
        <div class="flex gap-1 mt-2" style="justify-content:center">
          <button class="btn btn-ghost btn-sm" data-close>Skip</button>
          <button class="btn btn-primary btn-sm" id="tourNext">${i === steps.length - 1 ? "Let's go!" : "Next →"}</button></div></div>`);
      $("tourNext").onclick = () => { i++; if (i >= steps.length) { closeModal(); QL.LS.set("ql_tour_done", 1); } else show(); };
    };
    show();
  }

  // ---------------- Toolbar ----------------
  function renderTemplates() {
    const levels = [["basic", "Basics"], ["intermediate", "Intermediate"], ["advanced", "Advanced"], ["pro", "Pro"]];
    $("templateSel").innerHTML = `<option value="">📂 Load an example…</option>` + levels.map(([lv, name]) =>
      `<optgroup label="${name}">${TEMPLATES.filter((t) => t.level === lv).map((t) => `<option value="${t.id}">${t.name} (${t.n}q${t.n > maxQubits() ? " · view only" : ""})</option>`).join("")}</optgroup>`).join("");
  }

  function loadTemplate(id) {
    const t = TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    // Bigger examples still load for free users, view-only: they can run and step through them; the limit banner explains
    commit(() => { circuit = { n: t.n, gates: withIds(t.gates) }; }, t.id);
    selectedId = null;
    spheres = [];
    render();
    showExample(t);
  }

  // ---------------- Example info card ----------------
  const TUTORIAL = { bell: "tut-first-run", w: "tut-w-state", coin: "tut-random" };
  function showExample(t) {
    const card = $("exampleCard");
    const tut = TUTORIAL[t.id];
    card.innerHTML = `
      <button class="icon-btn ex-close" data-ex="close" title="Close" aria-label="Close">✕</button>
      <div class="ex-kicker">📂 Example loaded · ${t.n} qubit${t.n > 1 ? "s" : ""}</div>
      <h3>${esc(t.name)}</h3>
      <p class="text-2">${esc(t.desc)}</p>
      ${t.look ? `<p class="ex-look">👀 <b>What to look for:</b> ${esc(t.look)}</p>` : ""}
      <div class="flex gap-1 wrap mt-2">
        <button class="btn btn-sm btn-primary" data-ex="play">▶ Play step by step</button>
        <button class="btn btn-sm" data-ex="shots">▶ Run 1024 shots</button>
        <button class="btn btn-sm btn-ghost" data-ex="explain">💡 Explain it</button>
        ${tut ? `<a class="btn btn-sm btn-ghost" href="lesson.html?id=${tut}">📖 Tutorial</a>` : ""}
      </div>`;
    card.classList.remove("hidden");
  }
  function hideExample() { $("exampleCard").classList.add("hidden"); }
  const reveal = (el, block = "center") => el.scrollIntoView && el.scrollIntoView({ behavior: "smooth", block });

  function setHistMode(m) {
    histMode = m;
    $("histSeg").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.m === m));
  }

  function bind() {
    $("templateSel").addEventListener("change", (e) => { loadTemplate(e.target.value); e.target.value = ""; });
    $("exampleCard").addEventListener("click", (e) => {
      const a = e.target.closest("[data-ex]");
      if (!a) return;
      const act = a.dataset.ex;
      if (act === "close") hideExample();
      else if (act === "play") { if (playTimer) togglePlay(); setStep(0); togglePlay(); reveal($("board")); }
      else if (act === "shots") { runShots(); reveal($("hist")); }
      else if (act === "explain") { $("tabbar").querySelector('[data-tab="explain"]').click(); reveal($("tabbar"), "start"); }
    });
    $("qPlus").addEventListener("click", () => {
      if (circuit.n >= maxQubits()) {
        if (!QL.isPro() && circuit.n < QL.config.proMaxQubits) return upgradeModal(`The free plan includes ${QL.config.freeMaxQubits} qubits. Pro unlocks up to ${QL.config.proMaxQubits}.`);
        return QL.toast(`Maximum of ${QL.config.proMaxQubits} qubits reached.`, "error");
      }
      commit(() => circuit.n++); spheres = []; render();
    });
    $("qMinus").addEventListener("click", () => {
      if (circuit.n <= 1) return;
      const q = circuit.n - 1;
      const affected = circuit.gates.filter((g) => g.q === q || g.t === q).length;
      if (affected && !confirm(`Removing q${q} will delete ${affected} gate(s) attached to it. Continue?`)) return;
      commit(() => { circuit.gates = circuit.gates.filter((g) => g.q !== q && g.t !== q); circuit.n--; });
      spheres = []; render();
    });
    $("undoBtn").addEventListener("click", () => { undo(); spheres = []; render(); });
    $("redoBtn").addEventListener("click", () => { redo(); spheres = []; render(); });
    $("clearBtn").addEventListener("click", () => { if (circuit.gates.length && confirm("Clear the whole circuit?")) commit(() => (circuit.gates = [])); });
    $("shareBtn").addEventListener("click", async () => {
      const url = location.href.split("#")[0] + "#c=" + encode(circuit);
      try { await navigator.clipboard.writeText(url); QL.toast("🔗 Share link copied to clipboard!", "success"); }
      catch (e) { prompt("Copy this link:", url); }
    });
    $("saveBtn").addEventListener("click", () => {
      if (!QL.auth.getUser()) { QL.toast('Please <a href="signin.html?next=lab.html">sign in</a> to save circuits to your dashboard.', "error", 4500); return; }
      const p = QL.progress.get();
      p.circuits = p.circuits || [];
      if (!QL.isPro() && p.circuits.length >= QL.config.freeMaxSaved) {
        upgradeModal(`The free plan saves up to ${QL.config.freeMaxSaved} circuits. Delete one from your dashboard, or go Pro for unlimited saves.`);
        return;
      }
      const name = prompt("Name this circuit:", "My circuit " + new Date().toLocaleDateString());
      if (!name) return;
      const entry = { name, data: encode(circuit), n: circuit.n, gates: circuit.gates.length, ts: Date.now() };
      QL.progress.mutate((pr) => { pr.circuits = [entry, ...(pr.circuits || [])]; });
      QL.toast(`💾 Saved “${QL.esc(name)}” to your dashboard.`, "success");
    });
    $("codeBtn").addEventListener("click", () => {
      openModal(`<h3>Export to Qiskit (Python)</h3><p class="text-2 mt-1" style="font-size:.9rem">Run this on real IBM quantum hardware or locally with <code>pip install qiskit</code>.</p>
        <pre><code id="codeOut">${esc(qiskitCode())}</code></pre>
        <div class="flex gap-1" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" data-close>Close</button><button class="btn btn-primary btn-sm" id="copyCode">Copy code</button></div>`);
      $("copyCode").onclick = async () => { try { await navigator.clipboard.writeText(qiskitCode()); QL.toast("Code copied!", "success"); } catch (e) {} };
    });
    $("helpBtn").addEventListener("click", tour);

    $("histSeg").addEventListener("click", (e) => {
      const m = e.target.dataset.m;
      if (!m) return;
      if (m === "shots" && !shots) { runShots(); return; }
      setHistMode(m); renderHist();
    });
    $("runBtn").addEventListener("click", runShots);
    $("hideZeros").addEventListener("change", renderHist);
    for (const [id, key, lbl] of [["gNoise", "gate", "gNoiseV"], ["rNoise", "readout", "rNoiseV"]]) {
      $(id).addEventListener("input", (e) => {
        if (!QL.isPro()) { e.target.value = 0; upgradeModal("Noise simulation shows how real quantum hardware makes mistakes — a Pro feature."); return; }
        noise[key] = e.target.value / 100;
        $(lbl).textContent = e.target.value + "%";
      });
      $(id).addEventListener("change", () => { if (shots) runShots(); });
    }

    $("tabbar").addEventListener("click", (e) => {
      const t = e.target.dataset.tab;
      if (!t) return;
      $("tabbar").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
      ["explain", "state", "missions"].forEach((x) => $("tab-" + x).classList.toggle("hidden", x !== t));
    });

    $("stFirst").onclick = () => setStep(0);
    $("stPrev").onclick = () => setStep((step == null ? lastUsedCol() : step) - 1);
    $("stNext").onclick = () => setStep((step == null ? lastUsedCol() : step) + 1);
    $("stLast").onclick = () => setStep(lastUsedCol());
    $("stPlay").onclick = togglePlay;
    $("stRange").oninput = (e) => setStep(+e.target.value);

    document.addEventListener("keydown", (e) => {
      if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) { e.preventDefault(); removeGate(selectedId); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); spheres = []; render(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); spheres = []; render(); }
      else if (e.key === "Escape") { armed = null; selectedId = null; closeModal(); renderPalette(); render(); }
      else if (e.key === "ArrowRight") setStep((step == null ? lastUsedCol() : step) + 1);
      else if (e.key === "ArrowLeft") setStep((step == null ? lastUsedCol() : step) - 1);
    });
  }

  function runShots() {
    shots = QSim.sample(circuit, 1024, noise);
    setHistMode("shots");
    renderHist();
  }

  // ---------------- Init ----------------
  document.addEventListener("DOMContentLoaded", () => {
    const init = loadInitial();
    circuit = { n: init.n, gates: withIds(init.gates) };
    const linked = location.hash.startsWith("#t=") && TEMPLATES.find((x) => x.id === location.hash.slice(3));
    if (location.hash.startsWith("#c=")) fromTemplate = null;
    else if (linked) fromTemplate = linked.id;
    renderTemplates();
    renderPalette();
    bind();
    render();
    persist();
    if (linked) showExample(linked);
    if (!QL.LS.get("ql_tour_done", 0)) setTimeout(tour, 600);
  });
})();
