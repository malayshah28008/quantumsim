// Pricing / Pro landing: live prices, "you came from a locked feature" banner, real unlock lists, plan state
document.addEventListener("DOMContentLoaded", () => {
  const { esc, config, auth, isPro } = QL;
  const $ = (id) => document.getElementById(id);
  const price = config.proPrice;

  document.querySelectorAll(".pp").forEach((e) => (e.textContent = price));
  $("perDay").textContent = (price / 30).toFixed(price % 30 ? 2 : 0);

  // ---- What Pro unlocks, built from the real content so it never drifts ----
  const levels = window.QL_LEVELS || [];
  const proLessons = (window.QL_POSTS || []).filter((x) => x.type === "lesson" && levels.find((l) => l.id === x.level && !l.free));
  const bigTemplates = (window.QSim ? QSim.TEMPLATES : []).filter((t) => t.n > config.freeMaxQubits);
  $("cntLessons").textContent = proLessons.length;
  $("cntTpl").textContent = bigTemplates.length;
  $("ulLessons").innerHTML = proLessons.map((x) =>
    `<li><a href="lesson.html?id=${x.id}"><span>${x.emoji}</span>${esc(x.title)}<em class="tag tag-${x.level}">${x.level}</em></a></li>`).join("");
  $("ulTemplates").innerHTML = bigTemplates.map((t) =>
    `<li><a href="lab.html#t=${t.id}"><span>⚛</span>${esc(t.name)}<em class="tag">${t.n} qubits</em></a></li>`).join("");

  // ---- Context banner: pricing.html?from=lesson&item=Grover's%20Search ----
  const params = new URLSearchParams(location.search);
  const from = params.get("from");
  const item = esc((params.get("item") || "").slice(0, 80));
  const WHY = {
    lesson: item ? `<b>${item}</b> is part of the Advanced &amp; Pro track.` : "Advanced &amp; Pro lessons are included in Pro.",
    project: item ? `The <b>${item}</b> project is included in Pro.` : "This project is included in Pro.",
    lab: `Circuits with 3–${config.proMaxQubits} qubits and noise simulation are Pro lab features.`,
    certificate: "Certificates are a Pro feature. Finish the path on Pro and download yours from the dashboard.",
  };
  if (WHY[from] && !isPro()) {
    const back = document.referrer && new URL(document.referrer).origin === location.origin ? document.referrer : null;
    const b = $("fromBanner");
    b.innerHTML = `<span class="fb-ico">🔒</span><span>${WHY[from]} Upgrade once and <b>everything</b> on this page unlocks.</span>
      <a href="checkout.html" class="btn btn-sm btn-primary">Unlock now →</a>${back ? `<a href="${esc(back)}" class="btn btn-sm btn-ghost">← Go back</a>` : ""}`;
    b.classList.remove("hidden");
  }

  // ---- Plan-aware buttons ----
  const u = auth.getUser();
  if (u) {
    document.querySelector(`[data-plan="${u.plan}"]`)?.classList.add("current-plan");
    $("freeBtn").href = "lab.html";
    $("freeBtn").textContent = u.plan === "free" ? "✓ Your current plan — open lab" : "Open the lab";
  }
  if (isPro()) {
    document.body.classList.remove("has-sticky-cta");
    $("passState").textContent = "✓ ACTIVE";
    $("passState").classList.add("on");
    for (const b of [$("proBtn"), $("heroCta"), ...document.querySelectorAll(".pro-cta")]) {
      b.href = "dashboard.html";
      b.textContent = "✓ You're on Pro — manage plan";
    }
  }
});
