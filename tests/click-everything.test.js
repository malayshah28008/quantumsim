// Click-everything crawler (also fails on any JS error / broken link): every page x (guest, free, pro); every button, select, range; every internal link.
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
      for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, JSON.stringify(v));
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
const PAGES = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")).concat(["lab.html#t=ghz", "lab.html#t=w", "lesson.html?id=schrodingers-cat", "lesson.html?id=everyday-analogies", "lesson.html?id=famous-states", "lesson.html?id=tut-first-run", "lesson.html?id=grover", "lesson.html?id=superposition", "pricing.html?from=project&item=Grover"]);
const problems = [];
const htmlCache = {};
const staticIds = (file) => htmlCache[file] ??= new Set([...fs.readFileSync(path.join(ROOT, file), "utf8").matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

(async () => {
  let clicks = 0;
  const POSTS = new Set(), TPL = new Set(require(ROOT + "/assets/js/quantum.js").TEMPLATES.map((t) => t.id));
  for (const who of ["guest", "free", "pro"]) {
    for (const page of PAGES) {
      const st = who === "guest" ? {} : users(who);
      const { w, d, errors } = await load(page, st);
      if (w.QL_POSTS) w.QL_POSTS.forEach((p) => POSTS.add(p.id));
      // ---- links ----
      for (const a of d.querySelectorAll("a[href]")) {
        const href = a.getAttribute("href");
        if (/^(https?:|mailto:|tel:|javascript:|data:)/.test(href) || href === "#" || href === "") continue;
        const [fileQ, hash] = href.split("#");
        const file = (fileQ.split("?")[0]) || page.split(/[?#]/)[0];
        if (!fs.existsSync(path.join(ROOT, file))) { problems.push(`[${who}] ${page}: broken link ${href}`); continue; }
        const id = (fileQ.match(/[?&]id=([^&]+)/) || [])[1];
        if (id) a.dataset.chkPost = decodeURIComponent(id);
        if (hash && file === "lab.html" && /^(t|c)=/.test(hash)) { if (hash.startsWith("t=") && !TPL.has(hash.slice(2))) problems.push(`[${who}] ${page}: unknown template ${href}`); continue; }
        if (hash && file.endsWith(".html")) {
          const same = file === page.split(/[?#]/)[0];
          if (!(same && d.getElementById(hash)) && !staticIds(file).has(hash)) a.dataset.chkAnchor = file + "#" + hash;
        }
      }
      d.querySelectorAll("[data-chk-anchor]").forEach((a) => problems.push(`[${who}] ${page}: anchor not found ${a.dataset.chkAnchor} (maybe dynamic)`));
      const postLinks = [...d.querySelectorAll("[data-chk-post]")].map((a) => a.dataset.chkPost);
      // ---- interact with everything ----
      const before = errors.length;
      const sel = 'button, .chip, [role="button"], .gate-btn, .daily-opt, summary';
      for (let i = 0; i < 220; i++) {
        const els = [...d.querySelectorAll(sel)].filter((b) => !b.closest(".nav") && !b.disabled);
        if (i >= els.length) break;
        const b = els[i];
        try { b.click(); clicks++; } catch (e) { errors.push("click threw on " + (b.id || b.className || b.textContent.trim().slice(0, 30)) + ": " + e.message); }
        if (d.querySelector(".modal-back.open")) { const c = d.querySelector(".modal-back.open [data-close]"); if (c) c.click(); }
        await sleep(15);
      }
      for (const s of d.querySelectorAll("select")) for (const o of s.options) { s.value = o.value; s.dispatchEvent(new w.Event("change", { bubbles: true })); clicks++; await sleep(10); }
      for (const r of d.querySelectorAll('input[type="range"]')) { r.value = r.max || 50; r.dispatchEvent(new w.Event("input", { bubbles: true })); r.dispatchEvent(new w.Event("change", { bubbles: true })); clicks++; }
      for (const f of d.querySelectorAll("form")) { f.dispatchEvent(new w.Event("submit", { cancelable: true, bubbles: true })); clicks++; }
      await sleep(1800); // let timers (checkout, animations) finish
      errors.forEach((e, k) => problems.push(`[${who}] ${page}: ${k >= before ? "AFTER CLICKS " : ""}${e}`));
      w.__postLinks = postLinks;
      for (const id of postLinks) if (POSTS.size && !POSTS.has(id) && id !== "nope") problems.push(`[${who}] ${page}: link to missing post ${id}`);
      w.close();
    }
  }
  // jsdom (the simulated browser) lacks requestSubmit; real browsers have it, so that message is not a site bug
  const uniq = [...new Set(problems)].filter((x) => !/requestSubmit/.test(x));
  console.log(`pages: ${PAGES.length} x 3 users, interactions: ${clicks}`);
  console.log(uniq.length ? uniq.join("\n") : "NO PROBLEMS");
  process.exit(uniq.length ? 1 : 0);
})();
