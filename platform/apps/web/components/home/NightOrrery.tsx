"use client";

/**
 * The hero's night sky: a deep-space photograph with the solar system drawn over
 * its sun. The planets travel tilted orbits the way they really do - always one
 * way, counter-clockwise seen from above, so rightward along each orbit's near
 * side - inner planets fast, Saturn slow. Each is lit on the side facing the sun,
 * grows a little as it swings near, and passes in front of or behind the sun;
 * Saturn's ring wraps round it. Being computed, not filmed, the motion never
 * loops or reverses. Still under reduced motion; paused when off screen.
 *
 * All geometry is in the backdrop image's own pixels (1696 x 960), so the orbits
 * stay centred on its sun however the image is cropped to fit.
 */

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const IMG = { w: 1696, h: 960 };
const SUN = { x: 908, y: 497 };
const TILT = 0.3; // orbit height / width: the viewer is a little above the plane

interface Body {
  name: string;
  a: number;          // orbit half-width, image px
  size: number;       // diameter, image px
  period: number;     // seconds per orbit
  start: number;      // starting angle, degrees
  light: string; base: string; dark: string;
  bands?: boolean;
  ring?: boolean;
}

const BODIES: Body[] = [
  { name: "mercury", a: 92, size: 22, period: 24, start: 40, light: "#e4ddd4", base: "#9c958c", dark: "#2c2926" },
  { name: "venus", a: 140, size: 34, period: 40, start: 200, light: "#fff3d6", base: "#d9b57a", dark: "#3a2a17" },
  { name: "earth", a: 198, size: 36, period: 58, start: 310, light: "#d6f0ff", base: "#3f7fbf", dark: "#0b1a2e" },
  { name: "mars", a: 262, size: 28, period: 88, start: 120, light: "#ffc3a8", base: "#b9532f", dark: "#2e120a" },
  { name: "jupiter", a: 368, size: 88, period: 170, start: 255, light: "#fbe8cc", base: "#c9965f", dark: "#3a2414", bands: true },
  { name: "saturn", a: 488, size: 72, period: 270, start: 20, light: "#fff1d0", base: "#d4b077", dark: "#3b2a14", ring: true },
];

const orbitArc = (a: number, upper: boolean) => {
  const b = a * TILT;
  return `M${SUN.x - a} ${SUN.y} A${a} ${b} 0 0 ${upper ? 1 : 0} ${SUN.x + a} ${SUN.y}`;
};

