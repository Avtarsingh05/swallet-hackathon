'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * DynamicBackground - Subtle esports navy canvas with gentle grid and brand-green particles.
 * Sized ONCE on mount (no resize listener) to prevent Android keyboard jitter.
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

    // Size once — avoids mobile keyboard layout jitter
    const W = window.screen.width;
    const H = window.screen.height;
    canvas.width = W;
    canvas.height = H;

    const BG = '#050914';
    const gridSize = 120;

    const drawGrid = () => {
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);

      // Subtle ambient radial glow at top center
      const glow = ctx.createRadialGradient(W * 0.5, 0, 0, W * 0.5, 0, Math.max(W, H) * 0.65);
      glow.addColorStop(0, 'rgba(34, 197, 94, 0.055)');
      glow.addColorStop(0.5, 'rgba(10, 18, 32, 0.02)');
      glow.addColorStop(1, 'rgba(5, 9, 20, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(248, 250, 252, 0.018)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let x = 0; x < W; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
      }
      for (let y = 0; y < H; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      drawGrid();
      return;
    }

    let animationFrameId: number;

    interface ParticleData {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
    }

    const count = Math.min(Math.floor((W * H) / 90000), 14);
    const particles: ParticleData[] = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      size: Math.random() * 1.1 + 0.4,
      speedX: (Math.random() - 0.5) * 0.08,
      speedY: (Math.random() - 0.5) * 0.08,
      opacity: Math.random() * 0.06 + 0.02,
    }));

    const animate = () => {
      drawGrid();

      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x > W) p.x = 0;
        else if (p.x < 0) p.x = W;
        if (p.y > H) p.y = 0;
        else if (p.y < 0) p.y = H;
        ctx.fillStyle = `rgba(34, 197, 94, ${p.opacity})`;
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
      style={{ background: '#050914', width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
}
