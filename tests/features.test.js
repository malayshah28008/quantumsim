const { JSDOM, VirtualConsole } = require("jsdom");
const BASE = "http://localhost:8765/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function ctxStub() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === "createLinearGradient" || k === "createRadialGradient") return () => grad;
      if (k === "measureText") return () => ({ width: 10 });
      if (k === "getImageData") return () => ({ data: new Uint8ClampedArray(4) });
      if (k === "canvas") return { width: 300, height: 300 };
      return typeof k === "string" ? function () {} : undefined;
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

async function load(page, { storage = {}, wait = 600 } = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => { if (!/navigation|Could not load link|Could not load script.*fonts/i.test(e.message)) errors.push("jsdomError: " + e.message + (e.detail ? " " + (e.detail.stack || e.detail) : "")); });
  vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
  const dom = await JSDOM.fromURL(BASE + page, {
    runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, JSON.stringify(v));
      w.HTMLCanvasElement.prototype.getContext = () => ctxStub();
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(el) { this.cb([{ isIntersecting: true, target: el }]); } unobserve() {} disconnect() {} };
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.scrollTo = () => {};
      w.prompt = () => "Test circuit";
      w.addEventListener("error", (e) => errors.push("window.error: " + (e.error && e.error.stack || e.message)));
    },
  });
  await new Promise((r) => dom.window.addEventListener("load", r));
  await sleep(wait);
  return { dom, w: dom.window, d: dom.window.document, errors };
}

const users = (plan) => ({
  ql_users: { "a@b.co": { name: "Ada Love", email: "a@b.co", role: "student", plan, password: "x", createdAt: 1, nextBilling: Date.now() + 30 * 864e5, proSince: 1 } },
  ql_session: "a@b.co",
});

let fails = 0;
const check = (cond, msg) => { console.log((cond ? "  ✔ " : "  ✘ ") + msg); if (!cond) fails++; };

