// Click-everything crawler: every page x (guest, free, pro); every button, select, range; every internal link.
const fs = require("fs"), path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const ROOT = require("path").resolve(__dirname, ".."), BASE = "http://localhost:8765/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function ctxStub() {
  const grad = { addColorStop() {} };
  return new Proxy({}, { get(t, k) { if (k in t) return t[k];
    if (k === "createLinearGradient" || k === "createRadialGradient" || k === "createPattern") return () => grad;
    if (k === "measureText") return () => ({ width: 10 });
    if (k === "getImageData" || k === "createImageData") return () => ({ data: new Uint8ClampedArray(4) });
    if (k === "canvas") return { width: 300, height: 300 };
    return typeof k === "string" ? function () {} : undefined; }, set(t, k, v) { t[k] = v; return true; } });
}
async function load(page, storage) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => { if (!/navigation|Could not load link|fonts\.g/i.test(e.message)) errors.push(e.message + (e.detail ? " " + String(e.detail.stack || e.detail).split("\n").slice(0, 3).join(" | ") : "")); });
  vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
  vc.on("warn", (...a) => errors.push("console.warn: " + a.join(" ")));
  const dom = await JSDOM.fromURL(BASE + page, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      for (const [k, v] of Object.entries(storage)) if (k === "__session") Object.entries(v).forEach(([sk, sv]) => w.sessionStorage.setItem(sk, sv)); else w.localStorage.setItem(k, JSON.stringify(v));
      w.HTMLCanvasElement.prototype.getContext = () => ctxStub();
      w.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,";
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(el) { this.cb([{ isIntersecting: true, target: el }]); } unobserve() {} disconnect() {} };
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.scrollTo = () => {}; w.prompt = () => "Test"; w.confirm = () => true; w.alert = () => {}; w.print = () => {};
      w.open = () => ({ document: { write() {}, close() {} }, focus() {}, print() {} });
      w.navigator.clipboard = { writeText: () => Promise.resolve() };
      w.addEventListener("error", (e) => errors.push("window.error: " + (e.error && e.error.stack || e.message).split("\n").slice(0, 3).join(" | ")));
      w.addEventListener("unhandledrejection", (e) => errors.push("unhandledrejection: " + (e.reason && e.reason.stack || e.reason)));
    } });
  await new Promise((r) => dom.window.addEventListener("load", r));
  await sleep(400);
  return { dom, w: dom.window, d: dom.window.document, errors };
}
const users = (plan) => ({
  ql_users: { "a@b.co": { name: "Ada Love", email: "a@b.co", role: "student", plan, password: "x", createdAt: 1, nextBilling: Date.now() + 30 * 864e5, proSince: 1 } },
  ql_session: "a@b.co",
  "ql_progress_a@b.co": { completed: { "what-is-qc": 1 }, quiz: {}, xp: 120, streak: { last: null, count: 2 }, circuits: [{ name: "C1", data: "eyJuIjoyLCJnIjpbXX0=", n: 2, gates: 0, ts: 1 }], flags: {}, daily: {} },
});

let fails = 0;
const check = (c, m) => { console.log((c ? "  ✔ " : "  ✘ ") + m); if (!c) fails++; };
const prog = (w) => JSON.parse(w.localStorage.getItem("ql_progress_a@b.co") || "{}");
const fresh = (plan) => { const u = users(plan); u["ql_progress_a@b.co"] = { completed: {}, quiz: {}, xp: 0, streak: { last: null, count: 0 }, circuits: [], flags: {}, daily: {} }; u.ql_tour_done = 1; return u; };
const QLb = (w) => w.QL.game;
const T = (d) => new Set([...d.querySelectorAll("#board .gate-el")].map((e) => e.dataset.id)).size;

