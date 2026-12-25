// ============================================================
//  SITE CONFIG — edit these values to brand & monetize the site
// ============================================================
window.QL_CONFIG = {
  brand: "QubitVerse",
  tagline: "The friendliest virtual quantum lab on the web",
  supportEmail: "hello@qubitverse.io",

  // Pro plan price (USD / month)
  proPrice: 150,

  // ---- REAL PAYMENTS ----
  // Create a recurring Payment Link in your Stripe dashboard
  // (Products → Add product → $150 / month → Create payment link)
  // and paste it here, e.g. "https://buy.stripe.com/xxxxxxxx".
  // When set, the checkout page sends users to Stripe's secure page.
  // When empty, the checkout runs in DEMO mode (no real charge).
  stripePaymentLink: "",

  // ---- CONTACT / DEMO-BOOKING FORM ----
  // Paste a form endpoint (e.g. https://formspree.io/f/xxxx) to receive
  // institution enquiries by email. When empty, the form opens the visitor's
  // email app addressed to supportEmail instead.
  contactFormEndpoint: "",

  // Free plan limits (Pro removes them)
  freeMaxQubits: 2,
  proMaxQubits: 5,
  freeMaxSaved: 5,
};
