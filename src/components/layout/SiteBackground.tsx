import { useEffect, useRef } from 'react';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
};

type ThemeName = 'light' | 'dark';

const CONFIG = {
  areaPerParticle: 13000,
  minCount: 45,
  maxCount: 70,
  defaultSpeed: 0.6,
  variantSpeed: 0.8,
  defaultRadius: 1.5,
  variantRadius: 1.5,
  linkRadius: 180,
  lineWidth: 0.5,
} as const;

const PALETTE: Record<ThemeName, { particle: string; lineRGB: string }> = {
  light: { particle: 'rgba(0, 0, 0, 0.2)', lineRGB: '0, 0, 0' },
  dark: { particle: 'rgba(255, 255, 255, 0.2)', lineRGB: '255, 255, 255' },
};

export function SiteBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeName>('light');

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const isDark = root.getAttribute('data-theme') === 'dark' || root.classList.contains('dark');
      themeRef.current = isDark ? 'dark' : 'light';
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let rafId = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createParticle = (): Particle => {
      const angle = Math.random() * Math.PI * 2;
      const speed = CONFIG.defaultSpeed + Math.random() * CONFIG.variantSpeed;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: CONFIG.defaultRadius + Math.random() * CONFIG.variantRadius,
      };
    };

    const seed = () => {
      const target = Math.round((width * height) / CONFIG.areaPerParticle);
      const count = Math.min(CONFIG.maxCount, Math.max(CONFIG.minCount, target));
      particles = Array.from({ length: count }, createParticle);
    };

    const updateParticle = (p: Particle) => {
      if (p.x <= 0 || p.x >= width) p.vx *= -1;
      if (p.y <= 0 || p.y >= height) p.vy *= -1;
      p.x = Math.min(width, Math.max(0, p.x + p.vx));
      p.y = Math.min(height, Math.max(0, p.y + p.vy));
    };

    const drawParticle = (p: Particle) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE[themeRef.current].particle;
      ctx.fill();
    };

    const drawLinks = (a: Particle) => {
      const { lineRGB } = PALETTE[themeRef.current];
      for (let i = 0; i < particles.length; i++) {
        const b = particles[i];
        if (b === a) continue;
        const distance = Math.hypot(b.x - a.x, b.y - a.y);
        if (distance >= CONFIG.linkRadius) continue;
        const opacity = 1 - distance / CONFIG.linkRadius;
        ctx.lineWidth = CONFIG.lineWidth;
        ctx.strokeStyle = `rgba(${lineRGB}, ${opacity})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    };

    const frame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        updateParticle(particles[i]);
        drawParticle(particles[i]);
      }
      for (let i = 0; i < particles.length; i++) {
        drawLinks(particles[i]);
      }
      rafId = requestAnimationFrame(frame);
    };

    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); seed(); }, 200);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!rafId) {
        rafId = requestAnimationFrame(frame);
      }
    };

    resize();
    seed();
    rafId = requestAnimationFrame(frame);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 block h-full w-full"
    />
  );
}
