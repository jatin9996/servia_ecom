"use client";

import { useEffect, useRef } from "react";
import { celebrationMouth } from "@/lib/offer-popup";

type Vec = { x: number; y: number; z: number };
type Quad = {
  points: Vec[];
  color: string;
  depth: number;
};

const STRIPES = ["#1D6BFF", "#F02D3A", "#FFD400", "#12B76A", "#FF7A18", "#E0B33A"];
const LIGHT = { x: -0.35, y: -0.55, z: 0.75 };

function rotate(v: Vec, ax: number, ay: number, az: number): Vec {
  let { x, y, z } = v;

  const cx = Math.cos(ax);
  const sx = Math.sin(ax);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  y = y1;
  z = z1;

  const cy = Math.cos(ay);
  const sy = Math.sin(ay);
  const x2 = x * cy + z * sy;
  const z2 = -x * sy + z * cy;
  x = x2;
  z = z2;

  const cz = Math.cos(az);
  const sz = Math.sin(az);
  return {
    x: x * cz - y * sz,
    y: x * sz + y * cz,
    z,
  };
}

function project(v: Vec, originX: number, originY: number, scale: number) {
  const focal = 460;
  const p = focal / (focal - v.z * scale);
  return {
    x: originX + v.x * scale * p,
    y: originY + v.y * scale * p,
  };
}

function hexToRgb(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
}

function shade(hex: string, light: number) {
  const [r, g, b] = hexToRgb(hex);
  const amount = Math.max(0.38, Math.min(1.18, light));
  return `rgb(${Math.round(r * amount)}, ${Math.round(g * amount)}, ${Math.round(b * amount)})`;
}

function normalize(v: Vec): Vec {
  const length = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}