export function NightOrrery({ className = "" }: { className?: string }) {
  const still = useReducedMotion() ?? false;
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const planetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sphereRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    const stage = stageRef.current;
    if (!box || !stage) return;

    // Fit the image's world over the box the way object-cover would, and remember the scale.
    let k = 1;
    const fit = () => {
      const { width, height } = box.getBoundingClientRect();
      k = Math.max(width / IMG.w, height / IMG.h);
      stage.style.width = `${IMG.w * k}px`;
      stage.style.height = `${IMG.h * k}px`;
      stage.style.setProperty("--orrery-w", `${IMG.w * k}px`);
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(box);

    const place = (t: number) => {
      BODIES.forEach((p, i) => {
        const el = planetRefs.current[i];
        const sphere = sphereRefs.current[i];
        if (!el || !sphere) return;
        const th = (p.start * Math.PI) / 180 + (2 * Math.PI * t) / p.period;
        const x = SUN.x + p.a * Math.cos(th);
        const y = SUN.y - p.a * TILT * Math.sin(th);
        const near = -Math.sin(th);                 // 1 at the near side, -1 behind the sun
        const s = 1 + 0.3 * near;                  // near planets loom, far ones recede
        el.style.transform = `translate3d(${x * k}px, ${y * k}px, 0) translate(-50%, -50%) scale(${s})`;
        el.style.zIndex = near > 0 ? "30" : "10";
        el.style.opacity = String(0.72 + 0.28 * (near + 1) / 2);
        // light from the sun's direction
        const dx = SUN.x - x;
        const dy = SUN.y - y;
        const len = Math.hypot(dx, dy) || 1;
        const hx = 50 + (dx / len) * 34;
        const hy = 50 + (dy / len) * 34;
        const lit = `radial-gradient(circle at ${hx.toFixed(1)}% ${hy.toFixed(1)}%, ${p.light} 0%, ${p.base} 38%, ${p.dark} 92%)`;
        sphere.style.background = p.bands
          ? `${lit}, repeating-linear-gradient(176deg, rgb(120 70 30 / 0.28) 0 9%, transparent 9% 17%, rgb(255 230 190 / 0.18) 17% 22%, transparent 22% 30%)`
          : lit;
        if (p.bands) sphere.style.backgroundBlendMode = "multiply, normal";
      });
    };

    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    const loop = (now: number) => {
      place((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still) place(0);
      else if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    seen.observe(box);
    document.addEventListener("visibilitychange", run);
    place(0);
    run();
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, [still]);

  return (
    <div ref={boxRef} aria-hidden="true" className={`absolute inset-0 overflow-hidden ${className}`}>
      <div ref={stageRef} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className={`absolute inset-0 ${still ? "" : "orrery-breathe"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cosmos/night-sky.webp" alt="" className="absolute inset-0 h-full w-full" />

          {/* orbits: the far half fainter, behind the sun; the near half brighter */}
          <svg viewBox={`0 0 ${IMG.w} ${IMG.h}`} className="absolute inset-0 h-full w-full" style={{ zIndex: 5 }}>
            <g fill="none" stroke="rgb(226 191 132)" strokeWidth="1.3">
              {BODIES.map((p) => <path key={p.name} d={orbitArc(p.a, true)} opacity="0.18" />)}
            </g>
          </svg>
          <svg viewBox={`0 0 ${IMG.w} ${IMG.h}`} className="absolute inset-0 h-full w-full" style={{ zIndex: 25 }}>
            <g fill="none" stroke="rgb(226 191 132)" strokeWidth="1.3">
              {BODIES.map((p) => <path key={p.name} d={orbitArc(p.a, false)} opacity="0.42" />)}
            </g>
          </svg>

          {/* the sun, over the photograph's own */}
          <div className="absolute" style={{ left: `${(SUN.x / IMG.w) * 100}%`, top: `${(SUN.y / IMG.h) * 100}%`, zIndex: 20 }}>
            <div className="orrery-corona absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                 style={{ width: "calc(300 / 1696 * var(--orrery-w))", height: "calc(300 / 1696 * var(--orrery-w))", background: "radial-gradient(circle, rgb(255 214 150 / 0.55), rgb(255 170 80 / 0.16) 45%, transparent 70%)" }} />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                 style={{ width: "calc(46 / 1696 * var(--orrery-w))", height: "calc(46 / 1696 * var(--orrery-w))", background: "radial-gradient(circle at 45% 42%, #fffaf0, #ffe0a0 40%, #f5a640 75%, #e07b1e)",
                          boxShadow: "0 0 18px 6px rgb(255 190 100 / 0.55), 0 0 60px 18px rgb(255 160 70 / 0.25)" }} />
          </div>

          {/* the planets */}
          {BODIES.map((p, i) => (
            <div key={p.name} ref={(el) => { planetRefs.current[i] = el; }} className="absolute left-0 top-0 will-change-transform">
              <div className="relative" style={{ width: `calc(${p.size} / ${IMG.w} * var(--orrery-w))`, height: `calc(${p.size} / ${IMG.w} * var(--orrery-w))` }}>
                {p.ring && <span className="orrery-ring orrery-ring-back" />}
                <div ref={(el) => { sphereRefs.current[i] = el; }} className="absolute inset-0 rounded-full"
                     style={{ boxShadow: `0 0 10px 1px rgb(255 210 150 / ${p.size > 20 ? 0.18 : 0.12})` }} />
                {p.ring && <span className="orrery-ring orrery-ring-front" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
