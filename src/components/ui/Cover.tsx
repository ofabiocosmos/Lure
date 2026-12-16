"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { RING_PATH } from "./Mark";
import { t } from "@/lib/i18n";

/**
 * Capa da primeira abertura: o anel se desenha, o ponto aparece e entra o nome.
 * Passa sozinha em ~2 s; um toque (ou Enter/Espaço) pula. Com "reduzir movimento", só aparece e some.
 */
export function Cover({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const doneRef = useRef(onDone);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    doneRef.current = onDone;
  });
  useEffect(() => {
    btn.current?.focus({ preventScroll: true });
    const t = window.setTimeout(() => doneRef.current(), reduce ? 1200 : 2100);
    return () => window.clearTimeout(t);
  }, [reduce]);

  const rise = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.2 } } }
      : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0, transition: { delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } } };

  return (
    <motion.button
      ref={btn}
      type="button"
      onClick={onDone}
      aria-label={t("Scription. Toque para pular a abertura")}
      className="absolute inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-brand text-on-brand outline-none"
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
    >
      <svg width={120} height={120} viewBox="0 0 120 120" aria-hidden="true">
        <motion.path
          d={RING_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth={12}
          strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
        />
        <motion.circle
          cx={85}
          cy={35}
          r={8}
          fill="var(--accent)"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scale: 0, opacity: reduce ? 1 : 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={reduce ? { duration: 0 } : { delay: 0.78, type: "spring", stiffness: 600, damping: 14 }}
        />
      </svg>
      <motion.span className="t-title-lg mt-6 tracking-[-0.02em]" {...rise(0.9)}>
        Scription
      </motion.span>
      <motion.span className="t-body mt-1 opacity-75" {...rise(1.0)}>
        Suas assinaturas, sob controle.
      </motion.span>
      <motion.span className="t-caption absolute bottom-12 opacity-75" {...rise(1.2)}>
        Toque para pular
      </motion.span>
    </motion.button>
  );
}