export function PartyPopperAnimation({ active }: { active: boolean }) {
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

    const started = performance.now();
    const duration = 2300;
    let frame = 0;

    const draw = (now: number) => {
      const elapsed = now - started;
      context.clearRect(0, 0, width, height);

      const enter = Math.min(1, elapsed / 420);
      const ease = 1 - Math.pow(1 - enter, 3);
      const burst = Math.max(0, Math.min(1, (elapsed - 380) / 280));
      const fade = elapsed > 1750 ? Math.max(0, 1 - (elapsed - 1750) / 550) : 1;
      const recoil = burst > 0 ? Math.sin(burst * Math.PI) * 0.18 : 0;
      const bob = Math.sin(elapsed / 180) * 0.04;
      const scale = (width < 640 ? 1.05 : 1.28) * (0.72 + ease * 0.28);
      const mouth = celebrationMouth(width, height);
      const originX = mouth.x + (1 - ease) * 36;
      const originY = mouth.y + (1 - ease) * 42 + recoil * 28;

      const ax = 0.08 + bob * 0.4;
      const ay = Math.sin(elapsed / 260) * 0.1;
      const az = -0.16 + (1 - ease) * 0.12 - recoil * 0.6;

      const sides = 28;
      const rings = 16;
      const mouthRadius = 40;
      const tipRadius = 8;
      const length = 124;
      const quads: Quad[] = [];

      for (let ring = 0; ring < rings; ring += 1) {
        const t0 = ring / rings;
        const t1 = (ring + 1) / rings;
        const y0 = length * 0.42 - t0 * length;
        const y1 = length * 0.42 - t1 * length;
        const r0 = tipRadius + (mouthRadius - tipRadius) * t0;
        const r1 = tipRadius + (mouthRadius - tipRadius) * t1;

        for (let side = 0; side < sides; side += 1) {
          const a0 = (Math.PI * 2 * side) / sides;
          const a1 = (Math.PI * 2 * (side + 1)) / sides;
          const raw: Vec[] = [
            { x: Math.cos(a0) * r0, y: y0, z: Math.sin(a0) * r0 },
            { x: Math.cos(a1) * r0, y: y0, z: Math.sin(a1) * r0 },
            { x: Math.cos(a1) * r1, y: y1, z: Math.sin(a1) * r1 },
            { x: Math.cos(a0) * r1, y: y1, z: Math.sin(a0) * r1 },
          ];
          const points = raw.map((point) => rotate(point, ax, ay, az));
          const normal = normalize(
            rotate(
              {
                x: Math.cos((a0 + a1) / 2),
                y: 0.18,
                z: Math.sin((a0 + a1) / 2),
              },
              ax,
              ay,
              az,
            ),
          );
          const light =
            0.42 +
            Math.max(0, normal.x * LIGHT.x + normal.y * LIGHT.y + normal.z * LIGHT.z) * 0.85;
          const stripe = STRIPES[side % STRIPES.length];
          quads.push({
            points,
            color: shade(stripe, light),
            depth: (points[0].z + points[1].z + points[2].z + points[3].z) / 4,
          });
        }
      }

      quads.sort((a, b) => a.depth - b.depth);

      const shadow = project({ x: 8, y: length * 0.48, z: -6 }, originX, originY, scale);
      context.save();
      context.globalAlpha = 0.22 * fade;
      context.fillStyle = "#101814";
      context.beginPath();
      context.ellipse(shadow.x, shadow.y + 18, 46 * scale, 10 * scale, -0.3, 0, Math.PI * 2);
      context.fill();
      context.restore();

      context.save();
      context.globalAlpha = fade;
      for (const quad of quads) {
        const projected = quad.points.map((point) => project(point, originX, originY, scale));
        context.beginPath();
        context.moveTo(projected[0].x, projected[0].y);
        for (let i = 1; i < projected.length; i += 1) {
          context.lineTo(projected[i].x, projected[i].y);
        }
        context.closePath();
        context.fillStyle = quad.color;
        context.fill();
      }

      const mouthCenter = project({ x: 0, y: -length * 0.58, z: 0 }, originX, originY, scale);
      const rimX = project({ x: mouthRadius, y: -length * 0.58, z: 0 }, originX, originY, scale);
      const rimY = project({ x: 0, y: -length * 0.58, z: mouthRadius }, originX, originY, scale);
      const rimW = Math.hypot(rimX.x - mouthCenter.x, rimX.y - mouthCenter.y);
      const rimH = Math.hypot(rimY.x - mouthCenter.x, rimY.y - mouthCenter.y);
      const rimAngle = Math.atan2(rimX.y - mouthCenter.y, rimX.x - mouthCenter.x);

      const rimGradient = context.createLinearGradient(
        mouthCenter.x - rimW,
        mouthCenter.y - rimH,
        mouthCenter.x + rimW,
        mouthCenter.y + rimH,
      );
      rimGradient.addColorStop(0, "#fff6c8");
      rimGradient.addColorStop(0.45, "#e0b33a");
      rimGradient.addColorStop(1, "#8a6a1f");
      context.beginPath();
      context.ellipse(mouthCenter.x, mouthCenter.y, rimW * 1.08, Math.max(7, rimH * 0.42), rimAngle, 0, Math.PI * 2);
      context.fillStyle = rimGradient;
      context.fill();

      context.beginPath();
      context.ellipse(mouthCenter.x, mouthCenter.y, rimW * 0.78, Math.max(5, rimH * 0.3), rimAngle, 0, Math.PI * 2);
      context.fillStyle = "#1a1208";
      context.fill();

      context.beginPath();
      context.ellipse(
        mouthCenter.x - rimW * 0.18,
        mouthCenter.y - rimH * 0.08,
        rimW * 0.28,
        Math.max(2, rimH * 0.1),
        rimAngle,
        0,
        Math.PI * 2,
      );
      context.fillStyle = "rgba(255, 255, 255, 0.28)";
      context.fill();

      if (burst > 0) {
        context.globalAlpha = (1 - burst) * fade;
        context.beginPath();
        context.ellipse(
          mouthCenter.x,
          mouthCenter.y,
          rimW * (1.1 + burst * 2.4),
          Math.max(8, rimH * (0.45 + burst * 1.6)),
          rimAngle,
          0,
          Math.PI * 2,
        );
        context.fillStyle = "rgba(255, 244, 180, 0.55)";
        context.fill();
      }

      context.restore();

      if (elapsed < duration) {
        frame = window.requestAnimationFrame(draw);
      } else {
        context.clearRect(0, 0, width, height);
      }
    };

    frame = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      context.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="party-popper-canvas" aria-hidden="true" />;
}
