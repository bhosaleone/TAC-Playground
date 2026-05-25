class HeroVisual {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.W = 0; this.H = 0;
    this.rotX = 0.6; this.rotY = 0.3;
    this.targetRotX = 0.6; this.targetRotY = 0.3;
    this.mouseX = 0; this.mouseY = 0;
    this.time = 0;
    this.steps = 0;
    this.particles = [];
    this.trails = [];
    this.gridSize = 28;
    this.grid = [];

    this.boundMouse = (e) => this.onMouse(e);
    this.boundResize = () => this.resize();

    this.initGrid();
    this.resize();
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('mousemove', this.boundMouse);
    window.addEventListener('touchmove', (e) => {
      if (e.touches[0]) {
        this.mouseX = (e.touches[0].clientX / this.W) * 2 - 1;
        this.mouseY = (e.touches[0].clientY / this.H) * 2 - 1;
      }
    }, { passive: true });
  }

  initGrid() {
    this.grid = [];
    for (let i = 0; i <= this.gridSize; i++) {
      this.grid[i] = [];
      for (let j = 0; j <= this.gridSize; j++) {
        const x = (i / this.gridSize) * 6 - 3;
        const y = (j / this.gridSize) * 6 - 3;
        const z = this.cost(x, y);
        this.grid[i][j] = { x, y, z };
      }
    }
  }

  cost(x, y) {
    return (x - 0.5) ** 2 + (y + 0.3) ** 2 + 0.5 * Math.sin(x * 1.8) * Math.cos(y * 1.8) + 0.15 * x * y;
  }

  gradient(x, y) {
    const eps = 0.05;
    const base = this.cost(x, y);
    const gx = (this.cost(x + eps, y) - base) / eps;
    const gy = (this.cost(x, y + eps) - base) / eps;
    return { x: -gx * 0.03, y: -gy * 0.03 };
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.W = rect.width;
    this.H = rect.height;
    this.canvas.width = this.W * 2;
    this.canvas.height = this.H * 2;
    this.canvas.style.width = this.W + 'px';
    this.canvas.style.height = this.H + 'px';
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(2, 2);
  }

  onMouse(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  }

  project(x, y, z) {
    const scale = 80;
    const cx = this.W / 2;
    const cy = this.H / 2 - 20;

    const rx = this.rotX;
    const ry = this.rotY;

    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const cosY = Math.cos(ry), sinY = Math.sin(ry);

    let x1 = x * cosY + z * sinY;
    let y1 = y;
    let z1 = -x * sinY + z * cosY;

    let x2 = x1;
    let y2 = y1 * cosX - z1 * sinX;
    let z2 = y1 * sinX + z1 * cosX;

    const perspective = 4 / (4 + z2 * 0.5);
    return {
      sx: cx + x2 * scale * perspective,
      sy: cy - y2 * scale * perspective,
      z: z2,
      p: perspective
    };
  }

  spawnParticle() {
    const x = (Math.random() * 5 - 2.5);
    const y = (Math.random() * 5 - 2.5);
    const z = this.cost(x, y);
    this.particles.push({
      x, y, z,
      trail: [],
      life: 0,
      maxLife: 200 + Math.random() * 300,
      speed: 0.3 + Math.random() * 0.4,
      hue: 180 + Math.random() * 60
    });
  }

  updateParticles() {
    while (this.particles.length < 80) {
      this.spawnParticle();
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      const g = this.gradient(p.x, p.y);
      const noise = 0.02 * (Math.random() - 0.5);

      p.x += g.x * p.speed + noise;
      p.y += g.y * p.speed + noise;
      p.z = this.cost(p.x, p.y) + 0.15;

      p.trail.push({ x: p.x, y: p.y, z: p.z });
      if (p.trail.length > 25) p.trail.shift();
      p.life++;

      if (p.life > p.maxLife || (Math.abs(g.x) < 0.0005 && Math.abs(g.y) < 0.0005 && p.life > 50)) {
        this.particles.splice(i, 1);
      }
    }
    this.steps += this.particles.length;
  }

  drawGrid() {
    const ctx = this.ctx;
    const gs = this.gridSize;

    // Draw surface quads (two triangles each)
    for (let i = 0; i < gs; i++) {
      for (let j = 0; j < gs; j++) {
        const p00 = this.project(this.grid[i][j].x, this.grid[i][j].y, this.grid[i][j].z);
        const p10 = this.project(this.grid[i + 1][j].x, this.grid[i + 1][j].y, this.grid[i + 1][j].z);
        const p01 = this.project(this.grid[i][j + 1].x, this.grid[i][j + 1].y, this.grid[i][j + 1].z);
        const p11 = this.project(this.grid[i + 1][j + 1].x, this.grid[i + 1][j + 1].y, this.grid[i + 1][j + 1].z);

        const avgZ1 = (p00.z + p10.z + p01.z) / 3;
        const avgZ2 = (p10.z + p01.z + p11.z) / 3;

        const brightness1 = Math.max(0.1, Math.min(1, 1 - (avgZ1 + 1) / 6));
        const brightness2 = Math.max(0.1, Math.min(1, 1 - (avgZ2 + 1) / 6));

        const r1 = Math.round(6 + brightness1 * 20);
        const g1 = Math.round(20 + brightness1 * 160);
        const b1 = Math.round(180 + brightness1 * 75);
        const r2 = Math.round(6 + brightness2 * 20);
        const g2 = Math.round(20 + brightness2 * 160);
        const b2 = Math.round(180 + brightness2 * 75);

        ctx.beginPath();
        ctx.moveTo(p00.sx, p00.sy);
        ctx.lineTo(p10.sx, p10.sy);
        ctx.lineTo(p01.sx, p01.sy);
        ctx.closePath();
        ctx.fillStyle = `rgba(${r1},${g1},${b1},0.45)`;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(p10.sx, p10.sy);
        ctx.lineTo(p11.sx, p11.sy);
        ctx.lineTo(p01.sx, p01.sy);
        ctx.closePath();
        ctx.fillStyle = `rgba(${r2},${g2},${b2},0.45)`;
        ctx.fill();
      }
    }

    // Wireframe overlay
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.12)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gs; i++) {
      ctx.beginPath();
      for (let j = 0; j <= gs; j++) {
        const p = this.project(this.grid[i][j].x, this.grid[i][j].y, this.grid[i][j].z);
        j === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }
    for (let j = 0; j <= gs; j++) {
      ctx.beginPath();
      for (let i = 0; i <= gs; i++) {
        const p = this.project(this.grid[i][j].x, this.grid[i][j].y, this.grid[i][j].z);
        i === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }
  }

  drawParticles() {
    const ctx = this.ctx;

    // Trails
    for (const p of this.particles) {
      if (p.trail.length < 2) continue;
      for (let t = 1; t < p.trail.length; t++) {
        const pt0 = this.project(p.trail[t - 1].x, p.trail[t - 1].y, p.trail[t - 1].z);
        const pt1 = this.project(p.trail[t].x, p.trail[t].y, p.trail[t].z);
        const alpha = (t / p.trail.length) * 0.5;
        ctx.beginPath();
        ctx.moveTo(pt0.sx, pt0.sy);
        ctx.lineTo(pt1.sx, pt1.sy);
        ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Particles
    for (const p of this.particles) {
      const pt = this.project(p.x, p.y, p.z);
      const size = 2 + (p.life / p.maxLife) * 3;
      const alpha = 0.4 + (p.life / p.maxLife) * 0.6;

      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(168, 85, 247, ${alpha})`;
      ctx.fill();
    }
  }

  drawMainMarble() {
    const ctx = this.ctx;
    // Find the global minimum roughly
    const minX = 0.5, minY = -0.3;
    const minZ = this.cost(minX, minY) + 0.1;

    // Oscillate slightly around minimum
    const oscAmp = 0.08;
    const oscFreq = 0.5;
    const px = minX + Math.sin(this.time * oscFreq) * oscAmp;
    const py = minY + Math.cos(this.time * oscFreq * 0.7) * oscAmp;
    const pz = this.cost(px, py) + 0.1;

    const pt = this.project(px, py, pz);
    const size = 8 + Math.sin(this.time * 2) * 1.5;

    // Glow
    const grad = ctx.createRadialGradient(pt.sx, pt.sy, 0, pt.sx, pt.sy, size * 6);
    grad.addColorStop(0, 'rgba(6, 182, 212, 0.3)');
    grad.addColorStop(0.3, 'rgba(6, 182, 212, 0.1)');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.beginPath();
    ctx.arc(pt.sx, pt.sy, size * 6, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Marble body
    const mgrad = ctx.createRadialGradient(pt.sx - size * 0.3, pt.sy - size * 0.3, 0, pt.sx, pt.sy, size);
    mgrad.addColorStop(0, '#67e8f9');
    mgrad.addColorStop(0.5, '#06b6d4');
    mgrad.addColorStop(1, '#0891b2');
    ctx.beginPath();
    ctx.arc(pt.sx, pt.sy, size, 0, Math.PI * 2);
    ctx.fillStyle = mgrad;
    ctx.fill();

    // Outer ring
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pt.sx, pt.sy, size + 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawStats() {
    const ctx = this.ctx;
    const pad = 20;

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.roundRect(pad, pad, 220, 82, 8);
    ctx.fill();

    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('THERMODYNAMIC RELAXATION', pad + 12, pad + 20);

    ctx.font = '400 11px Inter, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText(`Particles relaxing: ${this.particles.length}`, pad + 12, pad + 42);
    ctx.fillText(`Total steps: ${this.steps.toLocaleString()}`, pad + 12, pad + 60);
    ctx.fillText(`Temperature: ${(0.5 + Math.sin(this.time * 0.1) * 0.2).toFixed(2)}`, pad + 12, pad + 77);
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    // Subtle background gradient
    const bgGrad = ctx.createRadialGradient(this.W / 2, this.H / 2, 0, this.W / 2, this.H / 2, this.W * 0.7);
    bgGrad.addColorStop(0, 'rgba(6, 182, 212, 0.03)');
    bgGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.02)');
    bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.W, this.H);

    this.drawGrid();
    this.drawParticles();
    this.drawMainMarble();
    this.drawStats();
  }

  animate() {
    this.time += 0.016;
    this.updateParticles();

    // Smooth rotation following mouse
    this.targetRotY = 0.3 + this.mouseX * 0.4;
    this.targetRotX = 0.6 + this.mouseY * 0.25;
    this.rotY += (this.targetRotY - this.rotY) * 0.02;
    this.rotX += (this.targetRotX - this.rotX) * 0.02;

    this.draw();
    this.raf = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('mousemove', this.boundMouse);
  }
}
