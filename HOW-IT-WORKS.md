# QubitVerse: how everything works (plain-language guide)

This is the guide to read if you just want to know **what the site does, how to open it, what each page is for and what's still a demo**. The developer reference is in [README.md](README.md).

---

## 0. The big picture (what this is all about)

- **Bit:** a light switch, either 0 or 1. Every normal computer is built from these.
- **Qubit:** a spinning coin, a mix of 0 *and* 1 until you look. Looking makes it land on one.
- **Quantum computing:** using qubits' three superpowers to solve problems that have too many possibilities to check one by one, like designing medicines and materials, finding the best route among millions, or making and breaking codes.
  - **Superposition:** be 0 and 1 at once.
  - **Entanglement:** two qubits share one fate.
  - **Interference:** wrong answers cancel and right ones grow.
- **It is not a faster laptop.** It's a special tool for special problems.

**The flow on the site:**

| Step | Page | What you get |
|---|---|---|
| 1. 👁 Observe | Welcome screen + Start Here guide | The big idea, with no maths |
| 2. 📘 Learn | Lessons | Understanding, plus XP, ranks and badges |
| 3. 🧪 Build | Lab | Your own circuits, plus Qiskit code for real IBM machines |
| 4. 🔬 Experiment | Projects | The famous experiments, done yourself |
| 5. 🎓 Prove it | Certificate | Proof for your CV or college |

**What you get from each project (do them in this order):**

| # | Project | New idea | After it, you can… | Where it's used in the real world |
|---|---|---|---|---|
| 1 | 🪙 Quantum Coin (free) | Superposition + interference | Explain why H → H always gives 0 | The engine of every quantum algorithm |
| 2 | 🌐 Bloch Sphere (free) | Picturing a qubit | Read any qubit as a point on a globe and see what X/H/S do | How IBM and Google control real qubits |
| 3 | 🌊 Interferometer (free) | One particle, two paths | Show why looking destroys quantum behaviour | Quantum sensors, the LIGO detector |
| 4 | 🔗 Entanglement (free) | Two qubits, one fate | Build a Bell pair from H + CNOT | Unhackable keys (QKD), quantum internet |
| 5 | 🧪 Bell Test (Pro) | Proving nature is quantum | Beat the classical limit of 2 and reach ≈ 2.83 | The 2022 Nobel Prize in Physics |
| 6 | 🔍 Grover's Search (Pro) | First real algorithm | Find 1 item in 16 in 3 steps instead of ~8 | Search and optimisation, longer encryption keys |
| 7 | 📡 Teleportation (Pro) | Moving quantum information | Move a qubit's state with entanglement + 2 bits | Linking quantum computers together |

The projects page shows this as a roadmap at the top, and each project starts with an "After this, you can / Why it matters / Next" box.

---

## 1. Open it in 30 seconds

The site is plain HTML, CSS and JavaScript. There's nothing to install and no build step.

```bash
cd quantum-lab
python3 -m http.server 8000      # or: npx serve .
```

Then open **http://localhost:8000**.

You can also double-click `index.html`, but a local server is better because some browsers limit storage on `file://` pages.

---

## 2. What a visitor experiences, step by step

1. **Welcome screen ("close your eyes and tap anywhere").**
   - The screen fills with particles, and each one flickers between **two places at once**. The headline says *"Right now, this page is in superposition."*
   - When the visitor taps (or presses Enter), a ripple spreads from the tap, every particle "chooses" one of its two places, and they all fly together to spell **|0⟩ or |1⟩**. Which one is a genuine 50/50 coin toss.
   - A short caption explains: *before you looked it was both; looking made it pick one*. That's quantum measurement, taught in 5 seconds.
   - "Open your eyes →" makes the screen split like eyelids and reveals the homepage. The visitor also earns the **👁️ First Observation** badge.
   - It shows **once per browser session**. "Skip intro" or Escape skips it. A small *"👁 Replay the 'observe' intro"* link under the homepage buttons replays it, and each replay updates a running tally (e.g. "|0⟩ × 3, |1⟩ × 2") that drifts toward 50/50, just like real experiments.
   - To force it while testing, open `index.html?intro=1`.
