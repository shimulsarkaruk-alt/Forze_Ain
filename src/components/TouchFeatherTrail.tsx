import { useEffect, useRef } from 'react';

interface PlumeCluster {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRotation: number;
  scale: number;
  age: number;
  life: number;
  spreadFactor: number;
  driftDir: number;
  curveBias: number;
}

interface FeatherSpec {
  offsetX: number;
  offsetY: number;
  angle: number;
  width: number;
  height: number;
  curve: number;
  rgbTop: string;
  rgbMid: string;
  rgbTail: string;
  baseAlpha: number;
}

// Soft sky-blue, lavender-violet, and warm peach palette matching the layered translucent plume effect
const FEATHER_SPECS: FeatherSpec[] = [
  {
    offsetX: -12,
    offsetY: 3,
    angle: -0.11,
    width: 17,
    height: 76,
    curve: 12,
    rgbTop: '112, 160, 240',
    rgbMid: '84, 134, 224',
    rgbTail: '140, 178, 244',
    baseAlpha: 0.62,
  },
  {
    offsetX: 0,
    offsetY: -5,
    angle: 0.05,
    width: 18,
    height: 86,
    curve: 14,
    rgbTop: '176, 150, 242',
    rgbMid: '148, 118, 228',
    rgbTail: '196, 178, 246',
    baseAlpha: 0.58,
  },
  {
    offsetX: 11,
    offsetY: 4,
    angle: 0.21,
    width: 16,
    height: 72,
    curve: 13,
    rgbTop: '246, 184, 140',
    rgbMid: '234, 154, 108',
    rgbTail: '248, 200, 166',
    baseAlpha: 0.6,
  },
];

const MAX_CLUSTERS = 6;

function drawFeatherShape(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  curve: number,
  widen: number
) {
  const hw = width * 0.5 + widen;
  const tipX = curve * 0.95;
  const tipY = -height;
  const baseY = 0;

  ctx.beginPath();
  // Soft rounded tail bottom
  ctx.moveTo(0, baseY);
  // Left curved edge rising to the tip
  ctx.bezierCurveTo(
    -hw * 1.12,
    -height * 0.34,
    -hw * 0.72 + curve * 0.32,
    -height * 0.76,
    tipX,
    tipY
  );
  // Right curved edge sweeping gently down back to base
  ctx.bezierCurveTo(
    hw * 0.98 + curve * 0.52,
    -height * 0.68,
    hw * 0.86,
    -height * 0.28,
    0,
    baseY
  );
  ctx.closePath();
}

