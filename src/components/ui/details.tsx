"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { money, monthlyValue, serviceColor, type Subscription } from "@/lib/data";
import { RING_PATH } from "./Mark";
import { t } from "@/lib/i18n";

// Último total e últimas proporções mostrados no Painel. A inclusão ou exclusão acontece em outra tela; ao voltar,
// o Painel anima do valor que a pessoa viu por último até o novo.
let lastTotal: number | null = null;
let lastShares: Record<string, number> = {};

/**
 * Total do mês em destaque. Quando o valor muda (adicionar, excluir, desfazer), conta do antigo até o novo.
 * Com "reduzir movimento", só troca. Leitores de tela recebem só o valor final.
 */
export function GiantTotal({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [from] = useState(() => lastTotal ?? value);
  const mv = useMotionValue(from);
  const [shown, setShown] = useState(from);
  useMotionValueEvent(mv, "change", (v) => setShown(v));

  useEffect(() => {
    lastTotal = value;
    if (reduce || mv.get() === value) {
      mv.jump(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, reduce, mv]);

  const text = money(Math.round(shown * 100) / 100);
  // Encolhe com valores longos para não estourar o card (ex.: 12.345,67).
  const size = money(value).length > 8 ? "text-[44px] leading-[52px]" : "text-[56px] leading-[62px]";
  return (
    <p className="flex items-baseline gap-1 text-text">
      <span className="text-[20px] font-semibold leading-none text-text-2">R$</span>
      <span aria-hidden="true" className={`font-semibold tabular-nums tracking-[-0.03em] ${size}`}>
        {text}
      </span>
      <span className="sr-only">{money(value)}</span>
    </p>
  );
}

/** Faixa de gastos: um pedaço por serviço, na cor dele, do tamanho do que pesa no mês. */
export function SpendStrip({ subs }: { subs: Subscription[] }) {
  const reduce = useReducedMotion();
  const [prev] = useState(() => lastShares);
  useEffect(() => {
    const t = subs.reduce((a, s) => a + monthlyValue(s), 0);
    lastShares = Object.fromEntries(subs.map((s) => [s.id, t > 0 ? monthlyValue(s) / t : 0]));
  });
  const items = [...subs].map((s) => ({ s, v: monthlyValue(s) })).sort((a, b) => b.v - a.v);
  const total = items.reduce((t, i) => t + i.v, 0);
  if (!items.length || total <= 0) return null;
  const legend = items.map(({ s, v }) => `${s.name} ${money(v)}`).join(" · ");
  // Na tela, só as 3 maiores e quantas sobram; o leitor de tela ouve a lista inteira.
  const shown = items.slice(0, 3).map(({ s, v }) => `${s.name} ${money(v)}`);
  const rest = items.length - shown.length;
  const short = rest > 0 ? `${shown.join(" · ")} ${t("e mais {n}", { n: rest })}` : shown.join(" · ");
  return (
    <div className="flex flex-col gap-1.5 pt-2">
      <div className="flex h-1.5 w-full gap-[2px]" role="img" aria-label={t("Gastos por serviço: {l}", { l: legend })}>
        {items.map(({ s, v }) => (
          <motion.span
            key={s.id}
            className="h-full min-w-1 rounded-[3px]"
            style={{ backgroundColor: serviceColor(s.serviceId) }}
            initial={{ flexGrow: prev[s.id] ?? 0 }}
            animate={{ flexGrow: v / total }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 32 }}
          />
        ))}
      </div>
      <p aria-hidden="true" className="t-caption text-text-2">
        {short}
      </p>
    </div>
  );
}

/** Três cartões na diagonal de 14° da abertura, com o Anel no meio. Usado nas telas vazias. */
export function DiagonalArt() {
  const tile = "absolute size-[52px] rotate-[14deg] rounded-[14px] shadow-card";
  return (
    <span aria-hidden="true" className="relative block h-[72px] w-[184px]">
      <span className={`${tile} left-1 top-2 border border-border-card bg-card`} />
      <span className={`${tile} right-1 top-2 border border-border-card bg-card`} />
      <span className={`${tile} left-1/2 top-1 flex -translate-x-1/2 items-center justify-center bg-brand text-on-brand`}>
        <svg width={28} height={28} viewBox="0 0 120 120">
          <path d={RING_PATH} fill="none" stroke="currentColor" strokeWidth={13} strokeLinecap="round" />
          <circle cx={85} cy={35} r={9} fill="var(--accent)" />
        </svg>
      </span>
    </span>
  );
}
