"use client";

import { useEffect, useRef } from "react";
import { celebrationMouth } from "@/lib/offer-popup";

type Kind = "rect" | "ribbon" | "streamer" | "star" | "paper" | "sparkle";

type Particle = {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  color: string;
  shine: string;
  gravity: number;
  drag: number;
  life: number;
  curl: number;
  spin: number;
};

const COLORS = [
  { fill: "#1D6BFF", shine: "#9BC4FF" },
  { fill: "#F02D3A", shine: "#FF9AA3" },
  { fill: "#FFD400", shine: "#FFF3A1" },
  { fill: "#12B76A", shine: "#8BE7B8" },
  { fill: "#FF7A18", shine: "#FFC48A" },
  { fill: "#E0B33A", shine: "#FFF1B0" },
];

const KINDS: Kind[] = ["rect", "ribbon", "streamer", "star", "paper", "sparkle"];

function starPath(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const inner = angle + Math.PI / 5;
    ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
    ctx.lineTo(Math.cos(inner) * size * 0.42, Math.sin(inner) * size * 0.42);
  }
  ctx.closePath();
}

function spawnParticles(
  count: number,
  originX: number,
  originY: number,
  speedBoost: number,
): Particle[] {
  return Array.from({ length: count }, (_, index) => {
    const palette = COLORS[index % COLORS.length];
    const kind = KINDS[index % KINDS.length];
    const angle = -Math.PI * 0.98 + Math.random() * Math.PI * 0.92;
    const speed = speedBoost + Math.random() * 14.8;
    return {
      kind,
      x: originX + (Math.random() - 0.5) * 16,
      y: originY + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.2,
      w: kind === "ribbon" || kind === "streamer" ? 5 + Math.random() * 4 : 8 + Math.random() * 11,
      h:
        kind === "ribbon"
          ? 24 + Math.random() * 22
          : kind === "streamer"
            ? 30 + Math.random() * 26
            : 6 + Math.random() * 10,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: palette.fill,
      shine: palette.shine,
      gravity: 0.12 + Math.random() * 0.09,
      drag: 0.984 + Math.random() * 0.01,
      life: 1,
      curl: 0.8 + Math.random() * 1.8,
      spin: Math.random() * Math.PI,
    };
  });
}

export function ConfettiCelebration({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouth = celebrationMouth(width, height);
    const primaryCount = width < 640 ? 130 : 210;
    const particles = spawnParticles(primaryCount, mouth.x, mouth.y, 8.4);
    let secondary = false;

    const started = performance.now();
    const burstAt = 400;
    const duration = 3450;
    let frame = 0;

    const drawParticle = (particle: Particle) => {
      const flip = Math.abs(Math.cos(particle.spin));
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rot);
      context.scale(Math.max(0.18, flip), 1);
      context.globalAlpha = Math.max(0, particle.life);

      if (particle.kind === "sparkle") {
        context.beginPath();
        context.arc(0, 0, particle.w * 0.28, 0, Math.PI * 2);
        context.fillStyle = particle.shine;
        context.fill();
        context.globalAlpha *= 0.75;
        context.fillStyle = particle.color;
        context.fillRect(-0.7, -particle.w * 0.7, 1.4, particle.w * 1.4);
        context.fillRect(-particle.w * 0.7, -0.7, particle.w * 1.4, 1.4);
      } else if (particle.kind === "star") {
        starPath(context, particle.w * 0.72);
        context.fillStyle = particle.color;
        context.fill();
        context.strokeStyle = particle.shine;
        context.lineWidth = 0.8;
        context.stroke();
      } else if (particle.kind === "streamer") {
        context.beginPath();
        context.moveTo(0, -particle.h / 2);
        context.quadraticCurveTo(particle.curl * 9, 0, 0, particle.h / 2);
        context.strokeStyle = particle.color;
        context.lineWidth = 2.4;
        context.stroke();
        context.strokeStyle = particle.shine;
        context.lineWidth = 0.9;
        context.stroke();
      } else if (particle.kind === "ribbon") {
        const gradient = context.createLinearGradient(-particle.w, 0, particle.w, 0);
        gradient.addColorStop(0, particle.color);
        gradient.addColorStop(0.5, particle.shine);
        gradient.addColorStop(1, particle.color);
        context.fillStyle = gradient;
        context.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h);
      } else {
        context.fillStyle = particle.color;
        context.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h);
        context.globalAlpha *= 0.5;
        context.fillStyle = particle.shine;
        context.fillRect(-particle.w / 2, -particle.h / 2, particle.w * 0.35, particle.h);
      }
      context.restore();
    };

    const tick = (now: number) => {
      const elapsed = now - started;
      context.clearRect(0, 0, width, height);

      if (elapsed >= burstAt) {
        if (!secondary && elapsed >= 560) {
          const nextMouth = celebrationMouth(width, height);
          particles.push(...spawnParticles(width < 640 ? 48 : 72, nextMouth.x, nextMouth.y, 6.2));
          secondary = true;
        }
        const fadeStart = duration - 900;
        for (const particle of particles) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          particle.vx *= particle.drag;
          particle.vy = particle.vy * particle.drag + particle.gravity;
          particle.rot += particle.vr;
          particle.spin += particle.vr * 1.4;
          particle.life = elapsed > fadeStart ? Math.max(0, 1 - (elapsed - fadeStart) / 900) : 1;
          drawParticle(particle);
        }
      }

      if (elapsed < duration) {
        frame = window.requestAnimationFrame(tick);
      } else {
        context.clearRect(0, 0, width, height);
      }
    };

    frame = window.requestAnimationFrame(tick);
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      context.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="offer-celebration-canvas" />;
}
