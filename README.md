# QubitVerse — Virtual Quantum Lab

**Live site:** https://malayshah28008.github.io/quantumsim/  ·  [![Tests](https://github.com/malayshah28008/quantumsim/actions/workflows/tests.yml/badge.svg)](https://github.com/malayshah28008/quantumsim/actions/workflows/tests.yml)

> New here? Read **[HOW-IT-WORKS.md](HOW-IT-WORKS.md)** for the plain-language tour of every page, the free vs Pro split, the XP rules, the demo vs real status and how to run the tests.

A complete, zero-dependency website for teaching and selling quantum computing:

| Page | What it does |
|---|---|
| `index.html` | Landing page with an animated Bloch-sphere hero and an interactive one-qubit demo |
| `guide.html` | **Start here**: 10-minute beginner guide. Covers what a qubit is, the H / X / S gates (interactive), the famous states (Bell, GHZ, **W**), and how to run an example in 4 steps, plus a cheat-sheet and FAQ |
| `lab.html` | **Virtual lab**: drag-and-drop circuit editor (up to 5 qubits), live Bloch spheres, probabilities and shots, noise, step-by-step playback, explanations, missions, share links, Qiskit export |
| `projects.html` | Animated projects: **Quantum Entanglement + CHSH Bell test**, Quantum Coin, Bloch Sphere Explorer, Photon Interferometer, Grover Search, Quantum Teleportation |
| `learn.html` | Tracked learning path (Basic → Intermediate → Advanced → Pro), rank, daily challenge, XP, streaks, badges, featured everyday explainers, searchable blog of lessons, tutorials and articles |
| `lesson.html?id=…` | Lesson reader with worked examples, code, quiz, "Try in lab" and completion tracking |
| `pricing.html` | **Pro landing page**: hero, Pro pass, plans, a live "what Pro unlocks" list, how upgrading works, comparison, FAQ and a mobile sticky CTA. Locked features link here as `?from=lesson|project|lab|certificate&item=…` to show why the visitor landed |
| `checkout.html` | 3-step checkout (Account → Payment → Start learning), Stripe Payment Link or demo card form, then a "Welcome to Pro" page with receipt and shortcuts to everything unlocked |
| `signin.html` | Sign in / create account (email + demo Google/GitHub buttons) |
| `dashboard.html` | Plan and billing, progress, activity, saved circuits, badges, certificate, profile |
| `facility.html` | Lab facility for colleges and institutions, with packages and a demo-booking form |

## Run it

No build step. Either open `index.html` in a browser, or serve the folder:

```bash
cd quantum-lab
python3 -m http.server 8000     # then visit http://localhost:8000
```

## Deploy

### GitHub Pages (set up for this repo)

```bash
bash publish.sh
```

The script asks for your GitHub username and a token (input is hidden and never saved). It then:
- creates the `qubitverse` repo if it doesn't exist
- pushes the code
- turns on GitHub Pages

The site goes live at `https://<username>.github.io/quantumsim/` within 1–2 minutes. Run the same command to publish later changes.

Token: github.com/settings/tokens → *Generate new token (classic)* → tick **repo** and **workflow**.

Repo extras:
- `.nojekyll`: serve files as-is
- `404.html`: themed "page not found"
- `robots.txt` + `sitemap.xml`: for search engines
- `.github/workflows/tests.yml`: runs all test suites on every push
- `LICENSE`: all rights reserved; the code is public only so Pages can host it

### Other hosts

Upload the folder to any static host:

- **Netlify**: drag-and-drop the folder at app.netlify.com/drop
- **Vercel**: `npx vercel` inside the folder

## Customise — `assets/js/config.js`

```js
brand: "QubitVerse",          // site name everywhere
supportEmail: "hello@…",      // shown in footer / contact
proPrice: 150,                // Pro price shown across the site
stripePaymentLink: "",        // ← paste your Stripe link to take real payments
contactFormEndpoint: "",      // ← e.g. a Formspree URL to receive institution enquiries
freeMaxQubits: 2, proMaxQubits: 5, freeMaxSaved: 5,
```

