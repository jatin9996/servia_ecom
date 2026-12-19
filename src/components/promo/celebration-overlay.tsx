"use client";

import { useEffect, useRef } from "react";
import type { CelebrationType } from "@/lib/types";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  life: number;
};

const COLORS = ["#D4AF37", "#E07A2F", "#F3E6C8", "#C4B8A8", "#F7F1E6"];

export function CelebrationOverlay({
  type,
  active,
  onDone,
}: {
  type: CelebrationType | string;
  active: boolean;
  onDone: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || type === "GLOW") {
      const timeout = window.setTimeout(onDone, reduced ? 400 : 2400);
      return () => window.clearTimeout(timeout);
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      onDone();
      return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
      onDone();
      return;
    }

    const parent = canvas.parentElement;
    const resize = () => {
      const width = parent?.clientWidth ?? window.innerWidth;
      const height = parent?.clientHeight ?? 480;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const count = type === "SPARKLE" ? 28 : 42;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: canvas.width * (0.18 + Math.random() * 0.64),
      y: canvas.height * 0.18,
      vx: (Math.random() - 0.5) * (type === "SPARKLE" ? 1.4 : 2.4),
      vy: type === "SPARKLE" ? Math.random() * 0.8 : 0.6 + Math.random() * 1.8,
      size: type === "SPARKLE" ? 2 + Math.random() * 2.4 : 3 + Math.random() * 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.12,
      life: 1,
    }));

    const started = performance.now();
    const duration = 2500;
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - started;
      const fade = Math.max(0, 1 - elapsed / duration);
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += type === "SPARKLE" ? 0.01 : 0.018;
        particle.rotation += particle.vr;
        particle.life = fade;
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.globalAlpha = 0.18 + particle.life * 0.72;
        context.fillStyle = particle.color;
        if (type === "SPARKLE") {
          context.beginPath();
          context.arc(0, 0, particle.size, 0, Math.PI * 2);
          context.fill();
        } else {
          context.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size * 0.55);
        }
        context.restore();
      }
      if (elapsed < duration) {
        frame = window.requestAnimationFrame(tick);
      } else {
        context.clearRect(0, 0, canvas.width, canvas.height);
        onDone();
      }
    };

    frame = window.requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [active, onDone, type]);

  if (!active) return null;

  return (
    <div className="hero-celebration" aria-hidden="true">
      {type === "GLOW" ? <div className="hero-celebration-glow" /> : null}
      <canvas ref={canvasRef} className="hero-celebration-canvas" />
    </div>
  );
}
