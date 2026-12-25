// Dashboard: plan & billing, progress, activity, saved circuits, badges, certificate, profile
document.addEventListener("DOMContentLoaded", () => {
  const { auth, progress, isPro, esc, toast, config } = QL;
  if (!auth.requireLogin("dashboard.html")) return;
  const $ = (id) => document.getElementById(id);
  const lessons = window.QL_POSTS.filter((x) => x.type === "lesson");
  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  const modal = $("modal");
  const openModal = (html) => { $("modalBody").innerHTML = html; modal.classList.add("open"); };
  modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest("[data-close]")) modal.classList.remove("open"); });

  function render() {
    const u = auth.getUser();
    const p = progress.get();
    const first = u.name.split(" ")[0];
    const h = new Date().getHours();
    $("greetSmall").textContent = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    $("greet").innerHTML = `Welcome back, ${esc(first)} 👋`;

    // Stats
    const done = lessons.filter((l) => p.completed[l.id]).length;
    const earned = QL.game.earned(p);
    const reads = window.QL_POSTS.filter((x) => x.type !== "lesson" && p.completed[x.id]).length;
    QL.game.renderRank($("rankCard"));
    $("stats").innerHTML = [
      [p.xp.toLocaleString(), "Total XP"], [`🔥 ${p.streak.count || 0}`, "Day streak"],
      [`${done}/${lessons.length}`, "Lessons done"], [reads, "Articles & tutorials"],
    ].map(([v, l]) => `<div class="stat-tile"><div class="v">${v}</div><div class="l">${l}</div></div>`).join("");

    const next = lessons.find((l) => !p.completed[l.id]);
    $("contBtn").href = next ? `lesson.html?id=${next.id}` : "learn.html";
    $("contBtn").textContent = next ? `Next: ${next.title} →` : "Review lessons →";

    // Level progress
    $("levels").innerHTML = window.QL_LEVELS.map((lv) => {
      const s = window.QL_levelStats(p, lv.id);
      const locked = !lv.free && !isPro();
      return `<div class="lv-row"><span>${lv.emoji} ${lv.name} ${locked ? "🔒" : ""}</span><div class="progress"><div style="width:${s.pct}%"></div></div><span class="pct">${s.done}/${s.total}</span></div>`;
    }).join("");

    // Activity, last 14 days (single series bar strip)
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      days.push({ start: d.getTime(), n: 0, label: d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) });
    }
    Object.values(p.completed).forEach((ts) => {
      const d = days.find((x) => ts >= x.start && ts < x.start + 864e5);
      if (d) d.n++;
    });
    const max = Math.max(1, ...days.map((d) => d.n));
    $("activity").innerHTML = days.map((d) => `<div class="d ${d.n ? "on" : ""}" style="height:${d.n ? 12 + (d.n / max) * 88 : 4}%" data-t="${d.label}: ${d.n} completed"></div>`).join("");

    // Saved circuits
    const circs = p.circuits || [];
    $("circCount").textContent = isPro() ? `${circs.length} saved` : `${circs.length}/${config.freeMaxSaved} on free plan`;
    $("circuits").innerHTML = circs.length ? circs.map((c, i) => `
      <div class="circ"><div class="ci">⚛</div>
        <div class="grow"><b>${esc(c.name)}</b><span class="muted" style="font-size:.82rem">${c.n} qubits · ${c.gates} gates · ${fmtDate(c.ts)}</span></div>
        <a class="btn btn-sm" href="lab.html#c=${encodeURIComponent(c.data)}">Open</a>
        <button class="btn btn-sm btn-ghost" data-del="${i}" title="Delete">🗑</button></div>`).join("")
      : `<p class="muted" style="font-size:.92rem">No saved circuits yet. Build one in the <a href="lab.html">lab</a> and press 💾 Save.</p>`;

    // Badges
    QL.game.renderBadges($("badges"));
    $("badgeCount").textContent = `${earned.length}/${QL.game.BADGES.length} unlocked`;

    // Plan box
    const roleName = { student: "Student", educator: "Educator", institution: "Institution", enthusiast: "Enthusiast" }[u.role] || "Learner";
    if (isPro()) {
      const inv = (u.invoices || []).slice(-3).reverse();
      $("planBox").innerHTML = `
        <div class="flex between items-center"><h3>Your plan</h3><span class="tag tag-pro">PRO</span></div>
        <div style="font-size:1.6rem;font-weight:800" class="mt-1">Quantum Pro</div>
        <p style="font-size:.9rem">$${config.proPrice}/month · member since ${fmtDate(u.proSince || Date.now())}</p>
        <p class="mt-1" style="font-size:.9rem">${u.cancelAt ? `⚠️ Cancelled — Pro access until <b>${fmtDate(u.cancelAt)}</b>` : u.nextBilling ? `Next charge: <b>${fmtDate(u.nextBilling)}</b>` : ""}</p>
        ${inv.length ? `<div class="mt-2"><div class="muted" style="font-size:.78rem;text-transform:uppercase;letter-spacing:.08em">Recent invoices</div>${inv.map((x) => `<div class="inv"><span>${esc(x.id)}</span><span>$${x.amount}.00 · ${fmtDate(x.date)}</span></div>`).join("")}</div>` : ""}
        ${u.cancelAt ? `<button class="btn btn-primary btn-block mt-2" id="resumeBtn">Resume subscription</button>` : `<button class="btn btn-ghost btn-block btn-sm mt-2" id="cancelBtn">Cancel subscription</button>`}`;
    } else {
      $("planBox").innerHTML = `
        <div class="flex between items-center"><h3>Your plan</h3><span class="tag tag-basic">FREE</span></div>
        <div style="font-size:1.6rem;font-weight:800" class="mt-1">Explorer</div>
        <p style="font-size:.9rem">${roleName} account · 2-qubit lab · Basic &amp; Intermediate lessons</p>
        <ul class="feature-list" style="margin:14px 0 18px">
          <li>5-qubit circuits &amp; noise</li><li>Advanced &amp; Pro lessons</li><li>CHSH, Grover &amp; Teleportation</li><li>Certificate</li></ul>
        <a href="checkout.html" class="btn btn-primary btn-block">Upgrade — $${config.proPrice}/mo</a>`;
    }

    // Certificate
    const allDone = done === lessons.length;
    $("certBox").innerHTML = `<h3>🎓 Certificate</h3>
      <p style="font-size:.9rem" class="mt-1">${allDone ? "You've completed every lesson — congratulations!" : `Complete all ${lessons.length} lessons to earn your QubitVerse certificate. (${done}/${lessons.length})`}</p>
      <div class="progress mt-1 mb-2"><div style="width:${Math.round((done / lessons.length) * 100)}%"></div></div>
      ${!isPro() ? '<a class="btn btn-sm btn-block" href="pricing.html?from=certificate">🔒 Certificates are a Pro feature</a>'
        : `<button class="btn btn-sm btn-block ${allDone ? "btn-primary" : ""}" id="certBtn" ${allDone ? "" : "disabled"}>View certificate</button>`}`;

    // Profile
    $("pName").value = u.name;
    $("pRole").value = u.role || "student";

    // Wire dynamic buttons
    const cb = $("cancelBtn");
    if (cb) cb.onclick = () => openModal(`<h3>Cancel your Pro subscription?</h3>
      <p class="text-2 mt-1">You'll keep Pro until <b>${fmtDate(u.nextBilling || Date.now())}</b>. After that you'll return to the free Explorer plan. Your progress and circuits are kept.</p>
      <div class="flex gap-1 mt-3" style="justify-content:flex-end"><button class="btn btn-ghost" data-close>Keep Pro</button><button class="btn btn-danger" id="confirmCancel">Cancel subscription</button></div>`);
    const rb = $("resumeBtn");
    if (rb) rb.onclick = () => { auth.update({ cancelAt: null }); toast("Subscription resumed 🎉", "success"); render(); };
    const cert = $("certBtn");
    if (cert) cert.onclick = () => openModal(`<div class="cert" id="certPrint">
        <div style="letter-spacing:.3em;font-size:.8rem;color:#666">CERTIFICATE OF COMPLETION</div>
        <h2 class="mt-2">${esc(config.brand)} Quantum Computing Path</h2>
        <p class="mt-2">This certifies that</p>
        <div class="who">${esc(u.name)}</div>
        <p>has completed all ${lessons.length} lessons from Basic to Pro, earning ${p.xp.toLocaleString()} XP.</p>
        <p class="mt-2" style="color:#666;font-size:.9rem">Issued ${fmtDate(Date.now())} · ID ${esc(btoa(u.email).slice(0, 10).toUpperCase())}</p>
      </div>
      <div class="flex gap-1 mt-2" style="justify-content:flex-end"><button class="btn btn-ghost" data-close>Close</button><button class="btn btn-primary" onclick="window.print()">🖨 Print / Save PDF</button></div>`);
  }

  document.addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (del) {
      const p = progress.get();
      const [c] = p.circuits.splice(+del.dataset.del, 1);
      progress.save(p);
      toast(`Deleted “${esc(c.name)}”`);
      render();
    }
    if (e.target.id === "confirmCancel") {
      const u = auth.getUser();
      auth.update({ cancelAt: u.nextBilling || Date.now() });
      modal.classList.remove("open");
      toast("Subscription cancelled. Pro stays active until the end of your billing period.");
      render();
    }
    if (e.target.id === "confirmReset") {
      const p = progress.get();
      progress.save({ completed: {}, quiz: {}, xp: 0, streak: { last: null, count: 0 }, circuits: p.circuits || [], flags: {}, daily: {} });
      QL.renderXpChip();
      QL.game.renderDaily($("daily"));
      modal.classList.remove("open");
      toast("Learning progress reset.");
      render();
    }
  });

  $("profileForm").onsubmit = (e) => {
    e.preventDefault();
    const name = $("pName").value.trim();
    if (name.length < 2) return toast("Please enter your name.", "error");
    auth.update({ name, role: $("pRole").value });
    QL.renderNav();
    toast("Profile saved ✓", "success");
    render();
  };
  $("resetBtn").onclick = () => openModal(`<h3>Reset learning progress?</h3><p class="text-2 mt-1">This clears completed lessons, quiz scores, XP, rank, badges and your streak. Saved circuits are kept. This can't be undone.</p>
    <div class="flex gap-1 mt-3" style="justify-content:flex-end"><button class="btn btn-ghost" data-close>Keep my progress</button><button class="btn btn-danger" id="confirmReset">Reset progress</button></div>`);

  QL.game.renderDaily($("daily"));
  $("daily").addEventListener("daily-answered", render);
  render();
});
