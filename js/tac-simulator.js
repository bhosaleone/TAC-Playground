class TACSimulator {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;

    this.state = { x: 4, y: 3 };
    this.target = { x: 2.5, y: -1.5 };
    this.velocity = { x: 0, y: 0 };
    this.relaxationRate = 0.08;
    this.temperature = 0.5;
    this.trail = [];
    this.running = false;
    this.animId = null;
    this.time = 0;
    this.steps = 0;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 8 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 8 + 4;
      this.state = { x, y };
      this.velocity = { x: 0, y: 0 };
      this.trail = [];
      this.steps = 0;
    });
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    this.width = rect.width;
    this.height = rect.height;
    if (!this.running) this.draw();
  }

  cost(s) {
    const dx = s.x - this.target.x;
    const dy = s.y - this.target.y;
    return dx * dx + dy * dy + 0.5 * s.x * s.y;
  }

  gradient(s) {
    const eps = 0.001;
    const base = this.cost(s);
    const gx = (this.cost({ x: s.x + eps, y: s.y }) - base) / eps;
    const gy = (this.cost({ x: s.x, y: s.y + eps }) - base) / eps;
    return { x: gx, y: gy };
  }

  step() {
    const g = this.gradient(this.state);
    const noiseX = this.temperature > 0 ? Math.sqrt(2 * this.relaxationRate * this.temperature) * (Math.random() * 2 - 1) : 0;
    const noiseY = this.temperature > 0 ? Math.sqrt(2 * this.relaxationRate * this.temperature) * (Math.random() * 2 - 1) : 0;
    this.state.x -= this.relaxationRate * g.x + noiseX;
    this.state.y -= this.relaxationRate * g.y + noiseY;
    this.trail.push({ x: this.state.x, y: this.state.y });
    if (this.trail.length > 200) this.trail.shift();
    this.steps++;
  }

  draw() {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    const pad = 40;
    const plotW = W - pad * 2;
    const plotH = H - pad * 2;

    const xMin = -1, xMax = 7, yMin = -4, yMax = 4;

    function toScreen(x, y) {
      return { sx: pad + ((x - xMin) / (xMax - xMin)) * plotW, sy: pad + ((yMax - y) / (yMax - yMin)) * plotH };
    }

    ctx.clearRect(0, 0, W, H);

    // Draw cost heatmap
    for (let px = 0; px < plotW; px += 4) {
      for (let py = 0; py < plotH; py += 4) {
        const x = xMin + (px / plotW) * (xMax - xMin);
        const y = yMax - (py / plotH) * (yMax - yMin);
        const c = this.cost({ x, y });
        const intensity = Math.min(1, Math.max(0, 1 - c / 30));
        ctx.fillStyle = `rgba(6, 182, 212, ${intensity * 0.3})`;
        ctx.fillRect(pad + px, pad + py, 4, 4);
      }
    }

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = -1; x <= 7; x++) {
      const { sx, sy } = toScreen(x, yMax);
      ctx.beginPath(); ctx.moveTo(sx, pad); ctx.lineTo(sx, pad + plotH); ctx.stroke();
    }
    for (let y = -4; y <= 4; y++) {
      const { sx, sy } = toScreen(xMin, y);
      ctx.beginPath(); ctx.moveTo(pad, sy); ctx.lineTo(pad + plotW, sy); ctx.stroke();
    }

    // Trail
    for (let i = 1; i < this.trail.length; i++) {
      const alpha = i / this.trail.length;
      const { sx: sx1, sy: sy1 } = toScreen(this.trail[i - 1].x, this.trail[i - 1].y);
      const { sx: sx2, sy: sy2 } = toScreen(this.trail[i].x, this.trail[i].y);
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.strokeStyle = `rgba(168, 85, 247, ${alpha * 0.8})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // State (marble)
    const { sx, sy } = toScreen(this.state.x, this.state.y);
    const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, 12);
    grad.addColorStop(0, '#67e8f9');
    grad.addColorStop(1, '#06b6d4');
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Target (crosshair)
    const { sx: tx, sy: ty } = toScreen(this.target.x, this.target.y);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(tx - 8, ty); ctx.lineTo(tx + 8, ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx, ty - 8); ctx.lineTo(tx, ty + 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, ty, 5, 0, Math.PI * 2); ctx.stroke();

    // Info overlay
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(pad, pad, 200, 70);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText(`Steps: ${this.steps}`, pad + 10, pad + 20);
    ctx.fillText(`Cost: ${this.cost(this.state).toFixed(4)}`, pad + 10, pad + 38);
    ctx.fillText(`Temp: ${this.temperature.toFixed(2)}`, pad + 10, pad + 56);

    // Axis labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('X', pad + plotW / 2, H - 8);
    ctx.textAlign = 'right';
    ctx.fillText('Y', pad - 8, pad + plotH / 2 + 4);
  }

  toggle() {
    if (this.running) {
      this.running = false;
      if (this.animId) cancelAnimationFrame(this.animId);
    } else {
      this.running = true;
      this.animate();
    }
  }

  animate() {
    if (!this.running) return;
    for (let i = 0; i < 3; i++) this.step();
    this.draw();
    this.animId = requestAnimationFrame(() => this.animate());
  }

  reset() {
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    this.state = { x: 4, y: 3 };
    this.velocity = { x: 0, y: 0 };
    this.trail = [];
    this.steps = 0;
    this.draw();
  }

  setRate(val) { this.relaxationRate = val; }
  setTemp(val) { this.temperature = val; }

  destroy() {
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}
