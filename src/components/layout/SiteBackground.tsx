import { useEffect, useRef } from 'react';

export function SiteBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = 0;
    let resizeTimer: number | undefined;

    const opts = {
      particleAmount: 72,
      defaultSpeed: 0.4,
      variantSpeed: 0.5,
      defaultRadius: 1.8,
      variantRadius: 1.2,
      linkRadius: 175,
    };

    interface NodePoint { x: number; y: number; vx: number; vy: number; radius: number; }
    let particles: NodePoint[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      particles = Array.from({ length: opts.particleAmount }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = opts.defaultSpeed + Math.random() * opts.variantSpeed;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: opts.defaultRadius + Math.random() * opts.variantRadius,
        };
      });
    };

    const frame = () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const dotColor = isDark ? 'rgba(248, 250, 252, 0.55)' : 'rgba(10, 10, 14, 0.55)';
      const lineRgb = isDark ? '248, 250, 252' : '10, 10, 14';
      const maxAlpha = isDark ? 0.30 : 0.28;

      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        if (p.x <= 0 || p.x >= w) p.vx *= -1;
        if (p.y <= 0 || p.y >= h) p.vy *= -1;
        p.x = Math.max(0, Math.min(w, p.x + p.vx));
        p.y = Math.max(0, Math.min(h, p.y + p.vy));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i];
          const b = particles[j];
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          if (d < opts.linkRadius) {
            const alpha = (1 - d / opts.linkRadius) * maxAlpha;
            ctx.lineWidth = 1.0;
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { resize(); seed(); }, 200);
    };

    resize();
    seed();
    rafId = requestAnimationFrame(frame);
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div
        className="pointer-events-none fixed -top-24 -left-24 h-[28rem] w-[28rem] rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.35), transparent 70%)', transform: 'translateZ(0)' }}
      />
      <div
        className="pointer-events-none fixed top-1/3 -right-24 h-[30rem] w-[30rem] rounded-full opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.30), transparent 70%)', transform: 'translateZ(0)' }}
      />
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full pointer-events-none" />
    </div>
  );
}
