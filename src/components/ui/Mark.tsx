"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";

/** Marca do Scription: anel aberto com um ponto (o ciclo de cobrança que se repete). */
export const RING_PATH = "M84.7 35.3A35 35 0 1 1 60 25";

export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <path d={RING_PATH} fill="none" stroke="currentColor" strokeWidth={13} strokeLinecap="round" />
      <circle cx={85} cy={35} r={9} fill="var(--accent)" />
    </svg>
  );
}

/* Geometria do anel: começa em -45° e abre 315°. */
const C = 60;
const R = 35;
const START = -45;
const SPAN = 315;
const point = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return [C + R * Math.cos(r), C + R * Math.sin(r)] as const;
};
const [SX, SY] = point(START);
const TRACK = (() => {
  const [ex, ey] = point(START + SPAN);
  return `M${SX} ${SY}A${R} ${R} 0 1 1 ${ex} ${ey}`;
})();

/**
 * Marca do onboarding. O ponto anda pelo anel a cada etapa e o trecho percorrido fica cheio;
 * na última etapa o ponto completa a volta e vira a marca do Scription.
 * `from` é a etapa anterior, para a animação continuar de onde parou.
 */
export function ProgressMark({ step, from = step, steps = 5, size = 28 }: { step: number; from?: number; steps?: number; size?: number }) {
  const reduce = useReducedMotion();
  const k = useMotionValue(from);
  useEffect(() => {
    const c = animate(k, step, reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 });
    return () => c.stop();
  }, [k, step, reduce]);

  const dot = useTransform(k, (v) => point(START + (360 * Math.min(v, steps)) / steps));
  const cx = useTransform(dot, (p) => p[0]);
  const cy = useTransform(dot, (p) => p[1]);
  const arc = useTransform(k, (v) => {
    const a = Math.min((360 * Math.max(v, 0)) / steps, SPAN);
    const [ex, ey] = point(START + a);
    return `M${SX} ${SY}A${R} ${R} 0 ${a > 180 ? 1 : 0} 1 ${ex} ${ey}`;
  });
  const arcOpacity = useTransform(k, (v) => (v > 0.02 ? 1 : 0));

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <path d={TRACK} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={13} strokeLinecap="round" />
      <motion.path d={arc} style={{ opacity: arcOpacity }} fill="none" stroke="currentColor" strokeWidth={13} strokeLinecap="round" />
      <motion.circle cx={cx} cy={cy} r={9} fill="var(--accent)" />
    </svg>
  );
}
