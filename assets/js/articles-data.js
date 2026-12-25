// ============================================================
//  Long-form articles + hands-on tutorials (free for everyone).
//  Appended to QL_POSTS. Articles may embed interactive widgets
//  with <div data-widget="cat|milk|slit|states|runner|gates">.
// ============================================================
window.QL_POSTS.push(
  // ===================== ARTICLES =====================
  {
    id: "schrodingers-cat", type: "article", level: "basic", emoji: "🐱", minutes: 9,
    title: "Schrödinger's Cat, Explained Properly",
    summary: "The most famous cat in science: what the thought experiment really says, what it doesn't, and how it maps onto a qubit. With an interactive box you can open yourself.",
    lab: "coin",
    body: `
<p>In 1935 the Austrian physicist <b>Erwin Schrödinger</b> described a cat, a box and a vial of poison. He wasn't being cruel. He was trying to show how <i>strange</i> quantum theory becomes when you apply it to everyday objects. Ninety years later his cat is the best-known image in all of physics, and also one of the most misunderstood.</p>

<h2>The set-up</h2>
<p>Put a cat in a sealed box together with:</p>
<ul>
<li>a tiny amount of radioactive material: a single atom, say, that has a 50% chance of decaying within one hour (one <b>half-life</b>);</li>
<li>a Geiger counter that detects the decay;</li>
<li>a hammer that the counter triggers, which breaks a vial of poison.</li>
</ul>
<p>If the atom decays, the cat dies. If it doesn't, the cat lives. After one hour, what is the state of the cat?</p>

<h2>Where the quantum part is</h2>
<p>The cat itself isn't special. The <b>atom</b> is. Quantum theory doesn't say "the atom has decayed or not, we just don't know which." It says the atom is in a <b>superposition</b>:</p>
<div class="formula">|atom⟩ = 0.71 |not decayed⟩ + 0.71 |decayed⟩</div>
<p>The numbers 0.71 are <b>amplitudes</b>. Square them and you get probabilities: 0.71² ≈ 0.5, so 50% each. If the rules of quantum mechanics apply to everything (and nobody has found where they stop), then the Geiger counter, the hammer and the cat all get swept into the superposition too:</p>
<div class="formula">|box⟩ = 0.71 |not decayed, cat alive⟩ + 0.71 |decayed, cat dead⟩</div>
<p>That's the "alive and dead at the same time" you've heard about. Schrödinger thought this was <b>absurd</b>, and that was his point. He was asking: where exactly does the quantum blur end and the definite everyday world begin?</p>

<h2>Try it yourself</h2>
<p>Slide the time to change the odds (the longer the cat is in the box, the more likely the atom has decayed), then open the box. Open it many times and compare your tally with the odds.</p>
<div data-widget="cat"></div>

<h2>What "both at once" does NOT mean</h2>
<ul>
<li><b>It's not flickering.</b> The cat isn't switching rapidly between alive and dead.</li>
<li><b>It's not just ignorance.</b> In quantum theory, "it was secretly one or the other all along" gives the wrong predictions for small systems. Superpositions can <b>interfere</b>, and that's something a hidden coin flip can never do. (See <a href="lesson.html?id=double-slit">the double-slit experiment</a>.)</li>
<li><b>It's not about the cat being clever or conscious.</b> The cat plays the same role as a light bulb would.</li>
</ul>

<h2>Opening the box = measurement</h2>
<p>When you open the box you always see one definite result: a live cat or a dead one, never a blur. In quantum language you've made a <b>measurement</b>, and the superposition has <b>collapsed</b> to one outcome. The chance of each outcome is the square of its amplitude. Look again and you see the same thing: once measured, the result sticks.</p>
<div class="callout"><b>Qubit translation:</b> alive = |0⟩, dead = |1⟩. The half-life slider is like a rotation gate (Ry) that tips the qubit from |0⟩ toward |1⟩. "Open the box" is the <b>M</b> (measure) gate in the lab.</div>

<h2>So is a real cat ever in a superposition?</h2>
<p>In practice, no, and the reason is called <b>decoherence</b>. A warm cat, a Geiger counter and the air in the box bump into each other trillions of times per second. Every bump leaks a little information about "decayed or not" into the environment. Within a tiny fraction of a second the two branches can no longer interfere, and the box behaves exactly like an ordinary "one or the other" situation, <b>long before anyone opens the lid</b>.</p>
<p>That's why the Geiger counter, not your eyes, is effectively the "measurement". It's also why quantum computers are so hard to build: a qubit is a cat that must be kept perfectly isolated, often at temperatures colder than outer space.</p>
<div class="callout">🥛 <b>Everyday picture:</b> decoherence is like a drop of milk in coffee. Once it has spread out, you can't collect it back. Try the <a href="lesson.html?id=everyday-analogies">milk-in-coffee demo</a>.</div>

<h2>Do physicists agree on what really happens?</h2>
<p>No, and this is still an open question called the <b>measurement problem</b>. Some popular views:</p>
<ul>
<li><b>Copenhagen:</b> the wave function is a tool for predicting results. Asking what the cat "really is" before you look isn't meaningful.</li>
<li><b>Many-worlds:</b> nothing collapses. Both outcomes happen, in branches that can no longer affect each other.</li>
<li><b>Objective collapse:</b> superpositions of big objects collapse by themselves, due to new physics not yet discovered.</li>
</ul>
<p>All of them make the same predictions for every experiment done so far. The maths works perfectly. What it <i>means</i> is still debated.</p>

<h2>Real "cat states" in the lab</h2>
<p>Scientists have pushed superposition to bigger and bigger objects. Molecules made of about 2,000 atoms have been sent through interference experiments (2019), and superconducting circuits containing billions of electrons have been put into superpositions. In quantum computing, a state like <span class="ket">(|000⟩ + |111⟩)/√2</span>, where many qubits are all 0 or all 1 together, is literally nicknamed a <b>cat state</b>. You can build one in the lab with the <a href="lab.html#t=ghz">GHZ example</a>.</p>

<h2>Key takeaways</h2>
<ul>
<li>The cat is a <b>thought experiment</b> meant to show how odd quantum rules look at large scales.</li>
<li>Superposition means amplitudes that can interfere, not "secretly one or the other".</li>
<li>Measurement gives one definite answer, with probability = amplitude².</li>
<li>Decoherence explains why everyday objects never <i>look</i> blurry.</li>
</ul>`,
    quiz: [
      { q: "In the thought experiment, which part is truly quantum?", options: ["The cat", "The radioactive atom", "The hammer", "The box"], answer: 1, why: "The atom's decay is a quantum event; the rest of the chain just amplifies it to everyday size." },
      { q: "An amplitude of 0.71 corresponds to a probability of about…", options: ["71%", "50%", "29%", "100%"], answer: 1, why: "Probability = amplitude² = 0.71² ≈ 0.5." },
      { q: "Why don't we see real cats in superposition?", options: ["Cats are too smart", "Decoherence: the environment constantly 'measures' big warm objects", "Boxes are never sealed", "Quantum theory only applies to light"], answer: 1, why: "Interactions with the environment destroy interference almost instantly for large objects." },
    ],
  },
  {
    id: "everyday-analogies", type: "article", level: "basic", emoji: "🥛", minutes: 10,
    title: "Quantum Ideas in Everyday Life: Milk, Coins, Gloves & More",
    summary: "Milk in coffee, a spinning coin, the fridge light, a pair of gloves, noise-cancelling headphones and sunglasses: six everyday pictures of quantum ideas, and where each one breaks down.",
    lab: "interference",
    body: `
<p>Quantum physics describes a world we never see directly, so we borrow everyday pictures to talk about it. A good analogy gets you 80% of the way there. A great teacher also tells you <b>where the analogy breaks</b>, because that's exactly where the quantum magic lives. Here are six of the best.</p>

<h2>1. A spinning coin → superposition</h2>
<p>A coin lying on the table is heads or tails: that's a classical bit. Set it spinning and it's, loosely speaking, "both" until it lands. That's the usual picture of a qubit in superposition, made by the <b>H gate</b>.</p>
<div class="callout"><b>Where it breaks:</b> a spinning coin is actually heads <i>or</i> tails at every instant; we just can't tell. A qubit isn't. Proof: spin a coin twice and it's still random. Apply H twice to a qubit and it returns to |0⟩ <b>every time</b>, because the two paths to |1⟩ cancel. Try the <a href="lab.html#t=interference">Interference example</a>.</div>

<h2>2. Milk in coffee → decoherence</h2>
<p>Pour a drop of milk into black coffee. At first it's a neat white blob. Stir, and it spreads until the cup is evenly beige. Now try to <b>un-stir</b> it. You can't. The information about "where the milk was" has spread over trillions of molecules.</p>
<div data-widget="milk"></div>
<p>A qubit in superposition is like that neat drop of milk. Every stray photon, vibration or bit of heat that touches it "stirs" a bit of its quantum information into the environment. Once spread out, the superposition can't be gathered back, and the qubit behaves like an ordinary random bit. This is <b>decoherence</b>, the number-one enemy of quantum computers. It's why real quantum chips are cooled to about −273 °C and shielded from everything.</p>
<div class="callout"><b>Where it breaks:</b> milk mixing is about many particles getting jumbled. Decoherence is about quantum <i>phase</i> information leaking away. And unlike coffee, quantum error correction can detect and undo small leaks, if you catch them early.</div>

<h2>3. The fridge light → measurement disturbs</h2>
<p>Is the fridge light on when the door is closed? You can never check without opening the door, and opening the door switches the light on. Measuring a qubit is similar: you can't peek at a superposition without changing it. The moment you measure, you get a plain 0 or 1, and the superposition is gone.</p>
<div class="callout"><b>Where it breaks:</b> the fridge light really is off when the door is closed, and you could drill a hole and check. For a qubit there's no hidden "real" value waiting to be found, and no clever hole to drill.</div>

<h2>4. A pair of gloves → correlation (and why entanglement is stranger)</h2>
<p>Put a left glove and a right glove into two boxes and mail one box to Tokyo. Open your box, find a left glove, and you instantly know Tokyo got the right one. Nothing travelled faster than light; the answer was decided when you packed the boxes. Entangled qubits look similar: measure one of a <a href="lab.html#t=psi">Ψ⁺ pair</a> and you instantly know the other is opposite.</p>
<div class="callout"><b>Where it breaks (and this one won a Nobel Prize):</b> in 1964 John Bell proved that if entanglement were just "gloves packed in advance", certain experiments would show correlations below a fixed limit. Real experiments break that limit. Entangled particles <b>don't</b> carry pre-decided answers. Alain Aspect, John Clauser and Anton Zeilinger won the 2022 Nobel Prize for these tests. You can run the test yourself in the <a href="projects.html">Entanglement project</a>.</div>

<h2>5. Noise-cancelling headphones → interference</h2>
<p>Noise-cancelling headphones listen to the noise around you and play the exact opposite sound wave. Peak meets trough, and they cancel to silence. Quantum algorithms do the same with possibilities. Every answer has an amplitude that can be positive or negative. A good algorithm arranges things so the amplitudes of <b>wrong</b> answers cancel out and those of the <b>right</b> answer add up. That's the whole trick behind <a href="lesson.html?id=grover">Grover's search</a>.</p>
<div class="callout"><b>Where it breaks:</b> sound waves live in ordinary space. Quantum amplitudes live in an abstract space that doubles in size with every qubit you add.</div>

<h2>6. Polarised sunglasses → measurement direction</h2>
<p>Hold two polarising filters at right angles and almost no light gets through. Now slip a third filter at 45° <i>between</i> them, and light reappears! Adding a filter lets <b>more</b> light through. Each filter "measures" the light in its own direction and resets it, just as measuring a qubit along X after measuring it along Z scrambles the Z answer. This is the same maths as the H gate and the Bloch sphere, and it explains why quantum cryptography (BB84) can catch eavesdroppers.</p>

<h2>Bonus: quantum is already in your pocket</h2>
<p>Transistors in your phone, the laser in a barcode scanner, MRI scanners, LEDs and the atomic clocks behind GPS all rely on quantum physics. Quantum <i>computing</i> is new; quantum <i>technology</i> is everywhere.</p>

<h2>Summary</h2>
<table class="table"><thead><tr><th>Everyday picture</th><th>Quantum idea</th><th>Where it breaks</th></tr></thead><tbody>
<tr><td>🪙 Spinning coin</td><td>Superposition</td><td>Qubits interfere; coins don't</td></tr>
<tr><td>🥛 Milk in coffee</td><td>Decoherence</td><td>Error correction can undo small leaks</td></tr>
<tr><td>💡 Fridge light</td><td>Measurement disturbs</td><td>No hidden "real" value</td></tr>
<tr><td>🧤 Gloves in boxes</td><td>Entanglement</td><td>Bell tests rule out pre-packed answers</td></tr>
<tr><td>🎧 Noise cancelling</td><td>Interference</td><td>Amplitudes live in a huge abstract space</td></tr>
<tr><td>🕶️ Sunglasses</td><td>Measurement basis</td><td>(Surprisingly little: same maths!)</td></tr>
</tbody></table>`,
    quiz: [
      { q: "Why can't you 'un-stir' a qubit that has decohered?", options: ["Qubits are too small to stir", "Its quantum information has spread into the environment", "Because coffee is hot", "You can, by measuring it"], answer: 1, why: "Like milk in coffee, the information is spread over countless environmental particles." },
      { q: "What did Bell tests show about the 'gloves in boxes' picture?", options: ["It's exactly right", "Entangled particles don't carry pre-decided answers", "Gloves are entangled", "Entanglement sends messages"], answer: 1, why: "Measured correlations exceed the limit any pre-decided (local hidden variable) model allows." },
      { q: "Noise-cancelling headphones are an analogy for…", options: ["Measurement", "Interference", "Decoherence", "Teleportation"], answer: 1, why: "Opposite waves cancel, just as wrong-answer amplitudes cancel in a quantum algorithm." },
    ],
  },
  {
    id: "double-slit", type: "article", level: "basic", emoji: "🌊", minutes: 8,
    title: "The Double-Slit Experiment: Quantum Physics in One Picture",
    summary: "Fire particles one at a time at two slits and they build up wave stripes, until you watch which slit they use. Run the experiment yourself.",
    lab: "interference",
    body: `
<p>Richard Feynman said the double-slit experiment contains "the only mystery" of quantum mechanics. In 2002, readers of <i>Physics World</i> voted the electron version the most beautiful experiment in physics. It needs no equations, just a source, a wall with two slits and a screen.</p>

<h2>Waves vs particles</h2>
<ul>
<li>Throw <b>paintballs</b> at a wall with two slits and you get <b>two stripes</b> on the screen behind, one behind each slit.</li>
<li>Send a <b>water wave</b> through and you get <b>many stripes</b>. The waves spreading from the two slits overlap: where crest meets crest they add up (bright), and where crest meets trough they cancel (dark). That's an <b>interference pattern</b>.</li>
</ul>
<p>Thomas Young did this with light around 1801 and saw stripes, which proved that light behaves like a wave.</p>

<h2>Now fire them one at a time</h2>
<p>Here's the twist. Send electrons (or single photons) through <b>one at a time</b>. Each one lands at a single, tiny spot like a particle. But after thousands of them, the spots build up… <b>interference stripes</b>. Each electron somehow interfered with itself, as if it went through <b>both</b> slits. (In 1989 Akira Tonomura's team at Hitachi filmed this build-up, electron by electron.)</p>
<div data-widget="slit"></div>

<h2>Watching destroys the stripes</h2>
<p>Put a detector at the slits to see which slit each particle goes through. Tick the 👁 box above. The stripes <b>disappear</b>, leaving two plain bands like paintballs. Getting "which-path" information, by any means, wipes out the interference. Nobody needs to look at the detector's record; it's enough that the information <i>exists</i> somewhere.</p>
<div class="callout"><b>Not about consciousness:</b> the "observer" is any physical interaction that records which slit was used. See <a href="lesson.html?id=observer-effect">Does looking change reality?</a></div>

<h2>The same thing inside a quantum computer</h2>
<p>A qubit is a two-slit experiment in miniature. Think of |0⟩ and |1⟩ as the two slits:</p>
<ul>
<li>The <b>H gate</b> sends the qubit "through both slits" (equal superposition).</li>
<li>A second <b>H</b> recombines the paths. The paths to |1⟩ cancel and the paths to |0⟩ add up, so you get 0 with 100% certainty: <span class="ket">H·H|0⟩ = |0⟩</span>.</li>
<li>Measure in the middle ("which slit?") and the cancellation is ruined: the result becomes 50/50.</li>
</ul>
<div class="callout"><b>Try it:</b> load <a href="lab.html#t=interference">Interference (H·H)</a> and run it: always 0. Then add an <b>M</b> gate between the two H's and run again: 50/50. You just did the which-path experiment on a qubit. There's also a photon version in the <a href="projects.html">Interferometer project</a>.</div>

<h2>Key takeaways</h2>
<ul>
<li>Single particles build up a wave pattern, so they go through "both" slits as a wave.</li>
<li>Which-path information destroys interference.</li>
<li>Quantum algorithms are interference machines, built from these same rules.</li>
</ul>`,
    quiz: [
      { q: "Firing electrons one at a time, what appears on the screen after thousands of them?", options: ["Two plain bands", "Interference stripes", "Nothing", "A single dot"], answer: 1, why: "Each electron lands at one spot, but the overall pattern is wave-like stripes." },
      { q: "What happens when you detect which slit each particle goes through?", options: ["Stripes get sharper", "The interference disappears", "Particles stop", "More stripes appear"], answer: 1, why: "Which-path information destroys interference." },
      { q: "In a qubit, which gate sequence is like an un-watched double slit?", options: ["X·X", "H·H", "H·M·H", "M"], answer: 1, why: "H splits into two 'paths', the second H recombines them and the paths interfere." },
    ],
  },
  {
    id: "famous-states", type: "article", level: "intermediate", emoji: "🧬", minutes: 10,
    title: "Famous Quantum States: |0⟩, |+⟩, Bell, GHZ and W",
    summary: "A field guide to the states every quantum programmer should know: what they look like, how to build them gate by gate, and why GHZ and W are entangled in fundamentally different ways.",
    lab: "w",
    body: `
<p>Just as chemists know water and salt by heart, quantum programmers know a handful of famous states. Here they are, from one qubit up to three, with a recipe for each one. The recipes start from all qubits in |0⟩.</p>

<h2>One qubit: the six compass points</h2>
<p>A single qubit's state is a point on the <b>Bloch sphere</b>. Six points have names:</p>
<table class="table"><thead><tr><th>State</th><th>Formula</th><th>Recipe</th><th>On the sphere</th></tr></thead><tbody>
<tr><td>|0⟩</td><td>|0⟩</td><td>(nothing)</td><td>north pole</td></tr>
<tr><td>|1⟩</td><td>|1⟩</td><td>X</td><td>south pole</td></tr>
<tr><td>|+⟩</td><td>(|0⟩ + |1⟩)/√2</td><td>H</td><td>+X on the equator</td></tr>
<tr><td>|−⟩</td><td>(|0⟩ − |1⟩)/√2</td><td>X, then H</td><td>−X</td></tr>
<tr><td>|+i⟩</td><td>(|0⟩ + i|1⟩)/√2</td><td>H, then S</td><td>+Y</td></tr>
<tr><td>|−i⟩</td><td>(|0⟩ − i|1⟩)/√2</td><td>H, then S, then Z</td><td>−Y</td></tr>
</tbody></table>
<p>The four equator states all give 50/50 results when measured. They differ only in <b>phase</b>, which you can't see directly but which changes how they interfere. The <a href="guide.html#playground">gate playground</a> lets you visit all six.</p>

<h2>Two qubits: the four Bell states</h2>
<p>Named after John Bell, these are the "maximally entangled" two-qubit states. In each one, neither qubit has a definite value of its own, yet the pair is perfectly correlated.</p>
<div class="formula">Φ⁺ = (|00⟩ + |11⟩)/√2 &nbsp;&nbsp; Φ⁻ = (|00⟩ − |11⟩)/√2<br>Ψ⁺ = (|01⟩ + |10⟩)/√2 &nbsp;&nbsp; Ψ⁻ = (|01⟩ − |10⟩)/√2</div>
<ul>
<li><b>Φ⁺</b>: H on q0, then CNOT q0→q1. Always agree.</li>
<li><b>Φ⁻</b>: X on q0 first, then the same. Always agree, with a minus sign.</li>
<li><b>Ψ⁺</b>: X on q1, plus the Φ⁺ recipe. Always disagree.</li>
<li><b>Ψ⁻</b>: X on both, then the Φ⁺ recipe. The "singlet": opposite in every direction, the workhorse of Bell tests.</li>
</ul>

<h2>Three qubits: GHZ</h2>
<p>Named after Greenberger, Horne and Zeilinger (1989):</p>
<div class="formula">|GHZ⟩ = (|000⟩ + |111⟩)/√2</div>
<p>Recipe: H on q0, then CNOT q0→q1, then CNOT q1→q2. All three qubits agree: all 0 or all 1. It's the archetypal "cat state" and is used in quantum sensing and in very clean tests of quantum non-locality.</p>

<h2>Three qubits: W</h2>
<p>Studied in detail by Dür, Vidal and Cirac in 2000:</p>
<div class="formula">|W⟩ = (|100⟩ + |010⟩ + |001⟩)/√3</div>
<p>Exactly one qubit is 1, but nobody can say which one until it's measured, and each possibility has probability ⅓. The recipe is longer (it needs rotation gates). Our <a href="lesson.html?id=tut-w-state">W-state tutorial</a> builds it step by step.</p>

<h2>Explore them</h2>
<div data-widget="states"></div>

<h2>GHZ vs W: two different kinds of entanglement</h2>
<p>A remarkable fact: with three qubits there are exactly <b>two</b> fundamentally different kinds of genuine three-way entanglement, GHZ-type and W-type. You can't turn one into the other with local operations, even if you're allowed to get lucky sometimes.</p>
<p>The practical difference shows up when you <b>lose a qubit</b>:</p>
<ul>
<li><b>GHZ:</b> lose (or measure) one qubit and the remaining two are left <b>unentangled</b>. All or nothing, like three friends who must all show up together.</li>
<li><b>W:</b> lose one qubit and the remaining two are <b>still entangled</b>. The entanglement is shared out more democratically, like a gift passed around a circle.</li>
</ul>
<div class="callout"><b>Why it matters:</b> robustness makes W states attractive for quantum networks and memories, where losing a particle is common. GHZ states are prized for their perfect all-or-nothing correlations, which give the biggest boost in quantum-enhanced measurements.</div>

<h2>Key takeaways</h2>
<ul>
<li>Single-qubit states are points on the Bloch sphere; |+⟩ and |−⟩ differ only in phase.</li>
<li>The four Bell states are made with H + CNOT, plus X's to pick which one.</li>
<li>GHZ = all-or-nothing and fragile. W = one shared excitation and robust.</li>
</ul>`,
    quiz: [
      { q: "Which recipe makes the Φ⁺ Bell state from |00⟩?", options: ["X on both", "H on q0, then CNOT q0→q1", "H on both", "CNOT then H"], answer: 1, why: "H creates the superposition, CNOT entangles it." },
      { q: "Measuring a W state gives…", options: ["000 or 111", "Exactly one qubit equal to 1", "Two qubits equal to 1", "Any outcome"], answer: 1, why: "W = (|100⟩ + |010⟩ + |001⟩)/√3." },
      { q: "After losing one qubit, which state keeps the other two entangled?", options: ["GHZ", "W", "Both", "Neither"], answer: 1, why: "W-type entanglement survives the loss of a qubit; GHZ does not." },
    ],
  },
  {
    id: "history", type: "article", level: "basic", emoji: "📜", minutes: 9,
    title: "A Short History of Quantum Computing: 1900 to Today",
    summary: "From Planck's quanta to Nobel-winning superconducting circuits: the people, papers and experiments that built quantum computing.",
    lab: "bell",
    body: `
<p>Quantum computing didn't appear out of nowhere. It grew from a century of physics, each step stranger than the one before. Here are the milestones worth knowing.</p>

<h2>Act I: a new physics (1900–1935)</h2>
<ul class="timeline">
<li><b>1900</b> Max Planck proposes that energy comes in tiny packets, <b>quanta</b>, to explain the glow of hot objects.</li>
<li><b>1905</b> Albert Einstein explains the photoelectric effect: light itself comes in quanta, later called photons.</li>
<li><b>1913</b> Niels Bohr's model of the atom: electrons sit on fixed energy levels.</li>
<li><b>1924</b> Louis de Broglie suggests that matter, electrons included, also behaves like waves.</li>
<li><b>1925–26</b> Werner Heisenberg and Erwin Schrödinger write down the equations of quantum mechanics.</li>
<li><b>1927</b> Heisenberg's uncertainty principle. Davisson and Germer see electrons diffract like waves.</li>
<li><b>1935</b> Einstein, Podolsky and Rosen argue quantum theory must be incomplete (the "EPR paradox"). Schrödinger replies with his <a href="lesson.html?id=schrodingers-cat">cat</a> and coins the word <b>entanglement</b>.</li>
</ul>

<h2>Act II: is nature really that spooky? (1964–1982)</h2>
<ul class="timeline">
<li><b>1964</b> John Bell proves that entanglement makes predictions no "hidden variable" theory can match, and that this can be tested.</li>
<li><b>1972</b> John Clauser and Stuart Freedman run the first Bell test. Quantum theory wins.</li>
<li><b>1982</b> Alain Aspect's team closes major loopholes with fast-switching measurements.</li>
</ul>

<h2>Act III: the idea of a quantum computer (1980–1996)</h2>
<ul class="timeline">
<li><b>1980</b> Paul Benioff describes a quantum-mechanical model of a computer.</li>
<li><b>1981</b> Richard Feynman: "Nature isn't classical, dammit, and if you want to make a simulation of nature, you'd better make it quantum mechanical."</li>
<li><b>1984</b> Charles Bennett and Gilles Brassard invent <b>BB84</b>, the first quantum cryptography protocol.</li>
<li><b>1985</b> David Deutsch defines the universal quantum computer.</li>
<li><b>1992</b> The Deutsch–Jozsa algorithm: the first problem a quantum computer provably solves with fewer queries.</li>
<li><b>1993</b> Bennett and colleagues propose quantum <b>teleportation</b>.</li>
<li><b>1994</b> Peter Shor's algorithm shows a quantum computer could factor large numbers, and so break RSA encryption. The field explodes.</li>
<li><b>1995</b> Shor and Andrew Steane independently invent quantum error-correcting codes.</li>
<li><b>1996</b> Lov Grover's search algorithm.</li>
</ul>

<h2>Act IV: building the machines (1997–2019)</h2>
<ul class="timeline">
<li><b>1997</b> Teleportation of a photon's state is demonstrated in Innsbruck and Rome.</li>
<li><b>1998</b> The first 2-qubit quantum computers (using NMR) run Deutsch's and Grover's algorithms.</li>
<li><b>1999</b> Yasunobu Nakamura's team at NEC demonstrates a superconducting qubit.</li>
<li><b>2001</b> IBM factors 15 = 3 × 5 with Shor's algorithm on a 7-qubit NMR machine.</li>
<li><b>2016</b> IBM puts a 5-qubit quantum processor on the cloud, free for anyone to use.</li>
<li><b>2019</b> Google's 53-qubit Sycamore performs a sampling task claimed to be beyond classical supercomputers ("quantum supremacy").</li>
</ul>

<h2>Act V: toward error correction (2020s)</h2>
<ul class="timeline">
<li><b>2022</b> Nobel Prize in Physics: <b>Aspect, Clauser and Zeilinger</b>, for experiments with entangled photons and Bell tests.</li>
<li><b>2023</b> Processors pass 1,000 physical qubits, and the first experiments run algorithms on dozens of error-corrected <b>logical qubits</b>.</li>
<li><b>2024</b> Google's Willow chip shows errors going <i>down</i> as the error-correcting code gets bigger, a key threshold. NIST publishes its first post-quantum cryptography standards.</li>
<li><b>2025</b> The UN's International Year of Quantum Science and Technology, marking 100 years of quantum mechanics. The Nobel Prize in Physics goes to <b>John Clarke, Michel Devoret and John Martinis</b> for showing quantum tunnelling and energy quantisation in an electric circuit, the foundation of today's superconducting qubits.</li>
</ul>

<h2>Where we are now</h2>
<p>Today's machines are still noisy and small compared with what Shor's algorithm would need: estimates run to around a million physical qubits for breaking RSA-2048. The race is on to build reliable, error-corrected qubits, while researchers hunt for useful tasks in chemistry, materials and optimisation that smaller machines can handle.</p>
<div class="callout"><b>Relive history in the lab:</b> the <a href="lab.html#t=deutsch">Deutsch algorithm</a> (1985/1992), the <a href="lab.html#t=bell">Bell state</a> (1964) and <a href="lab.html#t=grover2">Grover search</a> (1996) are all one click away.</div>`,
    quiz: [
      { q: "Who coined the word 'entanglement'?", options: ["Einstein", "Schrödinger", "Feynman", "Bell"], answer: 1, why: "Schrödinger, in 1935, in response to the EPR paper." },
      { q: "Which 1994 discovery made quantum computing a global priority?", options: ["Grover's search", "Shor's factoring algorithm", "BB84", "The transistor"], answer: 1, why: "Shor's algorithm threatens widely used RSA encryption." },
      { q: "The 2022 Nobel Prize in Physics recognised…", options: ["The first transistor", "Bell-test experiments with entangled photons", "Shor's algorithm", "The laser"], answer: 1, why: "Aspect, Clauser and Zeilinger were honoured for their entanglement experiments." },
    ],
  },
  {
    id: "observer-effect", type: "article", level: "intermediate", emoji: "👁️", minutes: 8,
    title: "Does Looking Change Reality? The Observer Effect, Demystified",
    summary: "What physicists actually mean by 'observation', why it isn't about consciousness, and how measurement, collapse, decoherence and the quantum Zeno effect fit together.",
    lab: "coin",
    body: `
<p>"Particles change when you look at them!" is one of the most repeated, and most misunderstood, claims about quantum physics. There's a real and deep effect underneath. It just isn't about eyes or minds.</p>

<h2>What counts as an "observer"?</h2>
<p>In physics, an observation is <b>any interaction that records information</b> about a system. A photon bouncing off an electron, a detector clicking, an air molecule colliding with a dust grain: all of these "observe". No person, camera or consciousness is required. The universe was observing itself long before humans arrived.</p>

<h2>What measurement does to a qubit</h2>
<p>Before measurement, a qubit can be in a superposition such as <span class="ket">0.6|0⟩ + 0.8|1⟩</span>. Measuring it:</p>
<ol>
<li>gives a single result, 0 or 1;</li>
<li>with probabilities 0.6² = 36% and 0.8² = 64%;</li>
<li>and leaves the qubit in the state it reported. Measure again and you get the same answer.</li>
</ol>
<p>This jump is called <b>collapse</b>. The lab's <b>M</b> gate does exactly this. Put an H then an M on a qubit and the Bloch arrow snaps to a pole.</p>

<h2>Measurement has a direction</h2>
<p>Every measurement asks a question with two answers, along some axis of the Bloch sphere. The standard one asks "0 or 1?" (the Z axis). You could instead ask "+ or −?" (the X axis), which in the lab means applying H before measuring. A state that gives a certain answer to one question gives a random answer to the other: |0⟩ is 100% "0" but 50/50 "+ or −". That trade-off is the heart of the <a href="lesson.html?id=uncertainty">uncertainty principle</a>.</p>

<h2>Decoherence: the environment is always watching</h2>
<p>Why don't tables and cats show quantum blur? Because they're constantly "observed" by air, light and heat. Each interaction copies a little information about the object into the environment, and once that information is out there, the superposition can no longer interfere. This process, <b>decoherence</b>, happens unimaginably fast for big objects and is the main reason qubits are so fragile. (Picture <a href="lesson.html?id=everyday-analogies">milk stirred into coffee</a>.)</p>

<h2>The quantum Zeno effect: a watched pot never boils</h2>
<p>Here's a genuinely strange consequence. If you measure a system very frequently, you can <b>freeze</b> its evolution. Each measurement snaps it back to its starting state before it has had time to drift far. In 1990 a team at NIST showed this with trapped ions: the more often they checked, the less the ions changed. Quantum engineers now use related tricks to protect qubits.</p>
<div class="callout"><b>Try a mini-Zeno in the lab:</b> put Rx(30°) on one qubit six times (set the angle in the Inspector) and measure at the end. That rotates it all the way to |1⟩, every time. Now put an M after each rotation and run 1024 shots: about 70% of runs end in 0. Frequent measurement held the qubit in place.</div>

<h2>Myths to drop</h2>
<ul>
<li>❌ "Consciousness collapses the wave function." No experiment requires a mind; detectors work fine.</li>
<li>❌ "You can influence reality by thinking." Nothing in quantum physics supports this.</li>
<li>✅ "Gaining information requires interaction, and interaction disturbs quantum states." That's the real lesson.</li>
</ul>`,
    quiz: [
      { q: "In physics, an 'observer' is…", options: ["A conscious person", "Any interaction that records information", "Only a camera", "A scientist with a notebook"], answer: 1, why: "Any physical interaction that leaves a record counts." },
      { q: "A qubit is 0.6|0⟩ + 0.8|1⟩. P(1) is…", options: ["80%", "64%", "36%", "50%"], answer: 1, why: "0.8² = 0.64." },
      { q: "Measuring a system very frequently can…", options: ["Speed it up", "Freeze its evolution (quantum Zeno effect)", "Clone it", "Teleport it"], answer: 1, why: "Repeated measurement keeps resetting the state." },
    ],
  },
  {
    id: "uncertainty", type: "article", level: "intermediate", emoji: "🎯", minutes: 7,
    title: "Heisenberg's Uncertainty Principle Without the Maths",
    summary: "Why you can't know everything about a particle at once. Explained with music, the Bloch sphere and a two-question game.",
    lab: "coin",
    body: `
<p>In 1927 Werner Heisenberg discovered that some pairs of properties can never both be sharply defined at the same time. The most famous pair is <b>position</b> and <b>momentum</b>:</p>
<div class="formula">Δx · Δp ≥ ħ / 2</div>
<p>The more precisely a particle's position is pinned down (small Δx), the more spread out its momentum must be (large Δp), and vice versa. ħ is a tiny constant, which is why we never notice this with footballs.</p>

<h2>It's not about clumsy measurements</h2>
<p>A common explanation says "measuring position bumps the particle and changes its momentum." That's part of the story, but the uncertainty principle is deeper. Even with perfect instruments, a particle simply <b>doesn't have</b> both a sharp position and a sharp momentum at once. It's built into what a quantum state is.</p>

<h2>A musical analogy</h2>
<p>Clap your hands: a sharp, short sound. You know exactly <i>when</i> it happened, but it has no clear <i>pitch</i>; it contains a jumble of frequencies. Now play a long, pure flute note. Its pitch is crystal clear, but it has no single moment in time. A sound can't be both perfectly short and perfectly pure. The maths of waves forbids it. Quantum particles are described by waves, and position and momentum play the roles of time and pitch.</p>

<h2>The qubit version: a two-question game</h2>
<p>For a qubit you can ask two different yes/no questions:</p>
<ul>
<li><b>Z question:</b> "Are you 0 or 1?" (measure normally)</li>
<li><b>X question:</b> "Are you + or −?" (apply H, then measure)</li>
</ul>
<p>If a qubit is |0⟩, the Z answer is certain: 0. But its X answer is a coin flip, 50/50. If it's |+⟩, the X answer is certain but the Z answer is 50/50. <b>No state gives a certain answer to both.</b> On the Bloch sphere this is obvious: the arrow can point up (sure about Z) or sideways (sure about X), but not both at once.</p>
<div class="callout"><b>Try it:</b> in the <a href="guide.html#playground">gate playground</a>, start from |0⟩ and press M a few times: always 0. Now press H and then M several times: random. Certainty about Z cost you certainty about X.</div>

<h2>Uncertainty is useful</h2>
<p>Quantum cryptography (BB84) relies on it. A spy who doesn't know which question (Z or X) a bit was encoded with must guess, and wrong guesses scramble the bits in a way the legitimate users can detect. Uncertainty turns physics into a burglar alarm.</p>`,
    quiz: [
      { q: "The uncertainty principle exists mainly because…", options: ["Our instruments are clumsy", "Quantum states can't have both properties sharply defined", "Particles are too fast", "Of measurement noise"], answer: 1, why: "It's a fundamental property of quantum states, not a technology limit." },
      { q: "A qubit in |0⟩ is asked the X question (+ or −?). The answer is…", options: ["Always +", "Always −", "50/50", "0"], answer: 2, why: "|0⟩ is certain for Z, maximally uncertain for X." },
    ],
  },
  {
    id: "myths", type: "article", level: "basic", emoji: "🧯", minutes: 8,
    title: "10 Quantum Computing Myths, Busted",
    summary: "No, quantum computers don't try every answer at once, and they won't replace your laptop. The ten most common myths and what's really true.",
    lab: "grover2",
    body: `
<p>Quantum computing attracts hype like a magnet. Here are the ten myths we hear most often from students and journalists, and what's actually true.</p>

<h2>1. "Quantum computers try every answer at once"</h2>
<p>A quantum computer can hold a superposition over many possibilities, but measuring it gives <b>one random answer</b>. The skill is using <b>interference</b> to make the right answer likely before you look. That only works for problems with special structure.</p>

<h2>2. "They'll replace normal computers"</h2>
<p>No. They're specialised accelerators, like a graphics card, for particular problems: simulating molecules, some optimisation, factoring. Email, video and games will stay classical.</p>

<h2>3. "They're faster at everything"</h2>
<p>For most tasks they're far slower than your phone. Speed-ups exist only for specific algorithms, such as Shor's (exponential) and Grover's (square-root).</p>

<h2>4. "Entanglement lets you send messages faster than light"</h2>
<p>Entangled measurement results are correlated, but each side on its own sees pure randomness. To use the correlation you must compare results over an ordinary channel, which is no faster than light. Even teleportation needs two classical bits sent the normal way.</p>

<h2>5. "A qubit is secretly 0 or 1, we just don't know which"</h2>
<p>If that were true, H·H would give random results. It gives 0 every time. Interference proves that superposition is more than ignorance. Bell tests make the point even more strongly.</p>

<h2>6. "Observation requires a conscious observer"</h2>
<p>Any interaction that records information counts as a measurement. Detectors, air molecules, stray light. Consciousness plays no special role in any experiment. (<a href="lesson.html?id=observer-effect">More here</a>.)</p>

<h2>7. "Quantum computers can break all encryption today"</h2>
<p>Breaking RSA-2048 is estimated to need on the order of a million high-quality physical qubits, far beyond today's machines. But because data can be stolen now and decrypted later, the world is already switching to <b>post-quantum cryptography</b>. NIST published its first standards in 2024.</p>

<h2>8. "More qubits always means a better computer"</h2>
<p>Quality matters as much as quantity: error rates, how long qubits stay coherent, and how well they're connected. 100 excellent qubits can beat 1,000 noisy ones.</p>

<h2>9. "You need a PhD to understand it"</h2>
<p>The core ideas (superposition, measurement, entanglement, interference) can be learned with pictures and a simulator. You're doing it right now. The maths can come later, step by step.</p>

<h2>10. "Quantum is just theory"</h2>
<p>Quantum physics is the most precisely tested theory in science, and it's behind lasers, transistors, LEDs, MRI and the atomic clocks in GPS. Real quantum computers are available on the cloud today.</p>

<div class="callout"><b>See myth #1 busted:</b> run <a href="lab.html#t=grover2">Grover search</a>. It doesn't "check all four items". It uses interference to make the marked item come out with 100% probability.</div>`,
    quiz: [
      { q: "What really makes quantum algorithms work?", options: ["Trying every answer and reading them all", "Interference that amplifies right answers", "Faster clock speeds", "More memory"], answer: 1, why: "Measurement yields one answer, so interference must make it the right one." },
      { q: "Can entanglement send a message faster than light?", options: ["Yes", "No", "Only with teleportation", "Only for photons"], answer: 1, why: "Each side alone sees random results; a classical channel is always needed." },
    ],
  },

  // ===================== TUTORIALS =====================
  {
    id: "tut-first-run", type: "tutorial", level: "basic", emoji: "🛠️", minutes: 6,
    title: "Tutorial: Run Your First Quantum Example (Bell Pair)",
    summary: "A click-by-click walkthrough of the lab: load an example, play it step by step, run shots, read the histogram, then change it and build it yourself.",
    lab: "bell",
    body: `
<p>In this tutorial you'll run the <b>Bell pair</b>, two entangled qubits, and learn every part of the lab along the way. It takes about 6 minutes and needs no maths.</p>

<h2>Step 1: Open the lab with the example</h2>
<p>Click <a href="lab.html#t=bell"><b>Open Bell pair in the lab</b></a> (or open <b>Virtual Lab</b> and choose <b>📂 Load example → Bell Pair Φ⁺</b>). A card appears at the top explaining the example and <b>what to look for</b>.</p>
<p>You'll see two horizontal lines, <b>q0</b> and <b>q1</b>, one per qubit. Gates sit on the lines, and time flows left to right.</p>

<h2>Step 2: Read the circuit</h2>
<ul>
<li><b>H on q0</b>: puts q0 into a 50/50 superposition.</li>
<li><b>CNOT</b> (● on q0, ⊕ on q1): flips q1 only if q0 is 1. Because q0 is "both", the pair becomes entangled.</li>
<li><b>M M</b>: measure both qubits.</li>
</ul>

<h2>Step 3: Play it step by step</h2>
<p>Under the circuit there's a player: <b>⏮ ◀ ▶ ▶| ⏭</b>. Press <b>▶</b> or step with <b>▶|</b>, and watch the Bloch spheres:</p>
<table class="table"><thead><tr><th>Step</th><th>What you see</th><th>Why</th></tr></thead><tbody>
<tr><td>Start</td><td>Both arrows point up</td><td>Both qubits are |0⟩, so the state is |00⟩</td></tr>
<tr><td>After H</td><td>q0's arrow lies on the equator</td><td>q0 is now |+⟩, a 50/50 superposition</td></tr>
<tr><td>After CNOT</td><td>Both arrows <b>shrink to dots</b> and a 🔗 entangled badge appears</td><td>Neither qubit has its own state; only the pair does: (|00⟩ + |11⟩)/√2</td></tr>
</tbody></table>
<p>The <b>💡 What's happening?</b> tab below describes each step in plain English. The <b>📐 State vector</b> tab shows the exact amplitudes.</p>

<h2>Step 4: Run the shots</h2>
<p>Press <b>▶ Run 1024 shots</b>. The histogram shows how many times each result came up. You should see roughly <b>512 × 00</b> and <b>512 × 11</b>, and <b>zero</b> 01 or 10. Press it again: the numbers wobble because each shot is truly random, but 01 and 10 never appear. The qubits always agree.</p>
<div class="callout"><b>Reading labels:</b> in this lab bit-strings read left to right from q0. So "10" means q0 = 1 and q1 = 0.</div>

<h2>Step 5: Change something</h2>
<ul>
<li><b>Delete the H</b> (click it and press <span class="kbd">Del</span>, or double-click it). Run: always 00. No superposition means no entanglement.</li>
<li><b>Add an X to q1</b> before the CNOT (click X in the palette, then click the cell). Run: now only 01 and 10. That's the Ψ⁺ Bell state.</li>
<li>Use <b>↶</b> (undo, Ctrl+Z) to go back at any time.</li>
</ul>

<h2>Step 6: Build it yourself from scratch</h2>
<ol>
<li>Press <b>🗑</b> (clear circuit).</li>
<li>Drag <b>H</b> from the palette onto q0, column 1 (or click H, then click the cell).</li>
<li>Drag <b>CNOT</b> onto q0, column 2. Its target ⊕ lands on q1 automatically. If you need the opposite direction, click the gate and use <b>⇅ Swap control &amp; target</b> in the Inspector.</li>
<li>Add <b>M</b> to both qubits.</li>
<li>Run 1024 shots. If you see only 00 and 11, you've built entanglement yourself. Check the <b>🎯 Missions</b> tab: the <b>Entangle!</b> mission ticks off for +75 XP.</li>
</ol>
<p>Next: <a href="lesson.html?id=tut-w-state">build a 3-qubit W state</a>, or read <a href="lesson.html?id=entanglement">the entanglement lesson</a>.</p>`,
    quiz: [
      { q: "After H and CNOT, why do both Bloch arrows shrink to dots?", options: ["A bug", "The qubits are entangled, so neither has its own state", "They were measured", "Noise"], answer: 1, why: "For a maximally entangled pair, each qubit alone is completely mixed, so its arrow has length 0." },
      { q: "Which results appear when you run the Bell pair?", options: ["00 and 11", "01 and 10", "All four", "Only 11"], answer: 0, why: "Φ⁺ = (|00⟩ + |11⟩)/√2." },
    ],
  },
  {
    id: "tut-w-state", type: "tutorial", level: "intermediate", emoji: "🧩", minutes: 8,
    title: "Tutorial: Build the W State Step by Step",
    summary: "Make (|100⟩ + |010⟩ + |001⟩)/√3 from scratch and understand every gate: a rotation, a controlled rotation and a clever 'none of the above' trick.",
    lab: "w",
    body: `
<p>The <b>W state</b> shares a single "1" among three qubits:</p>
<div class="formula">|W⟩ = (|100⟩ + |010⟩ + |001⟩)/√3</div>
<p>Each outcome (100, 010, 001) has probability ⅓. Here's how to build it, one idea at a time. Open the <a href="lab.html#t=w">W State example</a> alongside and step through it as you read.</p>
<div class="callout"><b>Plan note:</b> the W state uses 3 qubits. On the free plan you can open, step through and run the example in view mode. Editing 3-qubit circuits needs Pro. You can also run it right here in the <a href="guide.html#states">state explorer</a>.</div>

<h2>The plan in plain English</h2>
<ol>
<li>Give <b>q0</b> a ⅓ chance of being 1.</li>
<li>If q0 is 0, give <b>q1</b> a 50/50 chance of being 1. Half of the remaining ⅔ is ⅓.</li>
<li>Set <b>q2</b> to 1 only if neither q0 nor q1 is 1. That gets the last ⅓.</li>
</ol>

<h2>Step 1: Ry(70.5°) on q0</h2>
<p>A rotation Ry(θ) tips the arrow from |0⟩ toward |1⟩. The chance of 1 becomes sin²(θ/2). We want ⅓, so:</p>
<div class="formula">sin²(θ/2) = 1/3 &nbsp;⇒&nbsp; θ = 2·arcsin(1/√3) ≈ 70.5°</div>
<p>After this step: q0 = 1 with probability ⅓, and 0 with probability ⅔.</p>

<h2>Steps 2–5: a controlled rotation on q1</h2>
<p>We want to rotate q1 by Ry(90°), which gives 50/50, but <b>only when q0 is 0</b>. The lab has no "controlled-Ry" block, so we build one from simpler gates:</p>
<ul>
<li><b>X on q0</b>: flip q0 so that "q0 was 0" becomes "q0 is 1" (CNOTs fire on 1).</li>
<li><b>Ry(45°) on q1, CNOT q0→q1, Ry(−45°) on q1, CNOT q0→q1</b>. If the control is 0 the two half-rotations cancel (net 0°). If it's 1, the CNOTs turn the −45° around and they add up (net 90°).</li>
</ul>
<p>Now the three possibilities each carry ⅓: (q0 was 1, q1 = 0), (q0 was 0, q1 = 0) and (q0 was 0, q1 = 1).</p>

<h2>Steps 6–8: the "none of the above" trick for q2</h2>
<ul>
<li><b>X on q0</b> undoes the earlier flip. <b>X on q2</b> sets q2 = 1 for now.</li>
<li><b>CNOT q0→q2</b>: if q0 is 1, flip q2 back to 0.</li>
<li><b>CNOT q1→q2</b>: if q1 is 1, flip q2 back to 0.</li>
</ul>
<p>So q2 stays 1 only when both q0 and q1 are 0. The result:</p>
<div class="formula">√⅓ |100⟩ + √⅓ |010⟩ + √⅓ |001⟩ = |W⟩ ✓</div>

<h2>Check your work</h2>
<p>Run 1024 shots: you should see about 341 each of <b>100</b>, <b>010</b> and <b>001</b>, and nothing else. Open the <b>📐 State vector</b> tab to see the three equal amplitudes 0.577 (= 1/√3).</p>
<div data-widget="runner" data-ids="w,ghz" data-start="w"></div>

<h2>Challenge</h2>
<ul>
<li>Pro users: clear the circuit and rebuild it from memory. The <b>🎯 W state</b> lab mission rewards +75 XP.</li>
<li>What happens if you change step 1 to Ry(90°)? (Hint: q0 now takes half the probability, and the three outcomes are no longer equal.)</li>
</ul>`,
    quiz: [
      { q: "Why is the first rotation about 70.5°?", options: ["It's a random choice", "So q0 is 1 with probability exactly ⅓", "To make 50/50", "To entangle q0"], answer: 1, why: "sin²(70.5°/2) = ⅓." },
      { q: "When does q2 end up as 1?", options: ["Always", "When q0 is 1", "Only when q0 and q1 are both 0", "When q1 is 1"], answer: 2, why: "X sets q2 = 1, and each CNOT flips it back if q0 or q1 is 1." },
    ],
  },
  {
    id: "tut-random", type: "tutorial", level: "basic", emoji: "🎲", minutes: 5,
    title: "Tutorial: Build a True Random Number Generator",
    summary: "Use H gates to make genuinely random bits, then random numbers from 0 to 3, and export the circuit to Qiskit.",
    lab: "coin",
    body: `
<p>Computers are bad at randomness. Their "random" numbers come from formulas, so they're actually predictable. Quantum measurement is <b>fundamentally</b> random, which makes a quantum random number generator one of the simplest useful quantum programs. Real ones are sold for cryptography.</p>

<h2>Step 1: One random bit</h2>
<ol>
<li>Open the <a href="lab.html#t=coin">Quantum Coin Flip</a> example: an H then an M on one qubit.</li>
<li>Press <b>▶ Run 1024 shots</b>: about 512 zeros and 512 ones.</li>
<li>Each single shot is a perfectly unpredictable bit. No formula, no seed.</li>
</ol>

<h2>Step 2: A random number from 0 to 3</h2>
<ol>
<li>Press <b>+</b> next to "Qubits" to add q1.</li>
<li>Put an <b>H</b> and then an <b>M</b> on q1 as well.</li>
<li>Run 1024 shots: four outcomes, <b>00, 10, 01, 11</b>, about 256 each. Read each as a 2-bit number and you have a fair four-sided die.</li>
</ol>
<div class="callout"><b>Scaling up:</b> n qubits with H on each give a uniform random number from 0 to 2ⁿ − 1. With 5 qubits (Pro) that's 0–31.</div>

<h2>Step 3: Export to real code</h2>
<p>Press <b>&lt;/&gt; Qiskit code</b> in the toolbar to get Python code for your circuit. The important lines look like this:</p>
<pre><code>from qiskit import QuantumCircuit
qc = QuantumCircuit(2, 2)
qc.h(0)
qc.h(1)
qc.measure([0, 1], [0, 1])</code></pre>
<p>You can run that code on real quantum hardware through cloud providers.</p>

<h2>Why is it truly random?</h2>
<p>H puts the qubit in (|0⟩ + |1⟩)/√2. Quantum theory, and decades of Bell tests, say there is no hidden variable deciding the result in advance. The outcome is created at the moment of measurement. Even with complete knowledge of the universe, you couldn't predict it.</p>`,
    quiz: [
      { q: "How many equally likely outcomes do 3 qubits with H on each give?", options: ["3", "6", "8", "9"], answer: 2, why: "2³ = 8 outcomes." },
      { q: "Why is quantum randomness better than a computer's random function?", options: ["It's faster", "It's fundamentally unpredictable, not formula-based", "It uses less power", "It's not better"], answer: 1, why: "Pseudo-random generators are deterministic formulas; quantum measurement isn't." },
    ],
  }
);
