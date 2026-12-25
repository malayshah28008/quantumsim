// ============================================================
//  BlochSphere — interactive 3D Bloch sphere on a 2D canvas
//  usage: const b = new BlochSphere(canvas, {color}); b.set(x, y, z)
//  Drag to rotate the view.
// ============================================================
class BlochSphere {
  constructor(canvas, opts = {}) {
    this.c = canvas;
    this.ctx = canvas.getContext("2d");
    this.color = opts.color || "#22d3ee";
    this.labels = opts.labels !== false;
    this.yaw = opts.yaw ?? -0.65;
    this.pitch = opts.pitch ?? 0.38;
    this.autoSpin = opts.autoSpin || 0;
    this.cur = { x: 0, y: 0, z: 1 };
    this.tgt = { x: 0, y: 0, z: 1 };
    this.trail = [];
    this.showTrail = opts.trail || false;
    this._raf = null;
    this.resize();
    this._bind();
    new ResizeObserver(() => { this.resize(); this.draw(); }).observe(canvas);
    this.draw();
    if (this.autoSpin) this._loop();
  }

  resize() {
    const r = this.c.getBoundingClientRect();
    const d = window.devicePixelRatio || 1;
    this.w = Math.max(60, r.width); this.h = Math.max(60, r.height || r.width);
    this.c.width = this.w * d; this.c.height = this.h * d;
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  _bind() {
    let drag = null;
    const down = (e) => { const p = e.touches ? e.touches[0] : e; drag = { x: p.clientX, y: p.clientY, yaw: this.yaw, pitch: this.pitch }; };
    const move = (e) => {
      if (!drag) return;
      const p = e.touches ? e.touches[0] : e;
      this.yaw = drag.yaw + (p.clientX - drag.x) * 0.01;
      this.pitch = Math.max(-1.3, Math.min(1.3, drag.pitch + (p.clientY - drag.y) * 0.01));
      this.draw();
      if (e.cancelable) e.preventDefault();
    };
    const up = () => (drag = null);
    this.c.addEventListener("mousedown", down);
    this.c.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("mousemove", move);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("mouseup", up);
    window.addEventListener("touchend", up);
    this.c.style.cursor = "grab";
  }

  set(x, y, z, instant = false) {
    this.tgt = { x, y, z };
    if (instant) { this.cur = { x, y, z }; this.draw(); return; }
    this._loop();
  }
  setAngles(theta, phi, instant) {
    this.set(Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta), instant);
  }