2. **Homepage.** Shows what the product is, a live "try a qubit" demo, the learning path, gamification, pricing teaser and testimonials.
3. **Start Here guide (`guide.html`).** The beginner's door:
   - the cat-in-a-box and milk-in-coffee analogies
   - a gate playground (tap H, X, S… and watch the state change)
   - "how to run your first example in 3 clicks"
4. **Learn (`learn.html`) → Lesson (`lesson.html?id=…`).**
   - Lessons are grouped Basic → Intermediate → Advanced → Pro, each with a quiz.
   - Articles and tutorials sit alongside the lessons.
   - Finishing things earns XP.
5. **Lab (`lab.html`).** The virtual quantum computer. Tap a gate, tap a wire, press **Run**. Or pick one of the 17 ready-made examples from the dropdown.
6. **Projects (`projects.html`).** Guided experiments: entanglement, CHSH/Bell test, Grover search and teleportation.
7. **Dashboard (`dashboard.html`).** Your rank, XP, badges, daily challenge, saved circuits, progress and certificate (Pro).
8. **Pricing (`pricing.html`) → Sign in (`signin.html`) → Checkout (`checkout.html`).**
   - The Pro landing page, the account step and the payment step.
   - After paying, a receipt and "what you just unlocked" page appears.

---

## 3. Every page, and what its main buttons do

| Page | Main buttons / actions | What happens |
|---|---|---|
| **index.html** | Open the free lab · New? Start here · Replay intro | Goes to the lab or guide, or replays the welcome screen |
| **guide.html** | Gate buttons (H X Y Z S T) · Open box · Pour milk · Run | Interactive mini-demos. Trying all six gates earns the 🎛️ badge |
| **learn.html** | Track chips · lesson cards · daily challenge | Filters lessons. Locked Pro lessons link to pricing with context |
| **lesson.html** | Quiz answers · Mark complete · Next | +50 XP per lesson, +25 XP for a perfect quiz |
| **lab.html** | Gate palette · Run · Step ◀ ▶ · Undo/Redo · Save · Share · Export Qiskit · Examples · Missions | Builds and simulates circuits. Missions give +75 XP |
| **projects.html** | Run experiment · Next step | Shows real physics results, e.g. Bell correlation 100%, CHSH ≈ 2.83 |
| **dashboard.html** | Edit profile · Reset progress · Download certificate | Profile is saved in the browser. Certificate needs Pro |
| **facility.html** | Request a demo form | Validates, then emails you (or posts to your form service if configured) |
| **pricing.html** | Start free · Go Pro · Unlock now | Free → sign-up; Pro → checkout. Shows *why* you came ("Grover's Search is part of Pro") |
| **signin.html** | Sign in · Create account · Continue with Google (demo) | Creates a local account. Shows "Step 1 of 2" when heading to checkout |
| **checkout.html** | Pay $150 / month | Demo: instantly activates Pro. Real: sends to your Stripe Payment Link |

---

## 4. Free vs Pro: exactly what's locked

