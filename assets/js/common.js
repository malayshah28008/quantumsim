// ============================================================
//  Shared site logic: nav/footer, auth, progress, toasts, FX
//  NOTE: auth + payments here are client-side (localStorage) so the
//  site runs with zero backend. See README for going to production.
// ============================================================
(function () {
  const C = window.QL_CONFIG;
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
    del(k) { localStorage.removeItem(k); },
  };

  async function hash(str) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return "f" + (h >>> 0).toString(16);
  }

  // ---------------- Auth ----------------
  const auth = {
    users() { return LS.get("ql_users", {}); },
    getUser() {
      const email = LS.get("ql_session", null);
      if (!email) return null;
      const u = this.users()[email];
      return u ? { ...u, password: undefined } : null;
    },
    async signUp({ name, email, password, role }) {
      email = email.trim().toLowerCase();
      const users = this.users();
      if (users[email]) throw new Error("An account with this email already exists.");
      users[email] = {
        name: name.trim(), email, role: role || "student", plan: "free",
        password: await hash(password + email), createdAt: Date.now(),
      };
      LS.set("ql_users", users);
      LS.set("ql_session", email);
      return users[email];
    },
    async signIn(email, password) {
      email = email.trim().toLowerCase();
      const u = this.users()[email];
      if (!u || u.password !== (await hash(password + email))) throw new Error("Incorrect email or password.");
      LS.set("ql_session", email);
      return u;
    },
    signInDemo(provider) {
      const email = `demo.${provider.toLowerCase()}@qubitverse.io`;
      const users = this.users();
      if (!users[email]) {
        users[email] = { name: `${provider} Learner`, email, role: "student", plan: "free", password: "", createdAt: Date.now() };
        LS.set("ql_users", users);
      }
      LS.set("ql_session", email);
    },
    signOut() { LS.del("ql_session"); location.href = "index.html"; },
    update(patch) {
      const email = LS.get("ql_session", null);
      if (!email) return;
      const users = this.users();
      users[email] = { ...users[email], ...patch };
      LS.set("ql_users", users);
    },
    requireLogin(next) {
      if (!this.getUser()) {
        location.href = "signin.html?next=" + encodeURIComponent(next || location.pathname.split("/").pop() + location.search);
        return false;
      }
      return true;
    },
  };

  const isPro = () => { const u = auth.getUser(); return !!u && (u.plan === "pro" || u.plan === "institution"); };

  // ---------------- Progress tracking ----------------
  // Every change goes through mutate() so the game layer (game.js) can react
  // to XP gains with level-ups and badge unlocks via QL.onProgress.
  const blank = () => ({ completed: {}, quiz: {}, xp: 0, streak: { last: null, count: 0 }, circuits: [], flags: {}, daily: {} });
  const progress = {
    key() { const u = auth.getUser(); return "ql_progress_" + (u ? u.email : "guest"); },
    get() { return { ...blank(), ...LS.get(this.key(), {}) }; },
    save(p) { LS.set(this.key(), p); },
    touchStreak(p) {
      const today = new Date().toDateString();
      if (p.streak.last === today) return;
      const y = new Date(Date.now() - 864e5).toDateString();
      p.streak.count = p.streak.last === y ? p.streak.count + 1 : 1;
      p.streak.last = today;
    },
    mutate(fn) {
      const before = this.get();
      const p = this.get();
      fn(p);
      this.touchStreak(p);
      this.save(p);
      if (window.QL && QL.onProgress) QL.onProgress(before, p);
      return p;
    },
    complete(id, xp = 50) {
      return this.mutate((p) => { if (!p.completed[id]) { p.completed[id] = Date.now(); p.xp += xp; } });
    },
    isDone(id) { return !!this.get().completed[id]; },
    addXP(n) { return this.mutate((p) => { p.xp += n; }); },
  };

  // ---------------- UI helpers ----------------
  function toast(msg, type = "info", ms = 3200) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast " + type;
    t.innerHTML = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .3s"; setTimeout(() => t.remove(), 300); }, ms);
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function renderNav() {
    const el = document.getElementById("nav");
    if (!el) return;
    const page = location.pathname.split("/").pop() || "index.html";
    const links = [
      ["guide.html", "Start Here"], ["lab.html", "Virtual Lab"], ["learn.html", "Learn"],
      ["projects.html", "Projects"], ["facility.html", "For Institutions"], ["pricing.html", "Pricing"],
    ];
    const u = auth.getUser();
    const initials = u ? u.name.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase() : "";
    el.innerHTML = `
      <nav class="nav"><div class="container nav-inner">
        <a href="index.html" class="logo"><span class="logo-mark"></span>${esc(C.brand)}</a>
        <ul class="nav-links" id="navLinks">
          ${links.map(([h, t]) => `<li><a href="${h}" class="${page === h || (page === "lesson.html" && h === "learn.html") ? "active" : ""}">${t}</a></li>`).join("")}
        </ul>
        <div class="nav-cta">
          <span id="xpChip"></span>
          ${u ? `
            ${isPro() ? '<span class="tag tag-pro">PRO</span>' : '<a href="pricing.html" class="btn btn-sm btn-primary">Upgrade</a>'}
            <div class="user-menu">
              <div class="avatar" id="avatarBtn" title="${esc(u.name)}">${esc(initials)}</div>
              <div class="user-dropdown" id="userDropdown">
                <div class="ud-head"><strong>${esc(u.name)}</strong><div class="muted" style="font-size:.82rem">${esc(u.email)}</div></div>
                <a href="dashboard.html">📊 Dashboard</a>
                <a href="learn.html">📚 My learning path</a>
                <a href="lab.html">🧪 Open lab</a>
                <a href="pricing.html">💳 Billing & plan</a>
                <button id="signOutBtn">↩ Sign out</button>
              </div>
            </div>` : `
            <a href="signin.html" class="btn btn-sm btn-ghost">Sign in</a>
            <a href="signin.html?mode=signup" class="btn btn-sm btn-primary">Start free</a>`}
          <button class="nav-toggle" id="navToggle" aria-label="Menu">☰</button>
        </div>
      </div></nav>`;
    if (QL.renderXpChip) QL.renderXpChip();
    document.getElementById("navToggle").onclick = () => document.getElementById("navLinks").classList.toggle("open");
    const av = document.getElementById("avatarBtn");
    if (av) {
      av.onclick = (e) => { e.stopPropagation(); document.getElementById("userDropdown").classList.toggle("open"); };
      document.addEventListener("click", () => document.getElementById("userDropdown")?.classList.remove("open"));
      document.getElementById("signOutBtn").onclick = () => auth.signOut();
    }
  }

  function renderFooter() {
    const el = document.getElementById("footer");
    if (!el) return;
    el.innerHTML = `
      <footer class="footer"><div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="logo"><span class="logo-mark"></span>${esc(C.brand)}</a>
            <p class="muted mt-2" style="max-width:340px">${esc(C.tagline)}. Build circuits, watch qubits come alive, and learn quantum computing from zero to pro.</p>
          </div>
          <div><h4>Platform</h4><ul>
            <li><a href="guide.html">Start Here</a></li><li><a href="lab.html">Virtual Lab</a></li>
            <li><a href="projects.html">Projects</a></li><li><a href="learn.html">Learning Path</a></li>
            <li><a href="learn.html?type=article#blog">Articles</a></li></ul></div>
          <div><h4>For</h4><ul>
            <li><a href="pricing.html">Students</a></li><li><a href="facility.html">Colleges</a></li>
            <li><a href="facility.html#contact">Institutions</a></li><li><a href="projects.html">Enthusiasts</a></li></ul></div>
          <div><h4>Company</h4><ul>
            <li><a href="pricing.html">Pricing</a></li><li><a href="facility.html#contact">Contact</a></li>
            <li><a href="mailto:${esc(C.supportEmail)}">${esc(C.supportEmail)}</a></li></ul></div>
        </div>
        <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(C.brand)}. All rights reserved.</span><span class="footer-legal"><a href="legal.html#terms">Terms</a> · <a href="legal.html#privacy">Privacy</a> · <a href="legal.html#refunds">Refunds</a></span></div>
      </div></footer>`;
  }

  // Animated starfield background
  function starfield() {
    const c = document.createElement("canvas");
    c.id = "stars";
    document.body.prepend(c);
    const ctx = c.getContext("2d");
    let stars = [];
    function resize() {
      c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio;
      stars = Array.from({ length: Math.min(160, Math.floor(innerWidth / 9)) }, () => ({
        x: Math.random() * c.width, y: Math.random() * c.height,
        r: Math.random() * 1.3 * devicePixelRatio, p: Math.random() * Math.PI * 2, s: 0.005 + Math.random() * 0.02,
      }));
    }
    resize();
    addEventListener("resize", resize);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(); return; }
    function draw() {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const s of stars) {
        s.p += s.s;
        ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.p));
        ctx.fillStyle = "#cfd8ff";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  function reveal() {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  // A cancelled subscription stays Pro until the end of the paid period
  (function expirePlan() {
    const u = auth.getUser();
    if (u && u.plan === "pro" && u.cancelAt && Date.now() > u.cancelAt) auth.update({ plan: "free", cancelAt: null });
  })();

  window.QL = { LS, auth, isPro, progress, toast, esc, config: C, renderNav };

  document.addEventListener("DOMContentLoaded", () => {
    renderNav();
    renderFooter();
    starfield();
    reveal();
  });
})();
