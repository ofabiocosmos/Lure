"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { BudgetBar } from "@/components/ui/blocks";
import { Button, IconButton } from "@/components/ui/primitives";
import { Sheet } from "@/components/ui/Sheet";
import { money, parseMoney } from "@/lib/data";
import { t } from "@/lib/i18n";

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
  const inputId = useId();

  const set = (v: number) => {
    const n = Math.max(0, Math.round(v * 100) / 100);
    setValue(n);
    setDraft(money(n));
    setError(undefined);
  };
  const stepBy = (d: number) => set(d > 0 ? Math.floor(value / STEP) * STEP + STEP : Math.ceil(value / STEP) * STEP - STEP);

  function save() {
    const v = parseMoney(draft);
    if (v === null || v <= 0) return setError(t("Informe um valor maior que zero, por exemplo 500,00."));
    onSave(v);
  }

  return (
    <Sheet title={t("Orçamento mensal")} description={t("Quanto você quer gastar por mês com assinaturas.")} onClose={onClose}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <IconButton
            icon={Minus}
            label={t("Diminuir R$ {n}", { n: STEP })}
            onClick={() => stepBy(-1)}
            disabled={value <= STEP}
            className="disabled:opacity-40"
          />
          <label htmlFor={inputId} className="flex min-w-0 flex-1 items-baseline justify-center gap-1.5">
            <span className="sr-only">{t("Valor do orçamento em reais")}</span>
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
          <IconButton icon={Plus} label={t("Aumentar R$ {n}", { n: STEP })} onClick={() => stepBy(1)} />
        </div>
        {error ? (
          <p id={`${inputId}-err`} role="alert" className="t-caption -mt-2 text-center text-danger">
            {error}
          </p>
        ) : (
          <p id={`${inputId}-hint`} className="t-caption -mt-2 text-center text-text-2">
            {t("Muda de R$ {n} em R$ {n}. Toque no valor para digitar outro.", { n: STEP })}
          </p>
        )}

        <BudgetBar used={used} budget={value} />

        <Button type="submit">{t("Salvar orçamento")}</Button>
      </form>
    </Sheet>
  );
}