(async () => {
  const pages = ["index.html", "guide.html", "lesson.html?id=schrodingers-cat", "lesson.html?id=tut-w-state", "lab.html", "lab.html#t=bell", "projects.html", "learn.html", "lesson.html?id=entanglement", "lesson.html?id=qft", "lesson.html?id=nope",
    "pricing.html", "checkout.html", "signin.html", "dashboard.html", "facility.html"];
  for (const who of ["guest", "free", "pro"]) {
    console.log(`\n== ${who} ==`);
    for (const p of pages) {
      const { w, d, errors } = await load(p, { storage: who === "guest" ? {} : users(who) });
      const navOk = d.querySelector("#nav .nav") && (p.startsWith("signin") || d.querySelector("#footer .footer"));
      check(errors.length === 0 && navOk, `${p} loads${navOk ? "" : " (nav/footer missing)"}${errors.length ? "\n      " + errors.join("\n      ") : ""}`);
      w.close();
    }
  }

  console.log("\n== content checks ==");
  {
    const { w, d } = await load("lab.html#t=bell");
    const bars = d.querySelectorAll("#hist .bar-col, #hist .bar");
    check(bars.length > 0, `lab histogram rendered (${bars.length} bars)`);
    check(d.querySelectorAll("#board .gate-el").length >= 2, "bell template gates on board");
    check(/entangled|🔗/i.test(d.getElementById("blochGrid").innerHTML), "entangled badge shown");
    w.close();
  }
  {
    const { w, d } = await load("lesson.html?id=qft", { storage: users("free") });
    check(!!d.querySelector(".paywall"), "pro lesson paywalled for free user");
    check(!d.getElementById("quiz"), "quiz hidden when locked");
    w.close();
  }
  {
    const { w, d } = await load("lesson.html?id=qft", { storage: users("pro") });
    check(!d.querySelector(".paywall") && !!d.getElementById("quiz"), "pro lesson open for pro user");
    w.close();
  }
  {
    const { w, d } = await load("lesson.html?id=superposition", { storage: users("free") });
    d.getElementById("completeBtn").click();
    const p = JSON.parse(w.localStorage.getItem("ql_progress_a@b.co"));
    check(p.completed.superposition && p.xp === 50, `mark complete gives XP (xp=${p && p.xp})`);
    // answer quiz all correct
    const post = w.QL_POSTS.find((x) => x.id === "superposition");
    d.querySelectorAll(".quiz-q").forEach((q, i) => q.querySelector(`.quiz-opt[data-j="${post.quiz[i].answer}"]`).click());
    const p2 = JSON.parse(w.localStorage.getItem("ql_progress_a@b.co"));
    check(p2.quiz.superposition && p2.quiz.superposition.perfect && p2.xp === 75, `perfect quiz bonus (xp=${p2.xp})`);
    w.close();
  }
  {
    const { w, d } = await load("learn.html", { storage: users("free") });
    check(d.querySelectorAll("#posts .post-card").length === w.QL_POSTS.length, "blog shows all posts");
    d.getElementById("search").value = "grover"; d.getElementById("search").dispatchEvent(new w.Event("input"));
    check(d.querySelectorAll("#posts .post-card").length >= 1 && d.querySelectorAll("#posts .post-card").length < 5, "search filters");
    d.querySelector('.chip[data-v="article"]').click();
    d.getElementById("search").value = ""; d.getElementById("search").dispatchEvent(new w.Event("input"));
    check(d.querySelectorAll("#posts .post-card").length === w.QL_POSTS.filter((x) => x.type === "article").length, "type filter");
    check(d.querySelectorAll("#tracks .level-card").length === 4, "4 tracks");
    w.close();
  }
  {
    const { w, d } = await load("signin.html?mode=signup");
    check(!d.getElementById("formUp").classList.contains("hidden"), "signup tab via ?mode=signup");
    d.getElementById("upName").value = "Grace Hopper";
    d.getElementById("upEmail").value = "grace@navy.mil";
    d.getElementById("upPw").value = "short";
    d.getElementById("formUp").dispatchEvent(new w.Event("submit", { cancelable: true }));
    await sleep(50);
    check(/8 characters/.test(d.getElementById("upErr").textContent), "password length validation");
    d.getElementById("upPw").value = "Sup3rSecret!";
    d.getElementById("upTerms").checked = true;
    d.getElementById("formUp").dispatchEvent(new w.Event("submit", { cancelable: true }));
    await sleep(300);
    const us = JSON.parse(w.localStorage.getItem("ql_users") || "{}");
    check(us["grace@navy.mil"] && us["grace@navy.mil"].password && us["grace@navy.mil"].password !== "Sup3rSecret!", "account created with hashed password");
    // sign in with wrong then right password
    await w.QL.auth.signIn("grace@navy.mil", "wrong").then(() => check(false, "wrong pw rejected"), () => check(true, "wrong pw rejected"));
    await w.QL.auth.signIn("grace@navy.mil", "Sup3rSecret!").then(() => check(true, "correct pw accepted"), (e) => check(false, "correct pw accepted " + e));
    w.close();
  }
  {
    const { w, d } = await load("checkout.html", { storage: users("free") });
    check(!d.getElementById("payForm").classList.contains("hidden"), "demo pay form shown");
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new w.Event("input")); };
    set("num", "4242424242424241"); set("exp", "1230"); set("cvc", "123"); set("zip", "94103");
    d.getElementById("agree").checked = true;
    d.getElementById("payForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
    check(/valid/.test(d.querySelector('[data-for="num"]').textContent), "bad Luhn rejected");
    set("num", "4242424242424242");
    check(d.getElementById("num").value === "4242 4242 4242 4242", "card number formatting");
    check(d.getElementById("exp").value === "12 / 30", "expiry formatting");
    d.getElementById("payForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
    await sleep(1900);
    check(w.QL.isPro() && !d.getElementById("success").classList.contains("hidden"), "demo payment upgrades to Pro");
    w.close();
  }
  {
    const st = users("pro");
    st["ql_progress_a@b.co"] = { completed: { "what-is-qc": Date.now(), "m-bell": Date.now() }, quiz: {}, xp: 125, streak: { last: null, count: 1 }, circuits: [{ name: "C1", data: "eyJuIjoyLCJnIjpbXX0=", n: 2, gates: 0, ts: Date.now() }] };
    const { w, d } = await load("dashboard.html", { storage: st });
    check(/Quantum Pro/.test(d.getElementById("planBox").textContent), "dashboard shows Pro plan");
    check(d.querySelectorAll("#circuits .circ").length === 1, "saved circuit listed");
    check(d.querySelectorAll("#badges .badge.earned").length >= 2, "badges earned");
    d.getElementById("cancelBtn").click();
    d.getElementById("confirmCancel").click();
    check(/Cancelled/.test(d.getElementById("planBox").textContent), "cancel subscription");
    d.getElementById("resumeBtn").click();
    check(/Next charge/.test(d.getElementById("planBox").textContent), "resume subscription");
    d.querySelector("[data-del]").click();
    check(d.querySelectorAll("#circuits .circ").length === 0, "delete circuit");
    w.close();
  }
  {
    const { w, d } = await load("lab.html#c=" + encodeURIComponent("eyJuIjoyLCJnIjpbWyJIIiwwLDAsbnVsbCxudWxsXV19"));
    check(d.querySelectorAll("#board .gate-el").length === 1, "load shared circuit from #c=");
    w.close();
  }
  {
    const { w, d } = await load("index.html");
    d.querySelector('.gate-btn[data-g="H"]').click();
    check(d.getElementById("p0v").textContent === "50%", "hero try-it H gives 50%");
    d.querySelector('.gate-btn[data-g="M"]').click();
    check(["100%", "0%"].includes(d.getElementById("p0v").textContent), "measure collapses");
    w.close();
  }

  console.log("\n== gamification / new content ==");
  const prog = (w) => JSON.parse(w.localStorage.getItem("ql_progress_a@b.co") || "{}");
  {
    const { w, d } = await load("guide.html");
    const wg = d.querySelectorAll("[data-widget]");
    check(wg.length > 0 && [...wg].every((el) => el.classList.contains("wg") && !/modern browser/.test(el.textContent)), `guide widgets hydrate (${wg.length})`);
    check(d.querySelectorAll(".gp .gbtn").length >= 3, "gate playground has gate buttons");
    w.close();
  }
  {
    const { w, d } = await load("lesson.html?id=schrodingers-cat", { storage: users("free") });
    check(!!d.querySelector(".wg-cat .cat-box"), "cat widget rendered in article");
    d.querySelector(".cat-open").click();
    check(d.querySelector(".wg-cat").classList.contains("is-open") && !d.querySelector(".cat-out").classList.contains("hidden"), "cat box opens");
    check((prog(w).flags || {}).cat === 1, `opening the box counts (flags.cat=${(prog(w).flags || {}).cat})`);
    check(!!d.querySelector(".read-progress"), "reading progress bar present");
    d.getElementById("completeBtn").click();
    check(prog(w).completed["schrodingers-cat"] && prog(w).xp === 20, `article completion gives 20 XP (xp=${prog(w).xp})`);
    w.close();
  }
  for (const id of ["everyday-analogies", "double-slit", "famous-states", "tut-first-run", "tut-w-state", "tut-random", "history", "myths"]) {
    const { w, d, errors } = await load("lesson.html?id=" + id, { storage: users("free") });
    const bad = [...d.querySelectorAll("#article [data-widget]")].filter((el) => !el.classList.contains("wg") || /modern browser/.test(el.textContent));
    check(!d.querySelector(".paywall") && d.querySelector("#article").textContent.length > 1000 && bad.length === 0 && !errors.length,
      `${id}: free, full-length, widgets OK${errors.length ? " " + errors.join(" ") : ""}`);
    w.close();
  }
  {
    const st = users("free");
    st["ql_progress_a@b.co"] = { completed: {}, quiz: {}, xp: 95, streak: { last: null, count: 1 } };
    const { w, d } = await load("learn.html", { storage: st });
    check(!!d.querySelector("#rankCard .rank-card") && !!d.querySelector("#daily .daily-card"), "rank card + daily challenge on learn");
    check(d.querySelectorAll("#featured .feature-story").length === 4, "4 featured explainers");
    const q = w.QL.game.daily().q;
    d.querySelector(`#daily .daily-opt[data-j="${q.a}"]`).click();
    check(prog(w).xp === 125, `daily correct answer gives +30 XP (xp=${prog(w).xp})`);
    await sleep(400);
    check(!!d.querySelector(".lvlup"), "level-up overlay shown when crossing rank");
    check(d.querySelectorAll("#daily .daily-opt:disabled").length === q.o.length && /ok/.test(d.querySelector(".daily-res").className), "daily locks after answering");
    check(/xp-chip/.test(d.getElementById("xpChip")?.innerHTML || d.querySelector(".xp-chip")?.outerHTML || ""), "XP chip in header");
    d.querySelector('.chip[data-v="tutorial"]').click();
    check(d.querySelectorAll("#posts .post-card").length === w.QL_POSTS.filter((x) => x.type === "tutorial").length && d.querySelectorAll("#posts .post-card").length >= 3, "tutorial filter");
    w.close();
  }
  {
    const { w, d } = await load("learn.html?type=article");
    check(d.querySelector('.chip[data-v="article"]').classList.contains("active"), "?type=article preselects filter");
    w.close();
  }
  {
    const { w, d } = await load("lab.html#t=bell", { storage: users("free") });
    const card = d.getElementById("exampleCard");
    check(!card.classList.contains("hidden") && /Bell/i.test(card.textContent) && !!card.querySelector('[href*="tut-first-run"]'), "example card with tutorial link");
    check(!prog(w).completed || !prog(w).completed["m-bell"], "loading an example does not complete a mission");
    check(/viewing an example/.test(d.getElementById("tab-missions").innerHTML), "missions explain example mode");
    card.querySelector(".ex-close").click();
    check(card.classList.contains("hidden"), "example card closes");
    w.close();
  }
  {
    const bell = Buffer.from(JSON.stringify({ n: 2, g: [["H", 0, 0, null, null], ["CX", 0, 1, 1, null]] })).toString("base64");
    const { w } = await load("lab.html#c=" + encodeURIComponent(bell), { storage: users("free") });
    check(prog(w).completed && prog(w).completed["m-bell"], "a self-built Bell circuit completes the mission");
    w.close();
  }
  {
    const { w, d } = await load("index.html");
    check(d.querySelectorAll(".feature-story").length === 4 && d.querySelectorAll(".game-tease").length === 4, "homepage explainers + gamification sections");
    w.close();
  }
  {
    // every internal lesson / template link points at something real
    const { w, d } = await load("learn.html");
    const ids = new Set(w.QL_POSTS.map((x) => x.id));
    const tpls = new Set(Object.keys(w.QSim ? w.QSim.TEMPLATES : {}));
    const fs = require("fs"), path = require("path"), root = require("path").resolve(__dirname, "..");
    let srcs = fs.readdirSync(root).filter((f) => f.endsWith(".html")).map((f) => fs.readFileSync(path.join(root, f), "utf8"));
    srcs = srcs.concat(fs.readdirSync(root + "/assets/js").map((f) => fs.readFileSync(path.join(root, "assets/js", f), "utf8")));
    const all = srcs.join("\n");
    const lessonLinks = [...all.matchAll(/lesson\.html\?id=([a-z0-9-]+)/g)].map((m) => m[1]);
    const badL = [...new Set(lessonLinks)].filter((id) => !ids.has(id) && id !== "nope");
    check(badL.length === 0, `all lesson links resolve${badL.length ? " — broken: " + badL : ""}`);
    w.close();
    const Q = require(root + "/assets/js/quantum.js");
    const T = Q.TEMPLATES || {};
    const tplIds = new Set(Array.isArray(T) ? T.map((t) => t.id) : Object.keys(T));
    const badT = [...new Set([...all.matchAll(/lab\.html#t=([a-z0-9-]+)/g)].map((m) => m[1]))].filter((id) => !tplIds.has(id));
    check(tplIds.size >= 17 && badT.length === 0, `all lab#t= links resolve (${tplIds.size} templates)${badT.length ? " — broken: " + badT : ""}`);
    const wt = (Array.isArray(T) ? T.find((t) => t.id === "w") : T.w);
    const pr = Q.probabilities(Q.run(wt.circuit || wt).at ? Q.run(wt.circuit || wt).at(-1) : Q.run(wt.circuit || wt));
    check([1, 2, 4].every((i) => Math.abs(pr[i] - 1 / 3) < 1e-9) && Math.abs(pr[1] + pr[2] + pr[4] - 1) < 1e-9, "W template gives exactly ⅓ on 100/010/001");
  }

  console.log("\n== Pro buying flow ==");
  {
    const { w, d } = await load("pricing.html?from=lesson&item=" + encodeURIComponent("Grover's <b>Search</b>"));
    const fb = d.getElementById("fromBanner");
    check(!fb.classList.contains("hidden") && /Grover's <b>Search<\/b>/.test(fb.textContent) && !fb.querySelector("b b"), "context banner shows (escaped) locked item");
    check(d.querySelectorAll("#ulLessons li").length === 9 && d.querySelectorAll("#ulTemplates li").length === 5, "unlock lists built from real content (9 lessons, 5 templates)");
    check([...d.querySelectorAll(".pp")].every((e) => e.textContent === String(w.QL.config.proPrice)) && d.getElementById("perDay").textContent === "5", "prices from config, $5/day");
    check(d.querySelectorAll(".faq details").length >= 6 && !!d.querySelector(".sticky-cta"), "FAQ + sticky mobile CTA present");
    check(d.getElementById("heroCta").getAttribute("href") === "checkout.html", "hero CTA → checkout");
    w.close();
  }
  {
    const { w, d } = await load("pricing.html?from=lab", { storage: users("pro") });
    check(d.getElementById("fromBanner").classList.contains("hidden"), "no lock banner for Pro users");
    check(d.getElementById("heroCta").getAttribute("href") === "dashboard.html" && /ACTIVE/.test(d.getElementById("passState").textContent), "Pro users see manage-plan state");
    w.close();
  }
  {
    const { w, d } = await load("signin.html?next=checkout.html");
    check(!d.getElementById("signinContext").classList.contains("hidden") && !d.getElementById("formUp").classList.contains("hidden"), "signin from checkout: step-1 banner + signup tab");
    w.close();
  }
  {
    const { w, d } = await load("lesson.html?id=grover", { storage: users("free") });
    check(/pricing\.html\?from=lesson&item=/.test(d.querySelector(".paywall a").getAttribute("href")), "lesson paywall links with context");
    w.close();
  }
  {
    const { w, d } = await load("checkout.html", { storage: users("free") });
    check(d.getElementById("whoami").textContent === "a@b.co" && /Demo mode/.test(d.getElementById("secureNote").textContent), "checkout shows account + demo note");
    const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new w.Event("input")); };
    set("num", "4242424242424242"); set("exp", "1230"); set("cvc", "123"); set("zip", "94103");
    d.getElementById("agree").checked = true;
    d.getElementById("payForm").dispatchEvent(new w.Event("submit", { cancelable: true }));
    await sleep(1900);
    check(!d.getElementById("success").classList.contains("hidden") && /^DEMO-/.test(d.getElementById("rcRef").textContent) && d.getElementById("rcAmt").textContent === "$150.00", "welcome page with receipt");
    check([...d.querySelectorAll("#stepper li")].every((li) => li.className === "done") && d.querySelectorAll(".unlocked-now a").length === 4, "stepper complete + 4 unlocked shortcuts");
    w.close();
  }
  console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
  process.exit(fails ? 1 : 0);
})();
