// Checkout: Stripe Payment Link (real) or validated demo card form
document.addEventListener("DOMContentLoaded", () => {
  const { auth, toast, config } = QL;
  if (!auth.requireLogin("checkout.html")) return;
  const $ = (id) => document.getElementById(id);
  const user = auth.getUser();
  const params = new URLSearchParams(location.search);

  document.querySelectorAll(".pp").forEach((e) => (e.textContent = config.proPrice));
  const nextCharge = new Date(); nextCharge.setMonth(nextCharge.getMonth() + 1);
  const nextStr = nextCharge.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  $("nextDate").textContent = nextStr;
  $("whoami").textContent = user.email;

  function activatePro(ref) {
    const invoices = (user.invoices || []).concat([{ id: ref, amount: config.proPrice, date: Date.now() }]);
    auth.update({ plan: "pro", proSince: Date.now(), nextBilling: nextCharge.getTime(), cancelAt: null, invoices });
    $("checkout").classList.add("hidden");
    $("success").classList.remove("hidden");
    $("stepper").querySelectorAll("li").forEach((li) => {
      li.className = "done";
      li.querySelector(".dot").textContent = "✓";
    });
    $("rcRef").textContent = ref;
    $("rcAmt").textContent = `$${config.proPrice}.00`;
    $("rcEmail").textContent = user.email;
    $("rcNext").textContent = nextStr;
    QL.renderNav();
    window.scrollTo(0, 0);
  }

  if (QL.isPro() && !params.get("paid")) {
    $("stepper").classList.add("hidden");
    $("checkout").innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:50px">
      <div style="font-size:3rem">⭐</div><h2 class="mt-1">You're already on Pro</h2>
      <p class="muted mt-1 mb-3">Manage your subscription from the dashboard.</p><a class="btn btn-primary" href="dashboard.html">Go to dashboard</a></div>`;
    return;
  }

  // Return from Stripe: configure your Payment Link's "after payment" redirect to
  //   https://YOUR-SITE/checkout.html?paid=1
  // NOTE: this client-side unlock is for the static version only. In production,
  // grant Pro from a Stripe webhook on your server (see README).
  if (params.get("paid") && config.stripePaymentLink) { activatePro("STRIPE-" + Date.now().toString(36).toUpperCase()); return; }

  if (config.stripePaymentLink) {
    $("stripeMode").classList.remove("hidden");
    $("stripeBtn").onclick = () => {
      const url = new URL(config.stripePaymentLink);
      url.searchParams.set("prefilled_email", user.email);
      url.searchParams.set("client_reference_id", user.email.replace(/[^\w-]/g, "_"));
      location.href = url.toString();
    };
    return;
  }

  // ---------------- Demo card form ----------------
  const form = $("payForm");
  form.classList.remove("hidden");
  $("secureNote").textContent = "🧪 Demo mode: no card is charged.";
  $("email").value = user.email;
  $("name").value = user.name;
  $("ccName").textContent = user.name;

  const brandOf = (n) => /^4/.test(n) ? "VISA" : /^(5[1-5]|2[2-7])/.test(n) ? "MASTERCARD" : /^3[47]/.test(n) ? "AMEX" : /^6(011|5)/.test(n) ? "DISCOVER" : /^35/.test(n) ? "JCB" : n ? "CARD" : "";
  const luhn = (n) => {
    let sum = 0, alt = false;
    for (let i = n.length - 1; i >= 0; i--) {
      let d = +n[i];
      if (alt) { d *= 2; if (d > 9) d -= 9; }
      sum += d; alt = !alt;
    }
    return n.length >= 13 && sum % 10 === 0;
  };

  $("num").addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
    const amex = /^3[47]/.test(digits);
    e.target.value = amex ? digits.replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, (m, a, b, c) => [a, b, c].filter(Boolean).join(" ")) : digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    const b = brandOf(digits);
    $("brandTag").textContent = b;
    $("ccBrand").textContent = b || "CARD";
    $("ccNum").textContent = (digits + "•".repeat(Math.max(0, 16 - digits.length))).replace(/(.{4})(?=.)/g, "$1 ");
  });
  $("exp").addEventListener("input", (e) => {
    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
    e.target.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d;
    $("ccExp").textContent = d.length ? (d.slice(0, 2) + "/" + d.slice(2)).padEnd(5, "•") : "MM/YY";
  });
  $("cvc").addEventListener("input", (e) => (e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4)));
  $("name").addEventListener("input", (e) => ($("ccName").textContent = e.target.value || "Your name"));

  function setErr(field, msg) {
    const el = form.querySelector(`[data-for="${field}"]`);
    if (el) el.textContent = msg || "";
    const inp = $(field);
    if (inp && inp.classList) inp.classList.toggle("invalid", !!msg);
    return !msg;
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    const digits = $("num").value.replace(/\D/g, "");
    const [mm, yy] = $("exp").value.split("/").map((s) => parseInt(s, 10));
    const now = new Date();
    const expOk = mm >= 1 && mm <= 12 && yy >= 0 && new Date(2000 + yy, mm, 1) > now;
    const cvcLen = /^3[47]/.test(digits) ? 4 : 3;
    const ok = [
      setErr("name", $("name").value.trim().length < 2 ? "Enter the name on your card." : ""),
      setErr("num", !luhn(digits) ? "That card number isn't valid." : ""),
      setErr("exp", !expOk ? "Enter a valid future expiry date." : ""),
      setErr("cvc", $("cvc").value.length !== cvcLen ? `CVC must be ${cvcLen} digits.` : ""),
      setErr("zip", $("zip").value.trim().length < 3 ? "Enter your postal code." : ""),
      setErr("agree", !$("agree").checked ? "Please authorise the monthly charge." : ""),
    ].every(Boolean);
    if (!ok) { toast("Please fix the highlighted fields.", "error"); return; }

    const btn = $("payBtn");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Processing…';
    setTimeout(() => {
      // Common Stripe test card for a decline
      if (digits === "4000000000000002") {
        btn.disabled = false;
        btn.innerHTML = `Pay $${config.proPrice} &amp; upgrade`;
        setErr("num", "Your card was declined. Try another card.");
        toast("Card declined (test card).", "error");
        return;
      }
      activatePro("DEMO-" + Date.now().toString(36).toUpperCase());
      toast("🎉 Payment successful — Pro unlocked!", "success");
    }, 1600);
  };
});
