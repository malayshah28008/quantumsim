// Learn page: rank, daily challenge, progress overview, tracks, badges and searchable post grid
document.addEventListener("DOMContentLoaded", () => {
  const { esc, progress, isPro, auth, game } = QL;
  const posts = window.QL_POSTS;
  const levels = window.QL_LEVELS;
  const lessons = posts.filter((x) => x.type === "lesson");
  const articles = posts.filter((x) => x.type === "article");
  // Only lessons are gated by plan — articles and tutorials are free for everyone
  const canRead = (post) => post.type !== "lesson" || levels.find((l) => l.id === post.level).free || isPro();
  const TYPE = { lesson: "🎓 Lesson", article: "📰 Article", tutorial: "🛠️ Tutorial" };
  const $ = (id) => document.getElementById(id);
  let p = progress.get();

  if (!auth.getUser()) $("guestNote").classList.remove("hidden");
  if (p.completed.guide) {
    $("startBanner").querySelector("b").textContent = "Need a refresher? The Start Here guide is always available.";
    $("startBanner").querySelector(".btn").textContent = "Open guide →";
  }

  // ---- Rank, stats & badges (re-rendered whenever XP changes on this page) ----
  function renderOverview() {
    p = progress.get();
    game.renderRank($("rankCard"));
    const doneCount = lessons.filter((l) => p.completed[l.id]).length;
    const read = articles.filter((a) => p.completed[a.id]).length;
    $("stats").innerHTML = [
      [`${doneCount}/${lessons.length}`, "Lessons completed"],
      [`${read}/${articles.length}`, "Articles read"],
      [`🔥 ${p.streak.count || 0}`, "Day streak"],
      [`${game.earned(p).length}/${game.BADGES.length}`, "Badges unlocked"],
    ].map(([v, l]) => `<div class="stat-tile"><div class="v">${v}</div><div class="l">${l}</div></div>`).join("");
    game.renderBadges($("badges"));
  }
  game.renderDaily($("daily"));
  $("daily").addEventListener("daily-answered", renderOverview);
  renderOverview();

  // ---- Featured everyday-explainer articles ----
  const FEATURED = ["schrodingers-cat", "everyday-analogies", "double-slit", "famous-states"];
  $("featured").innerHTML = FEATURED.map((id) => posts.find((x) => x.id === id)).filter(Boolean).map((x) => `
    <a class="card card-hover feature-story" href="lesson.html?id=${x.id}">
      <div class="fs-emoji">${x.emoji}</div>
      <h3>${esc(x.title)}</h3>
      <p class="small">${esc(x.summary)}</p>
      <span class="fs-foot">${p.completed[x.id] ? '<span class="done-pill">✓ Read</span>' : `⏱ ${x.minutes} min · interactive`}</span>
    </a>`).join("");

  // ---- Continue button: first unfinished, readable lesson ----
  const doneCount = lessons.filter((l) => p.completed[l.id]).length;
  const next = lessons.find((l) => !p.completed[l.id] && canRead(l)) || lessons.find((l) => !p.completed[l.id]);
  const cBtn = $("continueBtn");
  if (next) { cBtn.href = `lesson.html?id=${next.id}`; cBtn.textContent = `${doneCount ? "Continue" : "Start"}: ${next.title} →`; }
  else { cBtn.href = "dashboard.html"; cBtn.textContent = "🏆 All done — view dashboard"; }

  // ---- Tracks ----
  $("tracks").innerHTML = levels.map((lv) => {
    const s = window.QL_levelStats(p, lv.id);
    const locked = !lv.free && !isPro();
    return `<div class="card level-card">
      <div class="lv-top"><span class="lv-emoji">${lv.emoji}</span>
        ${locked ? '<a href="pricing.html?from=lesson" class="tag tag-pro">🔒 PRO</a>' : `<span class="tag tag-${lv.id}">${lv.free ? "Free" : "Unlocked"}</span>`}</div>
      <h3>${lv.name}</h3>
      <p style="font-size:.88rem">${lv.desc}</p>
      <div class="lv-meta"><span>${s.done}/${s.total} lessons</span><span>${s.pct}%</span></div>
      <div class="progress"><div style="width:${s.pct}%"></div></div>
      <ul class="lesson-list">
        ${s.lessons.map((l) => `<li class="${p.completed[l.id] ? "done" : ""}"><a href="lesson.html?id=${l.id}">
          <span class="chk">${p.completed[l.id] ? "✓" : ""}</span>${esc(l.title)}${locked ? '<span class="lock-i">🔒</span>' : ""}</a></li>`).join("")}
      </ul>
    </div>`;
  }).join("");

  // ---- Post grid with filters ----
  const params = new URLSearchParams(location.search);
  let fLevel = "all", fType = TYPE[params.get("type")] ? params.get("type") : "all", q = "";
  const chip = (group, val, label, cur) => `<button class="chip ${cur === val ? "active" : ""}" data-g="${group}" data-v="${val}" aria-pressed="${cur === val}">${label}</button>`;
  function renderChips() {
    $("levelChips").innerHTML = chip("level", "all", "All levels", fLevel) + levels.map((l) => chip("level", l.id, `${l.emoji} ${l.name}`, fLevel)).join("");
    $("typeChips").innerHTML = chip("type", "all", "All types", fType) +
      Object.entries(TYPE).map(([t, label]) => chip("type", t, `${label}s (${posts.filter((x) => x.type === t).length})`, fType)).join("");
  }
  function renderPosts() {
    const list = posts.filter((x) =>
      (fLevel === "all" || x.level === fLevel) && (fType === "all" || x.type === fType) &&
      (!q || (x.title + " " + x.summary + " " + x.id).toLowerCase().includes(q)));
    $("noPosts").classList.toggle("hidden", list.length > 0);
    $("posts").innerHTML = list.map((x) => `
      <a class="card card-hover post-card" href="lesson.html?id=${x.id}">
        <div class="post-emoji">${x.emoji}</div>
        <div class="post-meta"><span class="tag tag-${x.level}">${x.level}</span><span class="tag">${TYPE[x.type] || x.type}</span>${canRead(x) ? "" : '<span class="tag tag-lock">🔒 Pro</span>'}</div>
        <h3>${esc(x.title)}</h3>
        <p style="font-size:.9rem">${esc(x.summary)}</p>
        <div class="post-foot"><span>⏱ ${x.minutes} min</span>${p.completed[x.id] ? '<span class="done-pill">✓ Completed</span>' : x.quiz ? `<span>${x.quiz.length}-question quiz</span>` : ""}</div>
      </a>`).join("");
  }
  document.querySelector(".filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    if (b.dataset.g === "level") fLevel = b.dataset.v; else fType = b.dataset.v;
    renderChips(); renderPosts();
  });
  $("search").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); renderPosts(); });
  renderChips(); renderPosts();
});
