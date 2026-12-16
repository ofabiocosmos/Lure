"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Aviso curto acima da barra de navegação, com uma ação (ex.: Desfazer).
 * Some sozinho depois de `duration` ms; não rouba o foco (leitores de tela ouvem pelo role="status").
 * Use dentro de <AnimatePresence> e troque a `key` a cada aviso novo.
 */
export function Toast({
  message,
  action,
  onAction,
  onDone,
  duration = 5000,
}: {
  message: string;
  action: string;
  onAction: () => void;
  onDone: () => void;
  duration?: number;
}) {
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });
  useEffect(() => {
    const t = window.setTimeout(() => doneRef.current(), duration);
    return () => window.clearTimeout(t);
  }, [duration]);

  const host = typeof document !== "undefined" ? document.getElementById("lure-overlay") : null;
  const toast = (
    <motion.div
      role="status"
      className="pointer-events-auto absolute inset-x-4 bottom-[112px] flex h-14 items-center gap-3 overflow-hidden rounded-md bg-action pl-4 pr-2 text-on-action shadow-card"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 520, damping: 34 }}
    >
      <span className="t-body min-w-0 flex-1 truncate">{message}</span>
      <button
        type="button"
        onClick={onAction}
        className="t-strong h-11 shrink-0 cursor-pointer rounded-full px-3 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-action"
      >
        {action}
      </button>
      {/* Tempo restante até o aviso sumir. */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-on-action/35"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: duration / 1000, ease: "linear" }}
      />
    </motion.div>
  );
  return host ? createPortal(toast, host) : toast;
}
