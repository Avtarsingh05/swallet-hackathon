'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * DynamicBackground - Canvas is sized ONCE on mount and never resizes.
 * No resize listener = zero keyboard jitter on mobile.
 */
export function DynamicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      ctx.fillStyle = '#020817';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return;
    }

    // Size the canvas ONCE — never listen to resize (causes keyboard jitter)
    const W = window.screen.width;
    const H = window.screen.height;
    canvas.width = W;
    canvas.height = H;

    let animationFrameId: number;

    interface ParticleData {
      x: number; y: number; size: number;
      speedX: number; speedY: number; opacity: number;
    }

    const count = Math.min(Math.floor((W * H) / 80000), 15);
    const particles: ParticleData[] = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      size: Math.random() * 0.8 + 0.3,
      speedX: (Math.random() - 0.5) * 0.08,
      speedY: (Math.random() - 0.5) * 0.08,
      opacity: Math.random() * 0.04 + 0.015,
    }));

    const gridSize = 150;

    const animate = () => {
      ctx.fillStyle = '#020817';
      ctx.fillRect(0, 0, W, H);

      // Faint grid
      ctx.strokeStyle = 'hsla(240, 50%, 96%, 0.012)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let x = 0; x < W; x += gridSize) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = 0; y < H; y += gridSize) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();

      // Particles
      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x > W) p.x = 0; else if (p.x < 0) p.x = W;
        if (p.y > H) p.y = 0; else if (p.y < 0) p.y = H;
        ctx.fillStyle = `hsla(142, 71%, 45%, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: '#020817', width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
}