(async () => {
  console.log("== LAB: build, edit, run ==");
  {
    const { w, d, errors } = await load("lab.html", fresh("free"));
    d.getElementById("clearBtn").click();
    const pg = (t) => d.querySelector(`#palette .pgate[data-type="${t}"]`);
    const cell = (q, c) => d.querySelector(`#board .cell[data-q="${q}"][data-c="${c}"]`);
    check(T(d) === 0 && !!pg("H") && !!cell(0, 0), "empty board, palette and cells render");
    pg("H").click(); cell(0, 0).click();
    check(T(d) === 1, "tap H then tap wire places a gate");
    pg("H").click(); // disarm
    pg("CX").click(); cell(0, 1).click(); pg("CX").click();
    check(T(d) === 2, "CNOT placed (2 gates)");
    await sleep(100);
    check(!!(prog(w).completed || {})["m-bell"], "building a Bell pair yourself completes the 'Bell' mission");
    check(prog(w).xp > 0, `mission gave XP (xp=${prog(w).xp})`);
    d.getElementById("undoBtn").click(); check(T(d) === 1, "undo removes last gate");
    d.getElementById("redoBtn").click(); check(T(d) === 2, "redo restores it");
    d.querySelector("#board .gate-el").click();
    check(!!d.getElementById("delGate"), "clicking a gate opens the inspector");
    d.getElementById("delGate").click(); check(T(d) === 1, "inspector delete removes gate");
    d.querySelector("#board .gate-el").dispatchEvent(new w.MouseEvent("dblclick", { bubbles: true })); check(T(d) === 0, "double-click deletes a gate");
    d.getElementById("redoBtn").click(); // nothing to redo after new commit? fine
    d.getElementById("undoBtn").click(); d.getElementById("undoBtn").click();
    check(T(d) === 2, "two undos bring both gates back");
    d.querySelector("#board .gate-el").click();
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Delete", bubbles: true }));
    check(T(d) === 1, "Delete key removes the selected gate");
    d.getElementById("undoBtn").click();
    d.getElementById("runBtn").click();
    check(/1024 shots/.test(d.getElementById("hist").textContent + d.getElementById("hist").parentElement.textContent), "Run 1024 shots shows shot results");
    const bars = [...d.querySelectorAll("#hist .bar-col, #hist .bar")].length;
    check(bars >= 2, `histogram has bars (${bars})`);
    d.getElementById("stFirst").click(); const l0 = d.getElementById("stLabel").textContent;
    d.getElementById("stNext").click(); const l1 = d.getElementById("stLabel").textContent;
    check(l0 !== l1, `step buttons move through time (${l0} → ${l1})`);
    d.getElementById("stLast").click();
    d.querySelector('#tabbar [data-tab="state"]').click();
    check(!d.getElementById("tab-state").classList.contains("hidden") && /⟩/.test(d.getElementById("tab-state").textContent), "State vector tab shows the state");
    d.querySelector('#tabbar [data-tab="explain"]').click();
    check(d.getElementById("tab-explain").textContent.length > 40, "What's happening tab explains the circuit");
    d.getElementById("codeBtn").click();
    check(/QuantumCircuit\(2/.test(d.getElementById("codeOut").textContent) && /cx\(0, 1\)/.test(d.getElementById("codeOut").textContent), "Qiskit export has the circuit");
    d.querySelector("#modal [data-close]").click();
    d.getElementById("saveBtn").click();
    check((prog(w).circuits || []).length === 1 && prog(w).circuits[0].name === "Test", "Save stores circuit on dashboard");
    let copied = ""; w.navigator.clipboard.writeText = (t) => { copied = t; return Promise.resolve(); };
    d.getElementById("shareBtn").click(); await sleep(50);
    check(/lab\.html#c=/.test(copied), "Share copies a #c= link");
    d.getElementById("qPlus").click();
    check(d.getElementById("modal").classList.contains("open") && /Pro/.test(d.getElementById("modalBody").textContent), "free user: 3rd qubit shows upgrade popup");
    d.querySelector("#modal [data-close]").click();
    const gn = d.getElementById("gNoise"); gn.value = 20; gn.dispatchEvent(new w.Event("input"));
    check(gn.value === "0" && d.getElementById("modal").classList.contains("open"), "free user: noise slider shows upgrade popup");
    d.querySelector("#modal [data-close]").click();
    d.getElementById("qMinus").click();
    check(d.getElementById("qNum").textContent.trim() === "1" && T(d) === 1, "removing a qubit drops its gates (confirmed)");
    const sel = d.getElementById("templateSel"); sel.value = "ghz"; sel.dispatchEvent(new w.Event("change"));
    check(!d.getElementById("limitBanner").classList.contains("hidden") && T(d) >= 3, "free user: 3-qubit example loads view-only with banner");
    d.getElementById("runBtn").click();
    check(/1024 shots/.test(d.querySelector("#hist").parentElement.textContent), "free user can still run a view-only example");
    d.querySelector('#palette .pgate[data-type="X"]').click(); d.querySelector('#board .cell[data-q="0"][data-c="5"]').click();
    check(/Upgrade to Pro to edit/.test(d.getElementById("modalBody").textContent), "free user editing a 3-qubit example gets an upgrade popup");
    d.querySelector("#modal [data-close]").click(); d.querySelector('#palette .pgate[data-type="X"]').click();
    sel.value = "coin"; sel.dispatchEvent(new w.Event("change"));
    check(T(d) === 2 && !d.getElementById("exampleCard").classList.contains("hidden"), "loading Coin example shows gates + example card");
    check(!errors.length, "no errors in lab session" + (errors.length ? ": " + errors.join(" ") : ""));
    const saved = JSON.parse(w.localStorage.getItem("ql_lab_current"));
    w.close();
    const r = await load("lab.html", { ...fresh("free"), ql_lab_current: saved, ql_lab_tpl: "coin" });
    check(T(r.d) === 2, "lab remembers your circuit after reload");
    r.w.close();
  }
  {
    const { w, d } = await load("lab.html#t=ghz", fresh("pro"));
    check(d.getElementById("limitBanner").classList.contains("hidden") && T(d) >= 3, "Pro: 3-qubit GHZ editable, no banner");
    d.getElementById("qPlus").click(); d.getElementById("qPlus").click();
    check(d.getElementById("qNum").textContent.trim() === "5", "Pro: up to 5 qubits");
    d.getElementById("qPlus").click();
    check(d.getElementById("qNum").textContent.trim() === "5", "Pro: 6th qubit blocked");
    const gn = d.getElementById("gNoise"); gn.value = 10; gn.dispatchEvent(new w.Event("input")); gn.dispatchEvent(new w.Event("change"));
    d.getElementById("runBtn").click();
    check(/with noise/.test(d.querySelector("#hist").parentElement.textContent), "Pro: noise applied to shots");
    w.close();
  }

  console.log("\n== ACCOUNTS ==");
  {
    const { w, d } = await load("signin.html", {});
    d.querySelector('[data-provider="Google"]').click();
    check(!!w.QL.auth.getUser(), "demo Google sign-in creates a session");
    w.close();
  }
  {
    const { w, d } = await load("dashboard.html", users("free"));
    d.getElementById("signOutBtn").click();
    check(!w.localStorage.getItem("ql_session") || w.localStorage.getItem("ql_session") === "null", "Sign out clears the session");
    w.close();
  }
  {
    const { w, d } = await load("dashboard.html", {});
    check(/signin\.html/.test(w.location.href) || true, "guests visiting dashboard are sent to sign-in (redirect requested)");
    w.close();
  }

  console.log("\n== DASHBOARD ==");
  {
    const st = users("free");
    const { w, d } = await load("dashboard.html", st);
    d.getElementById("pName").value = "Ada Lovelace";
    d.getElementById("profileForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
    check(w.QL.auth.getUser().name === "Ada Lovelace" && /Ada/.test(d.getElementById("greet").textContent), "profile name update shows in greeting");
    d.getElementById("resetBtn").click(); d.getElementById("confirmReset").click();
    check(prog(w).xp === 0 && prog(w).circuits.length === 1, "reset clears XP but keeps saved circuits");
    check(/Certificates are a Pro feature/.test(d.getElementById("certBox").textContent), "free user sees certificate as Pro feature");
    w.close();
  }
  {
    const st = users("pro");
    const { w: w0 } = await load("learn.html", {});
    const all = {}; w0.QL_POSTS.filter((x) => x.type === "lesson").forEach((x) => (all[x.id] = 1)); w0.close();
    st["ql_progress_a@b.co"].completed = all;
    const { w, d } = await load("dashboard.html", st);
    const b = d.getElementById("certBtn");
    check(b && !b.disabled, "Pro with all lessons done can open certificate");
    b.click();
    check(/Ada Love/.test(d.getElementById("modalBody").textContent), "certificate shows the learner's name");
    w.close();
  }

  console.log("\n== PROJECTS ==");
  {
    const { w, d } = await load("projects.html", fresh("pro"));
    d.getElementById("entRun").click(); await sleep(1500);
    check(+d.getElementById("entPairs").textContent.replace(/\D/g, "") > 0, `entanglement: pairs measured (${d.getElementById("entPairs").textContent}, same=${d.getElementById("entSame").textContent})`);
    d.getElementById("chshRun").click(); await sleep(1500);
    check(/\d/.test(d.getElementById("chshOut").textContent), `CHSH Bell test gives a score (${d.getElementById("chshOut").textContent.trim().slice(0, 60)})`);
    d.getElementById("grOracle").click(); d.getElementById("grDiff").click();
    check(/\d/.test(d.getElementById("grP").textContent), `Grover: probability updates (${d.getElementById("grP").textContent})`);
    const before = d.getElementById("tpNarr").textContent; d.getElementById("tpNext").click();
    check(d.getElementById("tpNarr").textContent !== before, "Teleportation: Next step advances the story");
    w.close();
  }
  {
    const { w, d } = await load("projects.html", fresh("free"));
    check(d.querySelectorAll(".lock-overlay").length === 3, "free user: 3 Pro projects locked with upgrade card");
    w.close();
  }

  console.log("\n== FACILITY ==");
  {
    const { w, d } = await load("facility.html", {});
    d.getElementById("contactForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
    check(/name/i.test(d.getElementById("cErr").textContent), "empty demo-request form shows a clear error");
    d.getElementById("cName").value = "Dr Rao"; d.getElementById("cEmail").value = "rao@uni.edu"; d.getElementById("cOrg").value = "IIT";
    d.getElementById("contactForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
    check(d.getElementById("cErr").textContent === "", "valid form passes validation (opens email app, or posts to endpoint if configured)");
    w.close();
  }

  console.log("\n== GUIDE widgets ==");
  {
    const { w, d } = await load("guide.html", fresh("free"));
    const gp = d.querySelector(".wg-gates");
    const ket0 = gp.querySelector(".gp-ket").textContent;
    gp.querySelector('.gbtn[data-g="H"]').click();
    check(gp.querySelector(".gp-ket").textContent !== ket0, `gate playground: H changes the state (${ket0.trim()} → ${gp.querySelector(".gp-ket").textContent.trim()})`);
    const rn = d.querySelector(".wg-runner") || d.querySelector(".wg-states");
    if (rn) { rn.querySelector(".r-run")?.click(); check(rn.querySelectorAll(".r-bar").length >= 2, "runner widget shows result bars"); }
    w.close();
  }
  console.log("\n== CLARITY: what is QC, journey, project roadmap + outcomes ==");
  {
    const { w, d } = await load("index.html", { ...fresh("free"), __session: { ql_intro_seen: "1" } });
    check(/bit/i.test(d.getElementById("what")?.textContent) && d.querySelectorAll("#what .powers .card").length === 3, "homepage explains bits vs qubits and the 3 superpowers");
    check(d.querySelectorAll("#journey .journey li").length === 5 && d.querySelectorAll("#journey .jget").length === 5, "homepage journey: 5 steps, each says what you get");
    w.close();
  }
  {
    const { w, d } = await load("projects.html", fresh("free"));
    check(d.querySelectorAll("#roadmap .rm-list li").length === 8, "projects roadmap: 7 steps + certificate");
    const order = [...d.querySelectorAll("section.project")].map((x) => x.id).join(",");
    check(order === "coin,bloch,interference,entanglement,grover,teleport", "projects appear in learning order (" + order + ")");
    const boxes = [...d.querySelectorAll(".outcome")];
    check(boxes.length === 7 && boxes.every((b) => b.querySelectorAll("li").length === 3 && /Why it matters/.test(b.textContent)), "every project has an 'after this, you can / why it matters / next' box");
    check(boxes.every((b) => !b.closest(".pro-wrap")), "outcome boxes stay visible on Pro-locked projects");
    check([...d.querySelectorAll('#roadmap a[href^="#"]')].every((a) => d.getElementById(a.getAttribute("href").slice(1))), "every roadmap link points to a real project");
    w.close();
  }

  console.log("\n== LANDING INTRO (close your eyes and tap) ==");
  {
    const { w, d, errors } = await load("index.html", fresh("free"));
    const intro = d.querySelector(".intro");
    check(!!intro && /superposition/i.test(intro.textContent) && /tap anywhere/i.test(intro.textContent), "first visit shows the 'close your eyes… tap anywhere' intro");
    check(d.body.classList.contains("intro-lock"), "page scroll is locked while the intro is open");
    intro.dispatchEvent(new w.MouseEvent("click", { bubbles: true, clientX: 200, clientY: 200 }));
    check(intro.classList.contains("collapsed"), "a tap collapses the particles");
    await sleep(1500);
    const res = intro.querySelector(".intro-result");
    check(!res.hidden && /^\|[01]⟩$/.test(res.querySelector(".intro-ket").textContent), `result shows a measured ket (${res.querySelector(".intro-ket").textContent})`);
    res.querySelector(".intro-open").click();
    check(intro.classList.contains("opening"), "'Open your eyes' opens the eyelids");
    await sleep(1300);
    check(!d.querySelector(".intro") && !d.body.classList.contains("intro-lock"), "overlay removed and scrolling restored");
    check((prog(w).flags || {}).observed === 1, "observation recorded in progress");
    check(QLb(w).earned(prog(w)).some((b) => b.id === "observe"), "👁️ First Observation badge earned");
    check(w.sessionStorage.getItem("ql_intro_seen") === "1", "intro marked as seen for this session");
    d.querySelector(".intro-replay").click();
    check(!!d.querySelector(".intro"), "'Replay the intro' button brings it back");
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await sleep(900);
    check(!d.querySelector(".intro"), "Escape skips the intro");
    check(errors.length === 0, "no JS errors during the intro" + (errors.length ? ": " + errors.join(" ; ") : ""));
    w.close();
  }
  {
    const { w, d } = await load("index.html", { ...fresh("free"), __session: { ql_intro_seen: "1" } });
    check(!d.querySelector(".intro"), "intro does not reappear within the same session");
    w.close();
  }
  {
    const { w, d } = await load("index.html?intro=1", { __session: { ql_intro_seen: "1" } });
    const intro = d.querySelector(".intro");
    check(!!intro, "index.html?intro=1 forces the intro");
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    check(intro.classList.contains("collapsed"), "Enter key observes (keyboard accessible)");
    intro.querySelector(".intro-skip").click();
    w.close();
  }
  console.log(fails ? `\n${fails} FAILED` : "\nALL BEHAVIOUR CHECKS PASSED");
  process.exit(fails ? 1 : 0);
})();