export function TouchFeatherTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId: number | null = null;
    let lastTime = 0;

    const clusters: PlumeCluster[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const startLoop = () => {
      if (rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const spawnCluster = (
      x: number,
      y: number,
      dx = 0,
      dy = 0,
      intensity = 1
    ) => {
      // Gently offset slightly upward so it peeks gracefully beside the fingertip
      const offsetX = dx !== 0 ? Math.max(-14, Math.min(14, dx * 0.28)) : 10;
      const offsetY = dy > 2 ? 12 : -18;

      const speed = Math.hypot(dx, dy);
      const tiltFromMove = Math.max(-0.38, Math.min(0.38, dx * 0.012));
      const verticalLift = dy < 0 ? Math.max(-90, dy * 1.4 - 44) : Math.max(-52, dy * 0.35 - 32);

      // Keep canvas clean and airy
      if (clusters.length >= MAX_CLUSTERS) {
        clusters.shift();
      }

      clusters.push({
        x: x + offsetX,
        y: y + offsetY,
        vx: Math.max(-65, Math.min(65, dx * 0.85 + 8)),
        vy: verticalLift,
        baseRotation: tiltFromMove + (Math.random() - 0.5) * 0.14,
        scale: Math.max(0.76, Math.min(1.14, (0.86 + Math.min(speed, 45) * 0.005) * intensity)),
        age: 0,
        life: 0.68 + Math.random() * 0.18,
        spreadFactor: 0.92 + Math.random() * 0.22,
        driftDir: Math.random() > 0.5 ? 1 : -1,
        curveBias: (Math.random() - 0.5) * 0.25,
      });

      startLoop();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = clusters.length - 1; i >= 0; i--) {
        const c = clusters[i];
        c.age += dt;

        if (c.age >= c.life) {
          clusters.splice(i, 1);
          continue;
        }

        const p = c.age / c.life; // 0 -> 1

        // Smooth airy bloom-in and silky dissolve-out
        const fadeIn = Math.min(1, p / 0.16);
        const fadeOut = 1 - Math.pow(Math.max(0, (p - 0.16) / 0.84), 1.65);
        const clusterAlpha = fadeIn * fadeOut;

        // Gentle upward deceleration & subtle horizontal breeze
        const drag = Math.pow(0.28, dt);
        c.vx *= drag;
        c.vy = c.vy * drag - 18 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;

        const bloomScale = c.scale * (0.76 + 0.34 * Math.sin(Math.min(1, p * 1.1) * Math.PI * 0.5));
        const spread = (1 + p * 0.55) * c.spreadFactor;
        const rot = c.baseRotation + p * 0.12 * c.driftDir;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(rot);
        ctx.scale(bloomScale, bloomScale * (0.94 + p * 0.12));

        // Draw each of the three colored plumes in a gentle overlapping fan
        for (let j = 0; j < FEATHER_SPECS.length; j++) {
          const f = FEATHER_SPECS[j];
          const fanIndex = j - 1; // -1, 0, +1
          const fx = f.offsetX * spread + fanIndex * p * 7;
          const fy = f.offsetY - p * (6 + j * 1.5);
          const fAngle = f.angle + fanIndex * p * 0.12;
          const fHeight = f.height * (0.92 + p * 0.14);
          const fCurve = f.curve * (1 + c.curveBias);

          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(fAngle);

          // Pass 1: Soft outer feathered halo (zero ctx.filter for silky mobile Safari FPS)
          const haloAlpha = clusterAlpha * f.baseAlpha * 0.24;
          const haloGrad = ctx.createLinearGradient(0, 2, fCurve * 0.8, -fHeight - 4);
          haloGrad.addColorStop(0, `rgba(${f.rgbTail}, 0)`);
          haloGrad.addColorStop(0.26, `rgba(${f.rgbTail}, ${haloAlpha * 0.65})`);
          haloGrad.addColorStop(0.68, `rgba(${f.rgbMid}, ${haloAlpha})`);
          haloGrad.addColorStop(0.92, `rgba(${f.rgbTop}, ${haloAlpha * 0.55})`);
          haloGrad.addColorStop(1, `rgba(${f.rgbTop}, 0)`);

          ctx.fillStyle = haloGrad;
          drawFeatherShape(ctx, f.width, fHeight + 4, fCurve, 5.5);
          ctx.fill();

          // Pass 2: Luminous silky feather body
          const bodyAlpha = clusterAlpha * f.baseAlpha;
          const bodyGrad = ctx.createLinearGradient(0, 0, fCurve * 0.9, -fHeight);
          bodyGrad.addColorStop(0, `rgba(${f.rgbTail}, 0)`);
          bodyGrad.addColorStop(0.2, `rgba(${f.rgbTail}, ${bodyAlpha * 0.42})`);
          bodyGrad.addColorStop(0.56, `rgba(${f.rgbMid}, ${bodyAlpha * 0.92})`);
          bodyGrad.addColorStop(0.84, `rgba(${f.rgbTop}, ${bodyAlpha * 0.72})`);
          bodyGrad.addColorStop(1, `rgba(${f.rgbTop}, 0)`);

          ctx.fillStyle = bodyGrad;
          drawFeatherShape(ctx, f.width, fHeight, fCurve, 1);
          ctx.fill();

          ctx.restore();
        }

        ctx.restore();
      }

      if (clusters.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    };

    // Touch tracking (primary mobile experience)
    let lastTouchX = 0;
    let lastTouchY = 0;
    let lastSpawnAt = 0;
    let lastPointerX = width * 0.5;
    let lastPointerY = height * 0.5;
    let hasPointerPos = false;
    let isMouseDown = false;
    let lastMouseX = 0;
    let lastMouseY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
      lastSpawnAt = performance.now();
      spawnCluster(t.clientX, t.clientY, 0, -14, 1);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const now = performance.now();
      const dx = t.clientX - lastTouchX;
      const dy = t.clientY - lastTouchY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 28 && now - lastSpawnAt >= 85) {
        spawnCluster(t.clientX, t.clientY, dx, dy, 0.96);
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
        lastSpawnAt = now;
      }
    };

    // Mouse / stylus support (skips touch to avoid double-spawning on mobile)
    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isMouseDown = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      hasPointerPos = true;
      lastSpawnAt = performance.now();
      spawnCluster(e.clientX, e.clientY, 0, -14, 1);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      hasPointerPos = true;

      if (!isMouseDown) return;
      const now = performance.now();
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 30 && now - lastSpawnAt >= 85) {
        spawnCluster(e.clientX, e.clientY, dx, dy, 0.94);
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        lastSpawnAt = now;
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isMouseDown = false;
    };

    // Subtle wheel scroll feedback on desktop
    const handleWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastSpawnAt < 110 || Math.abs(e.deltaY) < 12) return;
      const sx = hasPointerPos ? lastPointerX : width * 0.72;
      const sy = hasPointerPos ? lastPointerY : height * 0.52;
      spawnCluster(sx, sy, 0, e.deltaY * -0.25, 0.88);
      lastSpawnAt = now;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 w-full h-full pointer-events-none"
    />
  );
}