  _loop() {
    if (this._raf) return;
    const step = () => {
      const c = this.cur, t = this.tgt;
      const k = 0.14;
      c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k; c.z += (t.z - c.z) * k;
      // keep the arrow on the sphere surface while travelling between pure states
      const lt = Math.hypot(t.x, t.y, t.z), lc = Math.hypot(c.x, c.y, c.z);
      if (lt > 0.98 && lc > 0.05) { const s = (lc + (lt - lc) * 0.5) / lc; c.x *= s; c.y *= s; c.z *= s; }
      if (this.showTrail) { this.trail.push({ ...c }); if (this.trail.length > 90) this.trail.shift(); }
      if (this.autoSpin) this.yaw += this.autoSpin;
      this.draw();
      const done = Math.abs(t.x - c.x) + Math.abs(t.y - c.y) + Math.abs(t.z - c.z) < 0.002;
      if (done && !this.autoSpin) { this.cur = { ...t }; this.draw(); this._raf = null; return; }
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }

  proj(x, y, z) {
    const a = this.yaw, b = this.pitch;
    const x1 = x * Math.cos(a) - y * Math.sin(a);
    const y1 = x * Math.sin(a) + y * Math.cos(a);
    const y2 = y1 * Math.cos(b) - z * Math.sin(b);
    const z2 = y1 * Math.sin(b) + z * Math.cos(b);
    return { sx: this.cx + this.R * x1, sy: this.cy - this.R * z2, front: -y2 >= -1e-9, depth: -y2 };
  }

  draw() {
    const ctx = this.ctx, w = this.w, h = this.h;
    this.cx = w / 2; this.cy = h / 2; this.R = Math.min(w, h) * (this.labels ? 0.36 : 0.44);
    const R = this.R, cx = this.cx, cy = this.cy;
    ctx.clearRect(0, 0, w, h);

    // sphere body
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, "rgba(167,139,250,0.28)");
    g.addColorStop(0.7, "rgba(60,50,140,0.14)");
    g.addColorStop(1, "rgba(20,20,60,0.25)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(200,210,255,0.35)"; ctx.lineWidth = 1.2; ctx.stroke();

    const ring = (fn, alpha) => {
      let prev = null;
      for (let i = 0; i <= 72; i++) {
        const t = (i / 72) * Math.PI * 2;
        const p = this.proj(...fn(t));
        if (prev) {
          ctx.beginPath();
          ctx.setLineDash(p.front ? [] : [3, 4]);
          ctx.strokeStyle = `rgba(200,210,255,${p.front ? alpha : alpha * 0.5})`;
          ctx.moveTo(prev.sx, prev.sy); ctx.lineTo(p.sx, p.sy); ctx.stroke();
        }
        prev = p;
      }
      ctx.setLineDash([]);
    };
    ctx.lineWidth = 1;
    ring((t) => [Math.cos(t), Math.sin(t), 0], 0.4);
    ring((t) => [Math.cos(t), 0, Math.sin(t)], 0.16);
    ring((t) => [0, Math.cos(t), Math.sin(t)], 0.16);

    // axes
    const fs = Math.max(9, Math.min(14, R * 0.16));
    ctx.font = `600 ${fs}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const axes = [
      [[0, 0, 1], "|0⟩", "#e2e8f0"], [[0, 0, -1], "|1⟩", "#e2e8f0"],
      [[1, 0, 0], "|+⟩", "#94a3b8"], [[-1, 0, 0], "|−⟩", "#64748b"],
      [[0, 1, 0], "|+i⟩", "#94a3b8"], [[0, -1, 0], "|−i⟩", "#64748b"],
    ];
    const o = this.proj(0, 0, 0);
    for (const [v, lbl, col] of axes) {
      const p = this.proj(v[0] * 1.0, v[1] * 1.0, v[2] * 1.0);
      ctx.strokeStyle = "rgba(200,210,255,0.22)"; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(o.sx, o.sy); ctx.lineTo(p.sx, p.sy); ctx.stroke(); ctx.setLineDash([]);
      if (this.labels && (v[2] !== 0 || p.front || true)) {
        const lp = this.proj(v[0] * 1.24, v[1] * 1.24, v[2] * 1.2);
        ctx.fillStyle = col; ctx.globalAlpha = lp.front ? 1 : 0.55;
        if (!(v[2] === 0 && this.R < 45)) ctx.fillText(lbl, lp.sx, lp.sy);
        ctx.globalAlpha = 1;
      }
    }

    // trail
    if (this.showTrail && this.trail.length > 1) {
      ctx.lineWidth = 2;
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.proj(this.trail[i - 1].x, this.trail[i - 1].y, this.trail[i - 1].z);
        const b = this.proj(this.trail[i].x, this.trail[i].y, this.trail[i].z);
        ctx.strokeStyle = this.color; ctx.globalAlpha = (i / this.trail.length) * 0.6;
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // state vector
    const { x, y, z } = this.cur;
    const len = Math.hypot(x, y, z);
    const tip = this.proj(x, y, z);
    const foot = this.proj(x, y, 0);
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(o.sx, o.sy); ctx.lineTo(foot.sx, foot.sy); ctx.lineTo(tip.sx, tip.sy); ctx.stroke();
    ctx.setLineDash([]);
    if (len > 0.02) {
      ctx.shadowColor = this.color; ctx.shadowBlur = 14;
      ctx.strokeStyle = this.color; ctx.lineWidth = Math.max(2, R * 0.04); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(o.sx, o.sy); ctx.lineTo(tip.sx, tip.sy); ctx.stroke();
      ctx.fillStyle = this.color;
      ctx.beginPath(); ctx.arc(tip.sx, tip.sy, Math.max(3.5, R * 0.07), 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // fully mixed (maximally entangled): show a pulsing center dot
      ctx.fillStyle = "#f472b6";
      ctx.beginPath(); ctx.arc(o.sx, o.sy, Math.max(3, R * 0.06), 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.beginPath(); ctx.arc(o.sx, o.sy, 2, 0, Math.PI * 2); ctx.fill();
  }
}
window.BlochSphere = BlochSphere;
