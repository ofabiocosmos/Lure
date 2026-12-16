"use client";

import { X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "@/components/ui/primitives";
import { t } from "@/lib/i18n";

/**
 * Folha inferior modal: fundo escurecido, título, botão Fechar, Esc e foco preso dentro.
 * Use dentro de <AnimatePresence> para animar a saída.
 */
export function Sheet({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();

  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Só ao abrir. preventScroll: a folha ainda está fora da tela no começo da animação e, sem isso,
  // o navegador rolava o app inteiro para mostrar o botão focado (a página do fundo "pulava").
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    boxRef.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && boxRef.current) {
        const f = boxRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), input");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus({ preventScroll: true });
    };
  }, []);

  const host = typeof document !== "undefined" ? document.getElementById("lure-overlay") : null;
  const sheet = (
    <div className="pointer-events-auto absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="absolute inset-x-0 bottom-0 flex flex-col gap-4 rounded-t-[28px] bg-card px-5 pb-10 pt-3"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%", transition: { duration: 0.18 } }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
      >
        <span aria-hidden="true" className="mx-auto h-1 w-9 rounded-full bg-divider" />
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="t-title-md text-text">
            {title}
          </h2>
          <IconButton icon={X} label={t("Fechar")} variant="ghost" onClick={onClose} />
        </div>
        {description && (
          <p id={descId} className="t-body -mt-2 text-text-2">
            {description}
          </p>
        )}
        {children}
      </motion.div>
    </div>
  );
  // Fica acima da barra de navegação.
  return host ? createPortal(sheet, host) : sheet;
}