| | Free | Pro ($150/mo) |
|---|---|---|
| Basic + Intermediate lessons, all articles and tutorials | ✅ | ✅ |
| Advanced + Pro lessons | 🔒 | ✅ |
| Lab qubits | up to 2 | up to 5 |
| Noise simulation | 🔒 | ✅ |
| 3+ qubit examples (GHZ, W, Teleport, BV, QFT) | **view and run only** (can't edit) | full editing |
| Saved circuits | 5 | unlimited |
| Grover, CHSH, Teleport projects | 🔒 | ✅ |
| Certificate | 🔒 | ✅ |

Every lock links to `pricing.html?from=…` so the Pro page can say *what* the user tried to open.

---

## 5. Gamification rules

**XP**

| Action | XP |
|---|---|
| Finish a lesson | 50 |
| Lab mission | 75 |
| Tutorial | 30 |
| Article | 20 |
| Perfect quiz | 25 |
| Daily challenge, right answer | 30 |
| Daily challenge, wrong answer (for trying) | 10 |
| Finish the Start Here guide | 40 |

**Ranks (10).** Each rank starts at an XP threshold:

| XP | Rank |
|---|---|
| 0 | 🔭 Observer |
| 100 | 🌱 Qubit Cadet |
| 250 | 🌗 Superposer |
| 500 | 🎛️ Gate Apprentice |
| 850 | 🧩 Circuit Builder |
| 1300 | 🔗 Entangler |
| 1900 | 🌊 Interference Engineer |
| 2700 | 🧠 Algorithm Architect |
| 3700 | 🏆 Quantum Pro |
| 5000 | ⚛️ Quantum Master |

Ranking up triggers a full-screen celebration.

**Badges (20).** Examples:
- 👁️ First Observation: the welcome screen
- 🐱 Cat Whisperer: open Schrödinger's box 10 times
- 🌊 Wave Watcher: fire 300 particles through the double slit
- 🔗 Entangler: the Bell-pair mission
- 🎯 Mission Complete: all 8 missions

The full list is on the dashboard.

**Daily challenge.** One quiz question a day. It rotates automatically.

---

## 6. The quantum ideas, one line each

- **Qubit:** a coin that can be heads, tails, or *spinning*, which is both at once.
- **Superposition:** the spinning coin. **Measurement** is catching it, which forces heads or tails. (That's the welcome screen.)
- **H (Hadamard):** starts the coin spinning. |0⟩ becomes a 50/50 mix of 0 and 1.
- **X:** flips the coin, 0 ↔ 1. It's the quantum NOT.
- **S:** gives the "1" part a quarter-turn twist (phase). You can't see it in one measurement, but it changes how waves interfere later.
- **Z / T:** a half twist and an eighth twist of the same kind.
- **CX (CNOT):** "if the first qubit is 1, flip the second." H plus CX gives **entanglement**.
- **Bell state:** two qubits that always agree (00 or 11), however far apart they are.
- **GHZ:** a Bell state for 3+ qubits. All 0s or all 1s.
- **W state:** exactly **one** of three qubits is 1 (100, 010 or 001). It's sturdier: lose one qubit and the other two stay entangled.

**Run an example in 3 clicks:** Lab → *Examples* dropdown → choose "Bell pair" (or "W state") → **Run**.

---

## 7. Demo vs real: what to do before selling

| Piece | Now | To go live |
|---|---|---|
| Accounts / sign-in | Stored in the visitor's browser (localStorage). "Google" is a demo button | Add real auth (Supabase, Firebase or Auth0) |
| Payments | Demo checkout activates Pro instantly; no card is charged | Paste a Stripe Payment Link into `stripePaymentLink` in `assets/js/config.js`. Then add a Stripe webhook plus a server check so Pro can't be faked |
| Demo-request form | Opens the visitor's email app | Set `contactFormEndpoint` (Formspree or similar) in `config.js` |
| Support email / brand / price | `config.js` | Edit `supportEmail`, `brand`, `proPrice` |
| Legal | `legal.html`: Terms, Privacy, Refunds (7-day money-back on the first payment), linked from the footer, sign-up and checkout | Have a lawyer review them, and add your business name and country before taking real money |
| Hosting | GitHub Pages: `bash publish.sh` publishes to https://malayshah28008.github.io/quantumsim/ | Optional: a custom domain (Settings → Pages → Custom domain) |

---

## 8. How it was tested (and how to re-run)

Three automated suites run every page in a simulated browser as a **guest**, a **free user** and a **Pro user**:

1. **features.test.js:** every page loads without errors, all content is present, paywalls are in the right places, the Pro buying flow works end to end, and all links resolve.
2. **behaviour.test.js:** real interactions:
   - building circuits, undo/redo, missions and XP
   - free-plan limits, Pro noise, saving and sharing
   - sign-in/out, dashboard and projects (with physics checks)
   - the facility form, guide widgets
   - the **welcome screen** (tap → collapse → result → eyelids open → badge; Skip, Escape, Enter, replay, once per session)
3. **click-everything.test.js:** clicks **every** button, chip, dropdown and slider and submits every form, on every page, for all three user types (1,019 interactions). It fails if anything throws an error.

```bash
cd quantum-lab/tests
npm install      # first time only (installs jsdom)
npm test
```

Expect `✅ All suites passed`.

> The tests can't judge *looks*. Animations, colours and layout still need a quick check by eye in a real browser (desktop and phone).
