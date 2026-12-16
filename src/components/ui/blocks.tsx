"use client";

import { Check, ChevronRight, TrendingDown, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { Logo } from "./Logo";
import { brl, budgetLevel, money } from "@/lib/data";
import { t } from "@/lib/i18n";

export function SubscriptionRow({
  logo,
  name,
  meta,
  price,
  badge,
  onClick,
}: {
  logo: string | null;
  name: string;
  meta: string;
  price: number;
  /** Etiqueta curta embaixo do nome, por exemplo "Teste grátis · termina em 2 dias". */
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${name}, ${meta}${badge ? `, ${badge}` : ""}, R$ ${money(price)}`}
      className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-md py-3 text-left transition-opacity duration-150 active:opacity-60"
    >
      <Logo logo={logo} name={name} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="t-strong truncate text-text">{name}</span>
        <span className="t-caption truncate text-text-2">{meta}</span>
        {badge && <span className="t-caption mt-1 self-start whitespace-nowrap rounded-full bg-subtle px-2 py-0.5 text-text">{badge}</span>}
      </span>
      <span className="t-number text-text">{money(price)}</span>
      <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />
    </button>
  );
}

const LEVEL_COLOR = { ok: "bg-status-ok", warn: "bg-status-warn", over: "bg-status-over" } as const;

export function BudgetBar({ used, budget }: { used: number; budget: number }) {
  const level = budgetLevel(used, budget);
  const pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
  const status =
    level === "over" ? t("{v} acima do orçamento", { v: brl(used - budget) }) : t("{p}% usado · {v} livres", { p: pct, v: brl(budget - used) });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="t-caps text-text-2">{t("Orçamento")}</span>
        <span className="t-number text-text">{brl(budget)}</span>
      </div>
      <div
        role="progressbar"
        aria-label={t("Uso do orçamento mensal")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(pct, 100)}
        aria-valuetext={status}
        className="h-2 w-full overflow-hidden rounded-full bg-divider"
      >
        <motion.div
          className={`h-full w-full origin-left rounded-full ${LEVEL_COLOR[level]}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: Math.min(pct, 100) / 100 }}
          transition={{ type: "spring", stiffness: 120, damping: 22 }}
        />
      </div>
      <p className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${LEVEL_COLOR[level]}`} />
        <span className={`t-caption ${level === "ok" ? "text-text-2" : "font-medium text-text"}`}>{status}</span>
      </p>
    </div>
  );
}

export function StatCard({ label, title, value, caption }: { label: string; title: string; value: string; caption: string }) {
  return (
    <div className="flex flex-1 flex-col gap-1 rounded-lg border border-border-card bg-card p-4 shadow-card">
      <span className="t-caps text-text-2">{label}</span>
      <span className="t-strong text-text">{title}</span>
      <span className="t-number-lg text-text">{value}</span>
      <span className="t-caption text-text-2">{caption}</span>
    </div>
  );
}

export function PlanOption({ name, price, isCurrent, delta }: { name: string; price: number; isCurrent: boolean; delta: number }) {
  return (
    <li
      className={`flex items-center gap-3 rounded-md bg-card p-4 ${
        isCurrent ? "border-2 border-action" : "border border-divider"
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="t-strong text-text">
          {name}
          {isCurrent && <span className="sr-only"> {t("(seu plano)")}</span>}
        </span>
        <span className={`t-caption flex items-center gap-1 ${isCurrent ? "text-text" : "text-text-2"}`}>
          {isCurrent ? (
            <>
              <Check size={16} strokeWidth={1.75} aria-hidden="true" /> {t("Seu plano")}
            </>
          ) : delta < 0 ? (
            <>
              <TrendingDown size={16} strokeWidth={1.75} aria-hidden="true" className="text-text" /> {t("Economize {v}/mês", { v: brl(-delta) })}
            </>
          ) : (
            <>{t("+ {v}/mês", { v: brl(delta) })}</>
          )}
        </span>
      </div>
      <span className="t-number text-text">{money(price)}</span>
    </li>
  );
}

export function SettingsRow({
  icon: Icon,
  title,
  value,
  trailing,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-16 items-center gap-3 py-3">
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-text">
        <Icon size={24} strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="t-strong text-text">{title}</span>
        <span className="t-caption text-text-2">{value}</span>
      </span>
      {trailing}
    </div>
  );
}