Lessons live in `assets/js/lessons-data.js`. Full articles (Schrödinger's cat, milk-in-coffee decoherence, double slit, famous states, history, myths…) and step-by-step tutorials live in `assets/js/articles-data.js`. To add a post, push an object to `QL_POSTS` with an id, `type` (`lesson` / `article` / `tutorial`), level, title, summary, HTML body and optional quiz. Articles and tutorials are always free; lessons above Basic need Pro.

Put an interactive demo inside any post body with a placeholder such as `<div data-widget="cat"></div>`. Available widgets: `cat`, `milk`, `slit`, `states`, `gates`, and `runner` (with `data-ids="bell,ghz"` and `data-start="bell"`).

## Taking real payments (Stripe)

1. Create a Stripe account → **Product catalogue → Add product** → "QubitVerse Pro", **$150, recurring monthly**.
2. Click **Create payment link**. Under *After payment*, choose "Don't show confirmation page" and redirect to
   `https://YOUR-SITE/checkout.html?paid=1`.
3. Paste the link (e.g. `https://buy.stripe.com/abc123`) into `stripePaymentLink`.
4. Enable the **customer portal** in Stripe so subscribers can cancel or update their cards.

The checkout page then sends users to Stripe's hosted, PCI-compliant page with their email prefilled.

## ⚠️ Important: what is demo-only

This version runs **entirely in the browser**, so it can be hosted for free with no server. That means:

- **Accounts are stored in the visitor's browser (localStorage).** They don't sync across devices, and a technical user could edit them, for example to set their own plan to "pro".
- **Without a Stripe link, checkout is a demo.** It validates card format (Luhn, expiry, CVC) but charges nothing. Test card: `4242 4242 4242 4242`. Decline test: `4000 0000 0000 0002`.
- **With a Stripe link, the real charge happens on Stripe.** However, the Pro unlock on return (`?paid=1`) is still client-side.
- **Some Institution offerings are sales promises, not built features yet**: instructor dashboard/class reports, SSO and invoicing. Deliver them manually or build them before selling those packages.

### Going to production (recommended before charging real customers)

1. **Auth**: replace `QL.auth` in `assets/js/common.js` with Firebase Auth, Supabase Auth, Clerk or Auth0. They give you real Google/GitHub login, password reset and cross-device accounts.
2. **Database**: store progress and saved circuits in Supabase or Firestore instead of localStorage. Only `QL.progress` and `QL.auth` touch storage, so the swap is contained.
3. **Payments**: add a small server function (Netlify/Vercel/Supabase function) that receives Stripe's `checkout.session.completed` and `customer.subscription.deleted` **webhooks**. It should set the user's plan in your database. Then make `QL.isPro()` read from there.
4. **Legal**: add Terms of Service, a Privacy Policy and a refund policy (required by Stripe), and update the support email.

## Tech notes

- `assets/js/quantum.js` is an exact state-vector simulator with gates H, X, Y, Z, S, T, RX, RY, RZ, CX, CZ, CP, SWAP and M. It also includes depolarizing and readout noise, Bloch vectors from reduced density matrices and Dirac formatting. It also runs in Node: `node -e "const Q=require('./assets/js/quantum.js')"`.
- `assets/js/bloch.js` is a canvas Bloch-sphere renderer (drag to rotate, animated transitions, trails).
- `assets/js/intro.js` is the homepage welcome screen ("close your eyes and tap anywhere"). It shows once per browser session (sessionStorage `ql_intro_seen`). Force it with `index.html?intro=1`, or call `QLIntro.start()`. Observing awards the 👁️ First Observation badge.
- `assets/js/game.js` holds the gamification: 10 ranks, 20 badges, a rotating daily challenge, the level-up celebration, and the header XP chip. All XP goes through `QL.progress.mutate()`, which fires `QL.onProgress` so badges and level-ups are detected in one place. Edit `RANKS`, `BADGES` or `DAILY` there.
- `assets/js/widgets.js` mounts the interactive article demos (`QLWidgets.mount(root)`); it auto-runs on page load.
- Lab missions don't count when you just load a ready-made example. You have to build the circuit yourself.
- No frameworks and no external JS. The only network request is Google Fonts.
