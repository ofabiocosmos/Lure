"use client";

import { Minus, Plus, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BudgetBar } from "@/components/ui/blocks";
import { Button, IconButton } from "@/components/ui/primitives";
import { money, parseMoney } from "@/lib/data";

const STEP = 50;

/** Folha inferior para ajustar o orçamento mensal: − / + de R$ 50 ou digitar o valor. */
export function BudgetSheet({
  budget,
  used,
  onSave,
  onClose,
}: {
  budget: number;
  used: number;
  onSave: (v: number) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(budget);
  const [draft, setDraft] = useState(money(budget));
  const [error, setError] = useState<string>();
  const boxRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const inputId = useId();

  useEffect(() => {
    boxRef.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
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
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (v: number) => {
    const n = Math.max(0, Math.round(v * 100) / 100);
    setValue(n);
    setDraft(money(n));
    setError(undefined);
  };
  const stepBy = (d: number) => set(d > 0 ? Math.floor(value / STEP) * STEP + STEP : Math.ceil(value / STEP) * STEP - STEP);

  function save() {
    const v = parseMoney(draft);
    if (v === null || v <= 0) return setError("Informe um valor maior que zero, por exemplo 500,00.");
    onSave(v);
  }

  const host = typeof document !== "undefined" ? document.getElementById("lure-overlay") : null;
  const sheet = (
    <div className="pointer-events-auto absolute inset-0">
      <motion.div
        className="absolute inset-0 bg-black/45"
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
        className="absolute inset-x-0 bottom-0 flex flex-col gap-4 rounded-t-[28px] bg-card px-5 pb-10 pt-3"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%", transition: { duration: 0.18 } }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
      >
        <span aria-hidden="true" className="mx-auto h-1 w-9 rounded-full bg-divider" />
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="t-title-md text-text">
            Orçamento mensal
          </h2>
          <IconButton icon={X} label="Fechar" variant="ghost" onClick={onClose} />
        </div>
        <p className="t-body -mt-2 text-text-2">Quanto você quer gastar por mês com assinaturas.</p>

        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <IconButton icon={Minus} label={`Diminuir R$ ${STEP}`} onClick={() => stepBy(-1)} disabled={value <= STEP} className="disabled:opacity-40" />
            <label htmlFor={inputId} className="flex min-w-0 flex-1 items-baseline justify-center gap-1.5">
              <span className="sr-only">Valor do orçamento em reais</span>
              <span aria-hidden="true" className="t-strong text-text-2">
                R$
              </span>
              <input
                id={inputId}
                inputMode="decimal"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  const v = parseMoney(e.target.value);
                  if (v !== null) setValue(v);
                }}
                onBlur={() => {
                  const v = parseMoney(draft);
                  if (v !== null) set(v);
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${inputId}-err` : `${inputId}-hint`}
                className="t-display w-[7ch] min-w-0 rounded-sm bg-transparent text-center text-text outline-none"
                style={{ fieldSizing: "content" } as React.CSSProperties}
              />
            </label>
            <IconButton icon={Plus} label={`Aumentar R$ ${STEP}`} onClick={() => stepBy(1)} />
          </div>
          {error ? (
            <p id={`${inputId}-err`} role="alert" className="t-caption -mt-2 text-center text-danger">
              {error}
            </p>
          ) : (
            <p id={`${inputId}-hint`} className="t-caption -mt-2 text-center text-text-2">
              Muda de R$ {STEP} em R$ {STEP}. Toque no valor para digitar outro.
            </p>
          )}

          <BudgetBar used={used} budget={value} />

          <Button type="submit">Salvar orçamento</Button>
        </form>
      </motion.div>
    </div>
  );
  // Fica acima da barra de navegação.
  return host ? createPortal(sheet, host) : sheet;
}
