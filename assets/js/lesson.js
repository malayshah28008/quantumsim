// Single lesson / article / tutorial renderer with interactive widgets, quiz, completion tracking and paywall
document.addEventListener("DOMContentLoaded", () => {
  const { esc, progress, isPro, toast, auth, LS } = QL;
  const root = document.getElementById("lessonRoot");
  const posts = window.QL_POSTS;
  const levels = window.QL_LEVELS;
  const id = new URLSearchParams(location.search).get("id");
  const post = posts.find((x) => x.id === id);

  if (!post) {
    root.innerHTML = `<div class="paywall mt-3"><div class="lock">🔭</div><h2>Lesson not found</h2><p class="muted mt-1">It may have moved.</p><a class="btn btn-primary mt-2" href="learn.html">Browse all lessons</a></div>`;
    return;
  }
  document.title = `${post.title} — QubitVerse`;

  const level = levels.find((l) => l.id === post.level);
  const locked = post.type === "lesson" && !level.free && !isPro();
  const seq = posts.filter((x) => x.type === post.type);
  const idx = seq.indexOf(post);
  const prev = seq[idx - 1], next = seq[idx + 1];
  const XP = { lesson: 50, tutorial: 30, article: 20 }[post.type] || 20;
  const TYPE = { lesson: "🎓 Lesson", article: "📰 Article", tutorial: "🛠️ Tutorial" };
  const NOUN = { lesson: "the lesson", article: "reading", tutorial: "the tutorial" };

  // Build the article body; locked posts show a teaser then the paywall
  let body = post.body;
  if (locked) {
    const firstP = body.match(/<p>[\s\S]*?<\/p>/);
    body = (firstP ? firstP[0] : "") + `
      <div class="paywall mt-3">
        <div class="lock">🔒</div>
        <h3>This is a ${level.name} lesson</h3>
        <p class="muted mt-1 mb-2">Upgrade to Pro to unlock all ${level.name} and Pro lessons, advanced lab templates, noise simulation and certificates.</p>
        <a href="pricing.html?from=lesson&item=${encodeURIComponent(post.title)}" class="btn btn-primary">Unlock with Pro — $${QL.config.proPrice}/month</a>
      </div>`;
  }

  root.innerHTML = `
    <div class="lesson-layout">
      <article>
        <div class="flex gap-1 wrap items-center">
          <span class="tag tag-${post.level}">${level.emoji} ${level.name}</span>
          <span class="tag">${TYPE[post.type] || post.type}</span>
          <span class="muted" style="font-size:.88rem">⏱ ${post.minutes} min read</span>
        </div>
        <h1 style="font-size:clamp(1.9rem,4vw,2.8rem);margin:16px 0 10px">${post.emoji} ${esc(post.title)}</h1>
        <p class="lead mb-3">${esc(post.summary)}</p>
        <div class="article" id="article">${body}</div>
        ${!locked && post.quiz ? `<div class="card mt-4" id="quiz"><h2 style="font-size:1.4rem" class="mb-2">🧠 Check your understanding</h2><div id="quizBody"></div></div>` : ""}
        ${!locked ? `<div class="card mt-3 flex between items-center wrap gap-2" style="padding:20px 24px">
          <div><b id="doneTitle"></b><div class="muted" style="font-size:.88rem" id="doneSub"></div></div>
          <div class="flex gap-1 wrap">
            ${post.lab ? `<a class="btn" href="lab.html#t=${post.lab}">🧪 Try in lab</a>` : ""}
            <button class="btn btn-primary" id="completeBtn"></button>
          </div></div>` : ""}
        <div class="flex between mt-3 gap-2 wrap">
          ${prev ? `<a class="btn btn-ghost" href="lesson.html?id=${prev.id}">← ${esc(prev.title)}</a>` : "<span></span>"}
          ${next ? `<a class="btn btn-ghost" href="lesson.html?id=${next.id}">${esc(next.title)} →</a>` : ""}
        </div>
      </article>
      <aside class="lesson-side">
        <div class="card" style="padding:22px">
          <div class="muted" style="font-size:.78rem;text-transform:uppercase;letter-spacing:.1em;font-weight:600">On this page</div>
          <nav class="toc mt-1" id="toc"></nav>
        </div>
        ${post.type === "lesson" ? `<div class="card mt-2" style="padding:22px" id="trackBox"></div>` : `<div class="card mt-2" style="padding:22px" id="relatedBox"></div>`}
        ${post.lab && !locked ? `<div class="card mt-2" style="padding:22px">
          <div style="font-size:1.6rem">🧪</div><b>Hands-on</b>
          <p style="font-size:.88rem" class="mt-1 mb-2">Open the example circuit for this page in the virtual lab and experiment.</p>
          <a class="btn btn-sm btn-primary btn-block" href="lab.html#t=${post.lab}">Open in lab</a></div>` : ""}
      </aside>
    </div>`;

  // ---- Interactive widgets embedded in the body (cat box, milk, double slit…) ----
  if (!locked && window.QLWidgets) QLWidgets.mount(document.getElementById("article"));

  // ---- Reading progress bar ----
  const bar = document.createElement("div");
  bar.className = "read-progress";
  bar.innerHTML = "<i></i>";
  document.body.appendChild(bar);
  const art = root.querySelector("article");
  const onScroll = () => {
    const r = art.getBoundingClientRect();
    const total = Math.max(1, r.height - innerHeight * 0.6);
    bar.firstChild.style.width = Math.min(100, Math.max(0, (-r.top / total) * 100)) + "%";
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---- Related posts (articles & tutorials) ----
  const rel = document.getElementById("relatedBox");
  if (rel) {
    const others = seq.filter((x) => x !== post);
    rel.innerHTML = `<b>More ${post.type}s</b><ul class="lesson-list">${others.map((x) => `<li class="${progress.isDone(x.id) ? "done" : ""}"><a href="lesson.html?id=${x.id}">
      <span class="chk">${progress.isDone(x.id) ? "✓" : ""}</span>${x.emoji} ${esc(x.title)}</a></li>`).join("")}</ul>`;
  }

  // ---- Table of contents (h2 anchors) ----
  const heads = [...document.querySelectorAll("#article h2")];
  heads.forEach((h, i) => (h.id = "s" + i));
  const toc = document.getElementById("toc");
  toc.innerHTML = heads.length ? heads.map((h) => `<a href="#${h.id}">${esc(h.textContent)}</a>`).join("") + (document.getElementById("quiz") ? '<a href="#quiz">Quiz</a>' : "")
    : '<span class="muted" style="font-size:.88rem">Short read — dive in!</span>';
  if (heads.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) toc.querySelectorAll("a").forEach((a) => a.classList.toggle("cur", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "0px 0px -70% 0px" });
    heads.forEach((h) => io.observe(h));
  }

  // ---- Track box ----
  function renderTrack() {
    const box = document.getElementById("trackBox");
    if (!box) return;
    const s = window.QL_levelStats(progress.get(), post.level);
    box.innerHTML = `<div class="flex between"><b>${level.emoji} ${level.name} track</b><span class="muted">${s.pct}%</span></div>
      <div class="progress mt-1"><div style="width:${s.pct}%"></div></div>
      <ul class="lesson-list">${s.lessons.map((l) => `<li class="${progress.isDone(l.id) ? "done" : ""}"><a href="lesson.html?id=${l.id}" ${l.id === post.id ? 'style="color:var(--text);background:var(--surface-2)"' : ""}>
        <span class="chk">${progress.isDone(l.id) ? "✓" : ""}</span>${esc(l.title)}</a></li>`).join("")}</ul>`;
  }
  renderTrack();
  if (locked) return;

  // ---- Completion ----
  const btn = document.getElementById("completeBtn");
  function renderDone() {
    const done = progress.isDone(post.id);
    document.getElementById("doneTitle").textContent = done ? "✅ Completed" : `Finished ${NOUN[post.type] || "reading"}?`;
    document.getElementById("doneSub").textContent = done ? "Nice work! Your progress is saved." : `Mark it complete to earn +${XP} XP and keep your streak.`;
    btn.textContent = done ? (next ? "Next →" : "Back to path") : `✓ Mark complete (+${XP} XP)`;
  }
  btn.onclick = () => {
    if (progress.isDone(post.id)) { location.href = next ? `lesson.html?id=${next.id}` : "learn.html"; return; }
    progress.complete(post.id, XP); // badges, level-ups and the XP chip react via QL.onProgress
    toast(`🎉 +${XP} XP — ${post.type} complete!`, "success");
    if (!auth.getUser() && !LS.get("ql_guest_nudge", false)) {
      LS.set("ql_guest_nudge", true);
      setTimeout(() => toast('Tip: <a href="signin.html?mode=signup">create a free account</a> to keep your progress under your name.', "info", 6000), 900);
    }
    renderDone(); renderTrack();
  };
  renderDone();

  // ---- Quiz ----
  if (!post.quiz) return;
  const qb = document.getElementById("quizBody");
  const answers = {};
  qb.innerHTML = post.quiz.map((q, i) => `
    <div class="quiz-q" data-i="${i}">
      <div class="q">${i + 1}. ${esc(q.q)}</div>
      ${q.options.map((o, j) => `<button class="quiz-opt" data-j="${j}">${esc(o)}</button>`).join("")}
      <div class="quiz-why hidden"></div>
    </div>`).join("") + `<div id="quizResult" class="muted"></div>`;
  qb.addEventListener("click", (e) => {
    const opt = e.target.closest(".quiz-opt");
    if (!opt || opt.disabled) return;
    const wrap = opt.closest(".quiz-q");
    const i = +wrap.dataset.i, j = +opt.dataset.j, q = post.quiz[i];
    answers[i] = j === q.answer;
    wrap.querySelectorAll(".quiz-opt").forEach((b) => {
      b.disabled = true;
      if (+b.dataset.j === q.answer) b.classList.add("right");
      else if (b === opt) b.classList.add("wrong");
    });
    const why = wrap.querySelector(".quiz-why");
    why.innerHTML = (answers[i] ? "✅ <b>Correct!</b> " : "❌ <b>Not quite.</b> ") + esc(q.why);
    why.classList.remove("hidden");
    if (Object.keys(answers).length === post.quiz.length) {
      const score = Object.values(answers).filter(Boolean).length;
      const perfect = score === post.quiz.length;
      const prevBest = progress.get().quiz[post.id];
      const firstPerfect = perfect && !(prevBest && prevBest.perfect);
      progress.mutate((pr) => {
        pr.quiz[post.id] = { score: Math.max(score, prevBest ? prevBest.score : 0), total: post.quiz.length, perfect: perfect || !!(prevBest && prevBest.perfect) };
        if (firstPerfect) pr.xp += 25;
      });
      document.getElementById("quizResult").innerHTML =
        `<div class="flex between items-center wrap gap-1 mt-1"><b style="color:var(--text)">Score: ${score}/${post.quiz.length} ${perfect ? "🌟" : ""}</b>
         <span>${firstPerfect ? "+25 bonus XP for a perfect score!" : perfect ? "Perfect again!" : '<a href="#quiz" id="retry">Try again</a>'}</span></div>`;
      const r = document.getElementById("retry");
      if (r) r.onclick = (ev) => { ev.preventDefault(); location.reload(); };
      if (firstPerfect) toast("🌟 Perfect quiz! +25 XP", "success");
    }
  });
});
