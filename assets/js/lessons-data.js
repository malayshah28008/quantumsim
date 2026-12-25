// ============================================================
//  Curriculum: lessons (tracked learning path) + blog articles
//  level: basic | intermediate | advanced | pro
//  Free users get basic + intermediate; advanced + pro need a Pro plan.
// ============================================================
window.QL_LEVELS = [
  { id: "basic", name: "Basic", emoji: "🌱", desc: "No math needed. What qubits are and why they're special.", free: true },
  { id: "intermediate", name: "Intermediate", emoji: "⚙️", desc: "Gates, multi-qubit systems, entanglement and interference.", free: true },
  { id: "advanced", name: "Advanced", emoji: "🚀", desc: "Teleportation, superdense coding and your first algorithms.", free: false },
  { id: "pro", name: "Pro", emoji: "🏆", desc: "QFT, Shor, Bell's theorem, noise, error correction & real hardware.", free: false },
];

window.QL_POSTS = [
  // ===================== BASIC =====================
  {
    id: "what-is-qc", type: "lesson", level: "basic", emoji: "💡", minutes: 6,
    title: "What is Quantum Computing?",
    summary: "A friendly, math-free introduction to why quantum computers are different — and what they're actually good for.",
    lab: "coin",
    body: `
<p>Every computer you've used — phone, laptop, supercomputer — stores information as <b>bits</b>: tiny switches that are either <b>0</b> or <b>1</b>. A quantum computer uses <b>qubits</b>, which follow the rules of quantum physics, the same rules that govern atoms and light.</p>
<h2>Three quantum superpowers</h2>
<ul>
<li><b>Superposition</b> — a qubit can be in a blend of 0 and 1 at the same time.</li>
<li><b>Entanglement</b> — qubits can be linked so that measuring one instantly tells you about the other.</li>
<li><b>Interference</b> — possibilities can add up or cancel out, like waves in water.</li>
</ul>
<p>A quantum algorithm is a clever choreography of these three effects: it spreads out over many possibilities, then uses interference to cancel the wrong answers and amplify the right one.</p>
<h2>A common myth</h2>
<p>You'll often hear “quantum computers try every answer at once.” That's not quite right. When you measure, you get just <b>one</b> answer, at random. The magic is in making the <i>right</i> answer extremely likely before you look.</p>
<div class="callout"><b>Example:</b> To find a name in an unsorted phone book of 1,000,000 entries, a classical computer checks about 500,000 on average. Grover's quantum algorithm needs only about 785 steps.</div>
<h2>What are they good for?</h2>
<ul>
<li>Simulating molecules and materials (new drugs, batteries, fertilisers)</li>
<li>Certain optimisation and search problems</li>
<li>Breaking some of today's encryption (Shor's algorithm) — which is why “post-quantum” cryptography is being rolled out</li>
</ul>
<p>They will <b>not</b> replace your laptop for browsing or games. Think of them as special co-processors for specific hard problems.</p>
<h2>Try it</h2>
<p>Open the lab with the <b>Quantum Coin Flip</b> example — one gate, and you've built your first quantum program.</p>`,
    quiz: [
      { q: "What is the basic unit of quantum information?", options: ["Bit", "Byte", "Qubit", "Quark"], answer: 2, why: "A qubit (quantum bit) can be in a superposition of 0 and 1." },
      { q: "When you measure a qubit in superposition you get…", options: ["Both 0 and 1", "One definite result, 0 or 1", "An error", "The average 0.5"], answer: 1, why: "Measurement always gives a single classical outcome; superposition sets the odds." },
    ],
  },
  {
    id: "bits-vs-qubits", type: "lesson", level: "basic", emoji: "🔢", minutes: 7,
    title: "Bits vs Qubits",
    summary: "How a qubit differs from a bit, written with the friendly ket notation |0⟩ and |1⟩.",
    lab: "coin",
    body: `
<p>A classical bit is like a light switch: <b>off (0)</b> or <b>on (1)</b>. A qubit is more like a dimmer that also has a direction — but with one twist: when you look at it, it snaps to fully off or fully on.</p>
<h2>Ket notation</h2>
<p>Physicists write quantum states inside a “ket”: <code>|0⟩</code> and <code>|1⟩</code>. These are the two basis states — the quantum versions of 0 and 1. A general qubit state is</p>
<div class="formula">|ψ⟩ = α|0⟩ + β|1⟩</div>
<p>α and β are called <b>amplitudes</b>. They can be negative or even complex numbers. The rule that connects them to reality is the <b>Born rule</b>:</p>
<div class="formula">P(0) = |α|² &nbsp;&nbsp; P(1) = |β|² &nbsp;&nbsp; with |α|² + |β|² = 1</div>
<div class="callout"><b>Worked example:</b> |ψ⟩ = (1/√2)|0⟩ + (1/√2)|1⟩. Then P(0) = (1/√2)² = 1/2 and P(1) = 1/2 — a perfectly fair coin.</div>
<div class="callout"><b>Another:</b> |ψ⟩ = (√3/2)|0⟩ − (1/2)|1⟩. P(0) = 3/4 = 75%, P(1) = 1/4 = 25%. The minus sign doesn't change the odds, but it matters for interference later.</div>
<h2>More qubits, more space</h2>
<p>2 bits hold one of 4 values (00, 01, 10, 11). 2 qubits hold a superposition of <b>all 4</b>, with 4 amplitudes. With n qubits, you need 2ⁿ amplitudes to describe the state. 50 qubits already need over a quadrillion numbers — that's why quantum systems are hard to simulate classically.</p>`,
    quiz: [
      { q: "For |ψ⟩ = 0.6|0⟩ + 0.8|1⟩, what is P(1)?", options: ["0.8", "0.64", "0.36", "0.2"], answer: 1, why: "P(1) = |0.8|² = 0.64." },
      { q: "How many amplitudes describe a 3-qubit state?", options: ["3", "6", "8", "9"], answer: 2, why: "2³ = 8 basis states: 000 through 111." },
    ],
  },
  {
    id: "superposition", type: "lesson", level: "basic", emoji: "🌗", minutes: 6,
    title: "Superposition Explained",
    summary: "What it really means to be ‘both 0 and 1’, and how the Hadamard gate creates it.",
    lab: "coin",
    body: `
<p>Superposition is <b>not</b> “we don't know if it's 0 or 1.” A classical coin under a cup is secretly heads or tails. A qubit in superposition genuinely has no definite value until it is measured — and we can <i>prove</i> the difference with interference.</p>
<h2>The Hadamard gate</h2>
<p>The <b>H</b> gate is the superposition maker:</p>
<div class="formula">H|0⟩ = (|0⟩ + |1⟩)/√2 = |+⟩ &nbsp;&nbsp;&nbsp; H|1⟩ = (|0⟩ − |1⟩)/√2 = |−⟩</div>
<p>Both |+⟩ and |−⟩ give 50/50 results. So how are they different? Apply H again:</p>
<div class="formula">H|+⟩ = |0⟩ &nbsp;&nbsp;&nbsp; H|−⟩ = |1⟩</div>
<p>A classical random coin flipped twice is still random. A qubit “flipped” twice by H returns to where it started — every time. That's the fingerprint of genuine superposition.</p>
<div class="callout"><b>Try it:</b> Load the <i>Interference (H·H)</i> example in the lab. One H gives 50/50; two H gates give 0 with 100% certainty.</div>
<h2>Why it matters</h2>
<p>Applying H to each of n qubits puts them in an equal superposition of all 2ⁿ bit-strings. Almost every quantum algorithm starts this way.</p>`,
    quiz: [
      { q: "What does H·H|0⟩ give?", options: ["|1⟩", "|0⟩", "50/50 random", "|+⟩"], answer: 1, why: "H is its own inverse, so applying it twice returns the original state." },
      { q: "|+⟩ and |−⟩ differ in…", options: ["Their probabilities", "The sign (phase) of the |1⟩ amplitude", "Number of qubits", "Nothing"], answer: 1, why: "Same probabilities, opposite phase — revealed by a second H." },
    ],
  },
  {
    id: "measurement", type: "lesson", level: "basic", emoji: "📏", minutes: 6,
    title: "Measurement & Probability",
    summary: "Why measuring changes the qubit, what ‘collapse’ means and why we run circuits many times (shots).",
    lab: "coin",
    body: `
<p>Measurement is the bridge between the quantum world and our classical one. It has two key effects:</p>
<ol><li>You get a single result — 0 or 1 — chosen randomly with probabilities |α|² and |β|².</li>
<li>The qubit <b>collapses</b> into the state you observed. Measure again and you get the same answer.</li></ol>
<h2>Shots</h2>
<p>Because each run gives one random sample, real quantum programs are run many times — each run is called a <b>shot</b>. With 1,024 shots of a fair superposition you might see 0 → 498 times, 1 → 526 times. The histogram approaches the true probabilities as shots increase.</p>
<div class="callout"><b>In the lab:</b> Switch the results panel between <i>Probabilities</i> (exact theory) and <i>Shots</i> (simulated experiment). Re-run a few times and watch the counts wobble.</div>
<h2>Measurement destroys superposition</h2>
<p>If you measure between two H gates, the interference disappears: H → M → H gives 50/50 instead of always 0. Information about “which path” kills interference. This is the heart of the famous double-slit experiment — explore it in the <a href="projects.html#interference">Photon Interferometer</a> project.</p>`,
    quiz: [
      { q: "You measure a qubit and get 1. What happens if you measure again immediately?", options: ["Random result", "Always 1", "Always 0", "The qubit is destroyed"], answer: 1, why: "After collapse the qubit is in |1⟩, so it reads 1 again." },
      { q: "Why run a circuit many times?", options: ["To warm up the hardware", "Each run gives one random sample; many runs estimate probabilities", "To fix bugs", "It's required by law"], answer: 1, why: "Shots build up the outcome histogram." },
    ],
  },
  {
    id: "bloch-sphere", type: "lesson", level: "basic", emoji: "🌐", minutes: 8,
    title: "The Bloch Sphere",
    summary: "The best picture of a single qubit: every state is a point on a sphere, and every gate is a rotation.",
    lab: "phase",
    body: `
<p>Any single-qubit state can be written as</p>
<div class="formula">|ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩</div>
<p>Two angles — θ (latitude) and φ (longitude) — means the state is a point on a sphere: the <b>Bloch sphere</b>.</p>
<ul>
<li><b>North pole</b> = |0⟩, <b>south pole</b> = |1⟩</li>
<li><b>Equator</b> = 50/50 superpositions; |+⟩ is at +X, |−⟩ at −X, |+i⟩ at +Y</li>
<li><b>Height</b> (z) sets the probabilities: P(0) = (1 + z)/2</li>
<li><b>Angle around the equator</b> (φ) is the <b>phase</b></li>
</ul>
<h2>Gates are rotations</h2>
<table class="table"><tr><th>Gate</th><th>Rotation</th></tr>
<tr><td>X</td><td>180° about the X axis</td></tr><tr><td>Y</td><td>180° about the Y axis</td></tr>
<tr><td>Z</td><td>180° about the Z axis</td></tr><tr><td>S / T</td><td>90° / 45° about Z</td></tr>
<tr><td>H</td><td>180° about the diagonal between X and Z</td></tr></table>
<div class="callout"><b>Explore:</b> The <a href="projects.html#bloch">Bloch Sphere Explorer</a> lets you tap gates and watch the arrow move with a trail.</div>
<h2>A hint of entanglement</h2>
<p>When a qubit is entangled with another, its arrow <b>shrinks inside</b> the sphere — it no longer has a pure state of its own. In the lab, a Bell pair's arrows shrink to the centre and show a 🔗 badge.</p>`,
    quiz: [
      { q: "Where is |1⟩ on the Bloch sphere?", options: ["North pole", "South pole", "+X", "Centre"], answer: 1, why: "|0⟩ is the north pole and |1⟩ the south pole." },
      { q: "Which gate changes only the phase (rotates about Z)?", options: ["X", "H", "S", "Y"], answer: 2, why: "S is a 90° rotation about Z — probabilities are unchanged." },
    ],
  },

  // ===================== INTERMEDIATE =====================
  {
    id: "single-qubit-gates", type: "lesson", level: "intermediate", emoji: "🎛️", minutes: 10,
    title: "Single-Qubit Gates (X, Y, Z, H)",
    summary: "The matrices behind the most important gates, with worked examples you can verify in the lab.",
    lab: "phase",
    body: `
<p>A quantum gate is a 2×2 <b>unitary matrix</b> acting on the amplitude vector (α, β). Unitary means it preserves total probability and is always reversible.</p>
<h2>The Pauli gates</h2>
<div class="formula">X = [[0,1],[1,0]] &nbsp; Y = [[0,−i],[i,0]] &nbsp; Z = [[1,0],[0,−1]]</div>
<ul><li><b>X</b> swaps α and β — the quantum NOT.</li><li><b>Z</b> flips the sign of β — a phase flip.</li><li><b>Y</b> does both, with a factor of i.</li></ul>
<h2>Hadamard</h2>
<div class="formula">H = (1/√2) [[1,1],[1,−1]]</div>
<div class="callout"><b>Worked example — H on |1⟩:</b><br>H·(0,1) = (1/√2)(1·0 + 1·1, 1·0 − 1·1) = (1/√2, −1/√2) = |−⟩ ✔</div>
<h2>Useful identities</h2>
<ul><li>X² = Y² = Z² = H² = I (each undoes itself)</li><li><b>HZH = X</b> and <b>HXH = Z</b> — H swaps the X and Z worlds</li></ul>
<div class="callout"><b>Lab challenge:</b> The <i>Phase Kick</i> example builds H → Z → H. Verify it behaves exactly like X: the output is always 1.</div>
<h2>Code (Qiskit)</h2>
<pre><code>from qiskit import QuantumCircuit
qc = QuantumCircuit(1, 1)
qc.h(0); qc.z(0); qc.h(0)   # equivalent to X
qc.measure(0, 0)</code></pre>`,
    quiz: [
      { q: "X applied to α|0⟩ + β|1⟩ gives…", options: ["α|0⟩ − β|1⟩", "β|0⟩ + α|1⟩", "α|1⟩", "−α|0⟩ + β|1⟩"], answer: 1, why: "X swaps the two amplitudes." },
      { q: "HZH equals…", options: ["Z", "Y", "X", "I"], answer: 2, why: "Conjugating Z by H turns it into X." },
      { q: "Why must quantum gates be unitary?", options: ["They run faster", "To preserve total probability and stay reversible", "To use less power", "They don't have to be"], answer: 1, why: "Unitary matrices keep |α|²+|β|²=1 and have inverses." },
    ],
  },
  {
    id: "phase-rotations", type: "lesson", level: "intermediate", emoji: "🌀", minutes: 9,
    title: "Phase Gates & Rotations",
    summary: "S, T and the Rx/Ry/Rz rotation family — the knobs that let you reach any single-qubit state.",
    lab: "phase",
    body: `
<p><b>Phase</b> is the hidden part of a quantum state. It doesn't change probabilities directly, but it decides how amplitudes interfere.</p>
<h2>Phase gates</h2>
<div class="formula">S = [[1,0],[0,i]] (90° about Z) &nbsp;&nbsp; T = [[1,0],[0,e^{iπ/4}]] (45° about Z)</div>
<p>Note T² = S and S² = Z. The T gate is special: together with H and CNOT it forms a <b>universal gate set</b> — any quantum computation can be approximated with them.</p>
<h2>Rotation gates</h2>
<div class="formula">Ry(θ) = [[cos θ/2, −sin θ/2],[sin θ/2, cos θ/2]]</div>
<p>Ry(θ) on |0⟩ gives cos(θ/2)|0⟩ + sin(θ/2)|1⟩, so <b>P(1) = sin²(θ/2)</b>.</p>
<div class="callout"><b>Worked example — a biased coin:</b> Want P(1) = 25%? Solve sin²(θ/2) = 0.25 → θ/2 = 30° → θ = 60° (π/3). In the lab, drop an Ry gate, set θ = 60° in the inspector, and check the histogram.</div>
<h2>Why the half-angles?</h2>
<p>An angle of θ on the Bloch sphere corresponds to θ/2 in the amplitudes. That's why a full 360° rotation multiplies the state by −1 — a global phase you can never observe.</p>`,
    quiz: [
      { q: "What is S·S?", options: ["I", "T", "Z", "X"], answer: 2, why: "Two 90° Z-rotations make a 180° Z-rotation." },
      { q: "Which angle θ in Ry(θ)|0⟩ gives P(1) = 50%?", options: ["π/4", "π/2", "π", "2π"], answer: 1, why: "sin²(π/4) = 1/2." },
    ],
  },
  {
    id: "multi-qubit", type: "lesson", level: "intermediate", emoji: "🧮", minutes: 9,
    title: "Multi-Qubit Systems",
    summary: "Tensor products, basis ordering and how 2 qubits make 4 amplitudes.",
    lab: "bell",
    body: `
<p>Two qubits live in a 4-dimensional space with basis |00⟩, |01⟩, |10⟩, |11⟩. If the qubits are independent, the joint state is the <b>tensor product</b>:</p>
<div class="formula">(a|0⟩ + b|1⟩) ⊗ (c|0⟩ + d|1⟩) = ac|00⟩ + ad|01⟩ + bc|10⟩ + bd|11⟩</div>
<div class="callout"><b>Worked example:</b> |+⟩ ⊗ |0⟩ = (1/√2)(|00⟩ + |10⟩). Measuring gives 00 or 10 — the first qubit is random, the second is always 0.</div>
<h2>Bit ordering — watch out!</h2>
<p>In QubitVerse, labels read <b>left-to-right as q0 q1 q2…</b> (q0 is the top wire). Qiskit uses the opposite convention (q0 is the <i>rightmost</i> digit). Both are fine — just be consistent.</p>
<h2>Separable vs entangled</h2>
<p>A state that can be written as a tensor product is <b>separable</b>. One that can't is <b>entangled</b>. Try factoring (|00⟩ + |11⟩)/√2: you'd need ac = bd = 1/√2 but ad = bc = 0 — impossible. So it's entangled — that's the next lesson.</p>`,
    quiz: [
      { q: "|1⟩ ⊗ |0⟩ equals…", options: ["|01⟩", "|10⟩", "|11⟩", "|00⟩"], answer: 1, why: "First qubit 1, second qubit 0 → |10⟩." },
      { q: "Is (|00⟩ + |01⟩)/√2 entangled?", options: ["Yes", "No — it equals |0⟩ ⊗ |+⟩"], answer: 1, why: "It factors as |0⟩ ⊗ (|0⟩+|1⟩)/√2." },
    ],
  },
  {
    id: "entanglement", type: "lesson", level: "intermediate", emoji: "🔗", minutes: 10,
    title: "CNOT & Entanglement (Bell States)",
    summary: "Build the famous Bell pair with H + CNOT and understand ‘spooky action at a distance’.",
    lab: "bell",
    body: `
<p>The <b>CNOT</b> (controlled-NOT) gate flips the target qubit if and only if the control is |1⟩:</p>
<table class="table"><tr><th>Input</th><th>Output</th></tr><tr><td>|00⟩</td><td>|00⟩</td></tr><tr><td>|01⟩</td><td>|01⟩</td></tr><tr><td>|10⟩</td><td>|11⟩</td></tr><tr><td>|11⟩</td><td>|10⟩</td></tr></table>
<p>(first digit = control). On classical inputs it's just a reversible XOR. On superpositions it creates entanglement.</p>
<h2>Building a Bell pair</h2>
<div class="formula">|00⟩ —H on q0→ (|00⟩ + |10⟩)/√2 —CNOT→ (|00⟩ + |11⟩)/√2</div>
<p>This is |Φ⁺⟩, the most famous entangled state. Measure either qubit: 50/50 random. But the two results <b>always agree</b>.</p>
<h2>The four Bell states</h2>
<table class="table"><tr><th>State</th><th>Recipe</th><th>Results</th></tr>
<tr><td>|Φ⁺⟩ = (|00⟩+|11⟩)/√2</td><td>H, CNOT</td><td>same</td></tr>
<tr><td>|Φ⁻⟩ = (|00⟩−|11⟩)/√2</td><td>X q0, H, CNOT</td><td>same</td></tr>
<tr><td>|Ψ⁺⟩ = (|01⟩+|10⟩)/√2</td><td>X q1, H, CNOT</td><td>opposite</td></tr>
<tr><td>|Ψ⁻⟩ = (|01⟩−|10⟩)/√2</td><td>X both, H, CNOT</td><td>opposite</td></tr></table>
<h2>Can it send messages faster than light?</h2>
<p><b>No.</b> Each side alone just sees random 50/50 results. The correlation only shows up when Alice and Bob compare notes over a normal (light-speed or slower) channel.</p>
<div class="callout"><b>See it animated:</b> the <a href="projects.html#entanglement">Entanglement project</a> lets you create pairs and measure them one at a time.</div>
<pre><code>qc = QuantumCircuit(2, 2)
qc.h(0)
qc.cx(0, 1)
qc.measure([0, 1], [0, 1])   # only '00' and '11' appear</code></pre>`,
    quiz: [
      { q: "CNOT with control=1, target=0 outputs target =", options: ["0", "1", "random", "unchanged"], answer: 1, why: "Control is 1, so the target flips 0 → 1." },
      { q: "In |Φ⁺⟩, if Alice measures 1, Bob will measure…", options: ["0", "1", "random", "nothing"], answer: 1, why: "|Φ⁺⟩ only contains 00 and 11." },
      { q: "Can entanglement send information faster than light?", options: ["Yes", "No"], answer: 1, why: "Local results are random; comparing them requires classical communication." },
    ],
  },
  {
    id: "interference", type: "lesson", level: "intermediate", emoji: "🌊", minutes: 8,
    title: "Quantum Interference",
    summary: "How amplitudes cancel and reinforce — the engine of every quantum speed-up.",
    lab: "interference",
    body: `
<p>Probabilities are always positive, so they can only add up. <b>Amplitudes</b> can be negative (or complex), so they can <b>cancel</b>. That's interference.</p>
<h2>Step by step: H·H|0⟩</h2>
<p>After the first H: (1/√2)|0⟩ + (1/√2)|1⟩. Apply H to each part:</p>
<div class="formula">(1/√2)·H|0⟩ = ½|0⟩ + ½|1⟩<br>(1/√2)·H|1⟩ = ½|0⟩ − ½|1⟩</div>
<p>Add: |0⟩ gets ½ + ½ = 1 (<b>constructive</b>). |1⟩ gets ½ − ½ = 0 (<b>destructive</b>). Result: |0⟩ with certainty.</p>
<h2>Phase controls interference</h2>
<p>Insert a Z between the two H gates and the sign of the |1⟩ path flips — now |1⟩ wins with certainty. Insert Rz(θ) and you get any mixture: P(1) = sin²(θ/2).</p>
<div class="callout"><b>Algorithm design in one sentence:</b> arrange phases so that the paths to wrong answers cancel and the paths to the right answer add up.</div>
<p>Explore the physical version in the <a href="projects.html#interference">Photon Interferometer</a> project.</p>`,
    quiz: [
      { q: "What does H·Z·H|0⟩ give?", options: ["|0⟩", "|1⟩", "50/50", "|+⟩"], answer: 1, why: "HZH = X, so |0⟩ becomes |1⟩." },
      { q: "Interference is possible because amplitudes can be…", options: ["Large", "Negative or complex", "Integers", "Measured"], answer: 1, why: "Signs/phases let contributions cancel." },
    ],
  },

  // ===================== ADVANCED =====================
  {
    id: "teleportation", type: "lesson", level: "advanced", emoji: "📡", minutes: 12,
    title: "Quantum Teleportation",
    summary: "Move an unknown qubit state using one Bell pair and two classical bits — the full protocol, step by step.",
    lab: "teleport",
    body: `
<p>Teleportation moves a quantum <i>state</i> (not matter) from Alice to Bob. It's a core building block of quantum networks.</p>
<h2>Why it's needed</h2>
<p>The <b>no-cloning theorem</b> says you can't copy an unknown quantum state. Measuring it destroys it. Teleportation gets around both by consuming entanglement.</p>
<h2>The protocol</h2>
<ol>
<li>Alice has |ψ⟩ = α|0⟩ + β|1⟩ on q0.</li>
<li>Create a Bell pair on q1 (Alice) and q2 (Bob): H on q1, CNOT q1→q2.</li>
<li>Alice applies CNOT q0→q1, then H on q0.</li>
<li>Alice measures q0 and q1 → two bits (m0, m1) and sends them to Bob.</li>
<li>Bob applies X if m1 = 1, then Z if m0 = 1. His qubit is now |ψ⟩.</li>
</ol>
<div class="callout"><b>Why it works:</b> after step 3 the state can be rewritten as<br>½[|00⟩(α|0⟩+β|1⟩) + |01⟩(α|1⟩+β|0⟩) + |10⟩(α|0⟩−β|1⟩) + |11⟩(α|1⟩−β|0⟩)]<br>Each measurement result leaves Bob with ψ up to a known X and/or Z.</div>
<h2>In the lab</h2>
<p>The <i>Quantum Teleportation</i> template uses the <b>deferred measurement</b> trick: the classically-controlled X and Z are replaced by CNOT and CZ gates. Check q2's Bloch sphere at the end — it matches q0's starting state.</p>
<pre><code>qc = QuantumCircuit(3)
qc.ry(pi/3, 0)                    # the message
qc.h(1); qc.cx(1, 2)              # Bell pair
qc.cx(0, 1); qc.h(0)              # Alice's operations
qc.cx(1, 2); qc.cz(0, 2)          # Bob's corrections (deferred)</code></pre>`,
    quiz: [
      { q: "How many classical bits must Alice send?", options: ["0", "1", "2", "Infinite"], answer: 2, why: "Two measurement outcomes, m0 and m1." },
      { q: "After teleportation, Alice's original qubit…", options: ["Still holds ψ", "No longer holds ψ", "Holds a copy of ψ", "Disappears physically"], answer: 1, why: "No-cloning: the state moves; it isn't copied." },
    ],
  },
  {
    id: "superdense", type: "lesson", level: "advanced", emoji: "📦", minutes: 9,
    title: "Superdense Coding",
    summary: "Send two classical bits by transmitting a single qubit — teleportation's mirror image.",
    lab: "superdense",
    body: `
<p>Alice and Bob share a Bell pair |Φ⁺⟩. Alice can send Bob <b>2 bits</b> by sending him just her <b>1 qubit</b>.</p>
<h2>Encoding</h2>
<table class="table"><tr><th>Message</th><th>Alice applies</th><th>Resulting state</th></tr>
<tr><td>00</td><td>I</td><td>|Φ⁺⟩</td></tr><tr><td>01</td><td>X</td><td>|Ψ⁺⟩</td></tr>
<tr><td>10</td><td>Z</td><td>|Φ⁻⟩</td></tr><tr><td>11</td><td>X then Z</td><td>|Ψ⁻⟩</td></tr></table>
<h2>Decoding</h2>
<p>Bob receives Alice's qubit and runs the Bell circuit backwards: CNOT q0→q1, then H on q0, then measures both. The four Bell states map to the four 2-bit messages.</p>
<div class="callout"><b>Lab:</b> the <i>Superdense Coding</i> template sends “11”. Swap the X/Z gates to send other messages and watch the output change.</div>`,
    quiz: [
      { q: "To send '01', Alice applies…", options: ["I", "X", "Z", "XZ"], answer: 1, why: "X turns |Φ⁺⟩ into |Ψ⁺⟩, which decodes to 01." },
      { q: "What resource makes superdense coding possible?", options: ["A faster cable", "Pre-shared entanglement", "Error correction", "Superposition alone"], answer: 1, why: "The shared Bell pair carries the extra capacity." },
    ],
  },
  {
    id: "deutsch-jozsa", type: "lesson", level: "advanced", emoji: "⚖️", minutes: 11,
    title: "Deutsch–Jozsa & Bernstein–Vazirani",
    summary: "The first algorithms to show a provable quantum advantage, explained through phase kickback.",
    lab: "deutsch",
    body: `
<p>Suppose a black-box function f(x) is promised to be either <b>constant</b> (same output for all inputs) or <b>balanced</b> (0 for half, 1 for half). Classically you may need 2ⁿ⁻¹+1 queries to be sure. Deutsch–Jozsa needs <b>one</b>.</p>
<h2>The key trick: phase kickback</h2>
<p>Prepare the output qubit in |−⟩ (X then H). The oracle maps |x⟩|−⟩ → (−1)^{f(x)}|x⟩|−⟩. The function's value becomes a <b>phase</b> on the input register.</p>
<h2>The circuit</h2>
<ol><li>H on all input qubits; X then H on the output qubit.</li><li>Apply the oracle once.</li><li>H on the input qubits and measure.</li></ol>
<p>All zeros ⇒ constant. Anything else ⇒ balanced. The lab's <i>Deutsch Algorithm</i> (1 input) uses CNOT as a balanced oracle and outputs 1.</p>
<h2>Bernstein–Vazirani</h2>
<p>Same circuit, different promise: f(x) = s·x (mod 2) for a hidden string s. One query reveals all of s. In the lab template, CNOTs from q0 and q2 encode s = 101 — and the measurement reads exactly 101.</p>`,
    quiz: [
      { q: "Phase kickback requires the target qubit to be in…", options: ["|0⟩", "|1⟩", "|−⟩", "|+⟩"], answer: 2, why: "|−⟩ is an eigenstate of X, turning f(x) into a phase." },
      { q: "How many oracle queries does Bernstein–Vazirani need?", options: ["1", "n", "2ⁿ", "n²"], answer: 0, why: "A single query reveals the whole hidden string." },
    ],
  },
  {
    id: "grover", type: "lesson", level: "advanced", emoji: "🔍", minutes: 12,
    title: "Grover's Search Algorithm",
    summary: "Quadratic speed-up for unstructured search, built from an oracle and the ‘inversion about the mean’.",
    lab: "grover2",
    body: `
<p>Searching N unsorted items classically takes ~N/2 tries on average. Grover's algorithm takes about <b>(π/4)·√N</b>.</p>
<h2>Two ingredients</h2>
<ol><li><b>Oracle</b>: flips the sign of the marked item's amplitude.</li><li><b>Diffuser</b>: reflects every amplitude about the average. The negative one ends up far above the average; the others shrink.</li></ol>
<p>Repeat both steps ≈ (π/4)√N times, then measure.</p>
<div class="callout"><b>N = 4 is perfect:</b> one iteration gives the marked item with 100% probability. Load <i>Grover Search (find 11)</i> in the lab — the oracle is a CZ, and the diffuser is H·X·CZ·X·H.</div>
<h2>Geometric picture</h2>
<p>Each iteration rotates the state by an angle 2θ towards the answer, where sin θ = 1/√N. Too many iterations overshoot! Try it in the <a href="projects.html#grover">Grover Visualizer</a>: the success probability peaks around iteration 3 for N = 16 and then falls.</p>
<table class="table"><tr><th>N</th><th>Classical (avg)</th><th>Grover</th></tr><tr><td>16</td><td>8</td><td>3</td></tr><tr><td>1,000,000</td><td>500,000</td><td>~785</td></tr></table>`,
    quiz: [
      { q: "Optimal Grover iterations for N = 16?", options: ["1", "3", "8", "16"], answer: 1, why: "(π/4)·√16 ≈ 3.14 → 3 iterations." },
      { q: "What does the oracle do?", options: ["Measures the answer", "Flips the sign of the marked amplitude", "Adds a qubit", "Sorts the list"], answer: 1, why: "It marks the answer with a phase of −1." },
    ],
  },

  // ===================== PRO =====================
  {
    id: "qft", type: "lesson", level: "pro", emoji: "🎼", minutes: 14,
    title: "The Quantum Fourier Transform",
    summary: "The exponentially fast Fourier transform at the heart of phase estimation and Shor's algorithm.",
    lab: "qft",
    body: `
<p>The QFT maps a basis state |x⟩ to a superposition whose phases encode x:</p>
<div class="formula">QFT|x⟩ = (1/√N) Σ_k e^{2πi·xk/N} |k⟩</div>
<p>On n qubits it uses only O(n²) gates — versus O(n·2ⁿ) for the classical FFT on the same vector.</p>
<h2>The circuit pattern</h2>
<ol><li>H on the first qubit, then controlled-phase rotations CP(π/2), CP(π/4), … from each later qubit.</li><li>Repeat for the next qubit with one fewer rotation.</li><li>Finish with SWAPs to reverse qubit order.</li></ol>
<div class="callout"><b>Lab:</b> the <i>QFT on |110⟩</i> template shows the textbook 3-qubit circuit. All 8 outcomes are equally likely — the information is in the <b>phases</b>. Open the <i>State vector</i> tab to see the phase colours rotate.</div>
<h2>Why it matters</h2>
<p>Quantum Phase Estimation uses the inverse QFT to read out an eigenvalue phase. Shor's algorithm uses phase estimation to find the period of modular exponentiation — and from the period, the factors.</p>`,
    quiz: [
      { q: "Gate count of the n-qubit QFT scales as…", options: ["O(n)", "O(n²)", "O(2ⁿ)", "O(n·2ⁿ)"], answer: 1, why: "n Hadamards plus ~n²/2 controlled rotations." },
      { q: "Measuring right after a QFT on a basis state gives…", options: ["Always x", "A uniformly random outcome", "Always 0", "An error"], answer: 1, why: "All amplitudes have equal magnitude; only phases differ." },
    ],
  },
  {
    id: "shor", type: "lesson", level: "pro", emoji: "🔐", minutes: 13,
    title: "Shor's Algorithm (Overview)",
    summary: "How period-finding factors large numbers — and why it threatens RSA encryption.",
    lab: "qft",
    body: `
<p>RSA security rests on the difficulty of factoring a large number N = p·q. Shor (1994) showed a quantum computer can factor in polynomial time.</p>
<h2>The classical reduction</h2>
<ol><li>Pick a random a &lt; N. Compute gcd(a, N); if it's not 1, you've found a factor.</li>
<li>Find the <b>period</b> r of f(x) = aˣ mod N (the smallest r with aʳ ≡ 1 mod N). <i>This is the quantum step.</i></li>
<li>If r is even and a^{r/2} ≢ −1 (mod N), then gcd(a^{r/2} ± 1, N) gives the factors.</li></ol>
<div class="callout"><b>Worked example, N = 15, a = 7:</b> powers of 7 mod 15 are 7, 4, 13, 1, … so r = 4. Then 7² = 49; gcd(48, 15) = 3 and gcd(50, 15) = 5. Factors: 3 × 5 ✔</div>
<h2>The quantum part</h2>
<p>A register in uniform superposition computes aˣ mod N for all x at once. An inverse QFT then turns the periodic structure into peaks at multiples of N/r (in the appropriate register size), from which r is recovered with continued fractions.</p>
<h2>Reality check</h2>
<p>Breaking 2048-bit RSA is estimated to need on the order of a million noisy physical qubits running for days, with error correction. That's why governments are already migrating to post-quantum cryptography (e.g. NIST's ML-KEM / ML-DSA standards).</p>`,
    quiz: [
      { q: "Which step of Shor's algorithm is quantum?", options: ["Computing gcd", "Finding the period r", "Picking a", "Checking r is even"], answer: 1, why: "Period finding uses the QFT; the rest is classical." },
      { q: "For N = 15, a = 7, the period r is…", options: ["2", "3", "4", "15"], answer: 2, why: "7, 4, 13, 1 → repeats after 4 steps." },
    ],
  },
  {
    id: "bell-theorem", type: "lesson", level: "pro", emoji: "🏅", minutes: 11,
    title: "Bell's Theorem & the CHSH Game",
    summary: "The experiment that proved nature isn't classical — and won the 2022 Nobel Prize.",
    lab: "bell",
    body: `
<p>Einstein suspected entangled particles carry hidden instructions (“local hidden variables”). In 1964 John Bell showed this idea makes a testable prediction.</p>
<h2>The CHSH inequality</h2>
<p>Alice picks a measurement angle a or a′; Bob picks b or b′. Each outcome is ±1. Define the correlation E(a,b) = P(same) − P(different). Then any local hidden-variable theory obeys</p>
<div class="formula">S = |E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′)| ≤ 2</div>
<h2>The quantum prediction</h2>
<p>For |Φ⁺⟩ measured at polarizer-style angles, E(a,b) = cos 2(a − b). With a = 0°, a′ = 45°, b = 22.5°, b′ = 67.5°:</p>
<div class="formula">S = 4 × cos 45° = 2√2 ≈ 2.83 &gt; 2</div>
<p>This maximum is called <b>Tsirelson's bound</b>. Experiments by Aspect, Clauser and Zeilinger confirmed violations, earning the 2022 Nobel Prize in Physics.</p>
<div class="callout"><b>Run it yourself:</b> the <a href="projects.html#entanglement">CHSH experiment</a> lets you set all four angles and measure S from thousands of simulated pairs.</div>`,
    quiz: [
      { q: "The classical bound on S is…", options: ["1", "2", "2√2", "4"], answer: 1, why: "Local hidden-variable theories satisfy S ≤ 2." },
      { q: "The maximum quantum value of S is…", options: ["2", "2√2", "3", "4"], answer: 1, why: "Tsirelson's bound is 2√2 ≈ 2.83." },
    ],
  },
  {
    id: "noise-qec", type: "lesson", level: "pro", emoji: "🛡️", minutes: 13,
    title: "Noise, Decoherence & Error Correction",
    summary: "Why real qubits make mistakes, how to model noise, and how error-correcting codes fight back.",
    lab: "bell",
    body: `
<p>Real qubits are fragile. Stray heat, electromagnetic fields and imperfect control cause errors. Two numbers dominate hardware spec sheets:</p>
<ul><li><b>T1</b> (relaxation): how long before |1⟩ decays to |0⟩.</li><li><b>T2</b> (dephasing): how long the phase survives.</li></ul>
<h2>Modelling noise</h2>
<p>A common simple model is the <b>depolarizing channel</b>: after each gate, with probability p, a random X, Y or Z error hits the qubit. <b>Readout error</b> flips measured bits with some probability.</p>
<div class="callout"><b>Lab (Pro):</b> turn on gate noise and readout error in the results panel, then run a Bell pair. You'll see forbidden outcomes 01 and 10 creep in — exactly what happens on real hardware.</div>
<h2>Error correction in a nutshell</h2>
<p>We can't copy qubits, but we <i>can</i> spread one logical qubit across many physical ones. The <b>3-qubit bit-flip code</b> encodes α|0⟩+β|1⟩ as α|000⟩+β|111⟩ using two CNOTs. Measuring parities (q0⊕q1, q1⊕q2) with extra ancilla qubits reveals which qubit flipped <i>without</i> revealing α or β.</p>
<p>Modern codes like the <b>surface code</b> protect against both bit and phase flips. If physical error rates are below a threshold (≈1%), adding more qubits makes the logical qubit exponentially more reliable.</p>`,
    quiz: [
      { q: "T2 measures…", options: ["Gate speed", "How long phase coherence lasts", "Number of qubits", "Readout accuracy"], answer: 1, why: "T2 is the dephasing time." },
      { q: "The 3-qubit bit-flip code encodes |1⟩ as…", options: ["|100⟩", "|111⟩", "|101⟩", "|010⟩"], answer: 1, why: "Repetition: |1⟩ → |111⟩." },
    ],
  },
  {
    id: "real-hardware", type: "lesson", level: "pro", emoji: "🖥️", minutes: 12,
    title: "From Simulator to Real Hardware with Qiskit",
    summary: "Export your lab circuit to Python and run it on IBM Quantum devices — a complete tutorial.",
    lab: "bell",
    body: `
<p>Everything you build in the QubitVerse lab can be exported with the <b>&lt;/&gt; Qiskit code</b> button. Here's how to run it.</p>
<h2>1. Install</h2>
<pre><code>pip install qiskit qiskit-ibm-runtime</code></pre>
<h2>2. Run locally on a simulator</h2>
<pre><code>from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

qc = QuantumCircuit(2, 2)
qc.h(0)
qc.cx(0, 1)
qc.measure([0, 1], [0, 1])

result = StatevectorSampler().run([qc], shots=1024).result()
print(result[0].data.c.get_counts())   # {'00': ~512, '11': ~512}</code></pre>
<h2>3. Run on a real quantum computer</h2>
<p>Create a free IBM Quantum account, copy your API token, then:</p>
<pre><code>from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2
from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager

service = QiskitRuntimeService(channel="ibm_quantum_platform", token="YOUR_TOKEN")
backend = service.least_busy(operational=True, simulator=False)

pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
isa_circuit = pm.run(qc)

job = SamplerV2(mode=backend).run([isa_circuit], shots=1024)
print(job.result()[0].data.c.get_counts())</code></pre>
<p>On real hardware you'll see a few “impossible” outcomes like 01 and 10. That's noise — compare with the noise sliders in the lab.</p>
<h2>4. Read the results correctly</h2>
<p>Qiskit prints bit-strings with q0 as the <b>rightmost</b> digit; QubitVerse shows q0 on the <b>left</b>. Reverse the string to compare.</p>
<div class="callout"><b>Tip:</b> API details change between Qiskit versions — check the official IBM Quantum documentation if a call has been renamed.</div>`,
    quiz: [
      { q: "Why does a real-hardware Bell pair show some 01/10 results?", options: ["A bug in Qiskit", "Hardware noise", "Entanglement failed completely", "Wrong token"], answer: 1, why: "Gate and readout errors produce small amounts of forbidden outcomes." },
      { q: "In Qiskit's output '01' for 2 qubits, q0 is…", options: ["0", "1"], answer: 1, why: "Qiskit is little-endian: q0 is the rightmost digit." },
    ],
  },

  // ===================== BLOG ARTICLES =====================
  {
    id: "blog-roadmap", type: "article", level: "basic", emoji: "🗺️", minutes: 5,
    title: "The 2027 Roadmap to Learning Quantum Computing",
    summary: "A realistic month-by-month plan for students and self-learners — from zero to running real algorithms.",
    body: `
<p>Quantum computing looks intimidating, but the path is well-trodden. Here's a plan that works for most learners at ~5 hours a week.</p>
<h2>Month 1 — Intuition</h2><p>Complete the <a href="learn.html">Basic track</a>. Play with every project on the <a href="projects.html">Projects page</a>. Goal: explain superposition and measurement to a friend.</p>
<h2>Month 2 — The math you actually need</h2><p>Complex numbers, vectors and 2×2 matrix multiplication. That's it. Then do the Intermediate track and complete all lab Missions.</p>
<h2>Month 3 — Algorithms</h2><p>Teleportation, Deutsch–Jozsa, Grover. Rebuild each from memory in the lab before checking the template.</p>
<h2>Month 4 — Real code</h2><p>Export circuits to Qiskit and run them on real hardware. Compare noisy results with the lab's noise simulator.</p>
<h2>Month 5+ — Specialise</h2><p>Pick a direction: algorithms (QFT, Shor, phase estimation), hardware and error correction, or applications such as chemistry and optimisation.</p>
<div class="callout">Consistency beats intensity. 30 minutes a day with your streak counter running will take you further than one long weekend.</div>`,
  },
  {
    id: "blog-careers", type: "article", level: "intermediate", emoji: "💼", minutes: 6,
    title: "Quantum Careers: Roles, Skills and How to Stand Out",
    summary: "What quantum companies hire for, which skills matter, and how to build a portfolio as a student.",
    body: `
<p>The quantum industry needs more than physicists. Common roles include:</p>
<ul><li><b>Quantum software engineer</b> — builds SDKs, compilers and tools (Python, C++, Rust).</li>
<li><b>Quantum algorithm researcher</b> — designs new algorithms (strong math, often a graduate degree).</li>
<li><b>Hardware / control engineer</b> — electronics, microwave engineering, cryogenics, FPGA.</li>
<li><b>Applications scientist</b> — chemistry, finance or optimisation experts who map problems onto quantum methods.</li>
<li><b>Educator / developer advocate</b> — teaches and builds community.</li></ul>
<h2>Build a portfolio</h2>
<ol><li>Finish the full QubitVerse path and share your certificate.</li><li>Publish 3 notebooks: Bell test, Grover, and a small VQE or QAOA experiment.</li><li>Contribute a fix or tutorial to an open-source quantum SDK.</li><li>Write about what you learn — explaining is the best proof of understanding.</li></ol>`,
  },
  {
    id: "blog-hardware", type: "article", level: "advanced", emoji: "🔬", minutes: 7,
    title: "Superconducting, Trapped Ions, Photons, Neutral Atoms: A Tour of Qubit Hardware",
    summary: "How the major qubit technologies work, and the trade-offs between them.",
    body: `
<p>There's no single way to build a qubit. Each platform makes different trade-offs.</p>
<table class="table"><tr><th>Platform</th><th>How it works</th><th>Strengths</th><th>Challenges</th></tr>
<tr><td>Superconducting</td><td>Tiny circuits cooled to ~10 mK behave like artificial atoms</td><td>Very fast gates, mature fabrication</td><td>Short coherence, wiring at scale</td></tr>
<tr><td>Trapped ions</td><td>Individual charged atoms held by electric fields, controlled with lasers</td><td>Excellent fidelity, all-to-all connectivity</td><td>Slower gates</td></tr>
<tr><td>Neutral atoms</td><td>Atoms held in arrays of laser “optical tweezers”</td><td>Large, reconfigurable arrays</td><td>Gate fidelity, atom loss</td></tr>
<tr><td>Photonic</td><td>Qubits encoded in particles of light</td><td>Room-temperature operation, natural for networking</td><td>Photon loss, probabilistic gates</td></tr>
<tr><td>Spin qubits</td><td>Electron spins in silicon, much like transistors</td><td>Tiny, compatible with chip fabs</td><td>Uniformity and control</td></tr></table>
<p>Whatever the platform, the circuits you design in the lab are the same — the compiler maps them to each machine's native gates.</p>`,
  },
  {
    id: "blog-teachers", type: "article", level: "basic", emoji: "🏫", minutes: 5,
    title: "Teaching Quantum Computing in the Classroom: A Guide for Educators",
    summary: "How colleges and schools use virtual labs to teach quantum concepts without expensive hardware.",
    body: `
<p>You don't need a quantum computer to teach quantum computing. A virtual lab gives every student their own hands-on simulator in the browser.</p>
<h2>A 6-week module that works</h2>
<ol><li>Week 1: Bits vs qubits, superposition (Quantum Coin project)</li><li>Week 2: Measurement and the Bloch sphere</li><li>Week 3: Gates as rotations — lab missions</li><li>Week 4: Entanglement & Bell states (Entanglement project)</li><li>Week 5: Teleportation and superdense coding</li><li>Week 6: Grover's algorithm + student presentations</li></ol>
<h2>Tips</h2>
<ul><li>Start with predictions: “What will the histogram show?” before pressing run.</li><li>Use the step-through player to discuss each gate as a class.</li><li>Have students share circuits with the 🔗 Share button for assignments.</li></ul>
<p>Institutions can get bulk seats, an onboarding session and progress reports — see <a href="facility.html">Lab Facility</a>.</p>`,
  },
];

// Per-track progress (badges, ranks and the daily challenge live in game.js)
window.QL_levelStats = function (p, lv) {
  const ls = window.QL_POSTS.filter((l) => l.type === "lesson" && l.level === lv);
  const done = ls.filter((l) => p.completed[l.id]).length;
  return { total: ls.length, done, pct: ls.length ? Math.round((done / ls.length) * 100) : 0, lessons: ls };
};
