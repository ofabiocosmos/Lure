"use client";

import { ChartPie, Pencil } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { BudgetSheet } from "@/components/ui/BudgetSheet";
import { DiagonalArt, GiantTotal, SpendStrip } from "@/components/ui/details";
import { BudgetBar, StatCard, SubscriptionRow } from "@/components/ui/blocks";
import { Button, Card, Divider, Section } from "@/components/ui/primitives";
import { brl, cap, daysUntil, getService, inTrial, trialBadge, money, monthName, monthlyTotal, myPrice, parseDate, planName, relative, shortDate, TODAY, upcoming } from "@/lib/data";
import { plural, t } from "@/lib/i18n";
import { useRouter, useStore } from "@/lib/store";
import { Screen } from "./shared";

export function Dashboard() {
  const { state, dispatch } = useStore();
  const { go } = useRouter();
  const [sheet, setSheet] = useState(false);
  const subs = upcoming(state.subs);
  const total = monthlyTotal(state.subs);
  const paid = state.subs.filter((s) => !inTrial(s));
  const trials = upcoming(state.subs.filter(inTrial));
  const month = `${cap(monthName(TODAY.getMonth()))} ${TODAY.getFullYear()}`;
  const next = subs[0];
  const week = subs.filter((s) => {
    const d = daysUntil(parseDate(s.nextDate));
    return d >= 0 && d <= 7;
  });
  const weekSum = week.reduce((tot, s) => tot + myPrice(s), 0);

  return (
    <>
    <Screen label={t("Painel")} tab>
      <div className="flex items-center">
        <h1 tabIndex={-1} className="t-strong flex h-12 items-center rounded-full border border-border-card bg-card px-5 text-text shadow-card outline-none">
          {month}
        </h1>
      </div>

      <Card className="flex flex-col gap-1 p-5" aria-label={t("Total mensal")}>
        {/* O total leva aos Insights (o mesmo que o botão Insights, mais abaixo). */}
        <button
          type="button"
          data-tour="total"
          onClick={() => go("/insights")}
          aria-label={t("Total mensal: {v}. Abrir Insights", { v: brl(total) })}
          className="-m-2 flex cursor-pointer flex-col gap-1 rounded-lg p-2 text-left transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100"
        >
          <span className="t-caps text-text-2">{t("Total mensal")}</span>
          <GiantTotal value={total} />
        <span className="t-caption text-text-2">
          {paid.length ? plural(paid.length, "1 inscrição ativa", "{n} inscrições ativas") : subs.length ? t("nada pago ainda") : t("nenhuma inscrição ainda")}
        </span>
        </button>
        {trials.length > 0 && (
          // Testes grátis ficam fora do total até acabarem; aqui mostra quanto passam a custar e quando.
          <button
            type="button"
            onClick={() => go(`/inscricao/${trials[0].id}`)}
            className="t-strong -mx-1 min-h-11 cursor-pointer self-start rounded-sm px-1 text-left text-text"
          >
            {plural(trials.length, "+ 1 teste grátis · vira {v} em {d}", "+ {n} testes grátis · o primeiro vira {v} em {d}", { v: brl(myPrice(trials[0])), d: shortDate(parseDate(trials[0].nextDate)) })}
          </button>
        )}
        {subs.length > 0 && (
          <>
            <SpendStrip subs={paid} />
            <div className="py-3">
              <Divider />
            </div>
            <BudgetBar used={total} budget={state.budget} />
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setSheet(true)} aria-label={t("Ajustar orçamento")} className="t-strong inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-subtle px-3 text-text transition-transform duration-150 active:scale-[0.97] motion-reduce:active:scale-100">
                <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
                {t("Ajustar")}
              </button>
              <button type="button" data-tour="insights" onClick={() => go("/insights")} className="t-strong inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-subtle px-3 text-text transition-transform duration-150 active:scale-[0.97] motion-reduce:active:scale-100">
                <ChartPie size={16} strokeWidth={1.75} aria-hidden="true" />
                {t("Insights")}
              </button>
            </div>
          </>
        )}
      </Card>

      {subs.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-8 text-center">
          <DiagonalArt />
          <p className="t-strong text-text">{t("Nenhuma inscrição ainda")}</p>
          <p className="t-caption text-text-2">{t("Adicione sua primeira assinatura para ver o total do mês, o orçamento e as próximas cobranças.")}</p>
          <Button className="w-full" onClick={() => go("/adicionar", "up")}>
            {t("Adicionar inscrição")}
          </Button>
        </Card>
      ) : (
        <>
          <div className="flex gap-3">
            <StatCard label={t("Próxima")} title={next.name} value={money(myPrice(next))} caption={relative(parseDate(next.nextDate))} />
            <StatCard
              label={t("Esta semana")}
              title={plural(week.length, "1 cobrança", "{n} cobranças")}
              value={money(weekSum)}
              caption={week.length ? t("até {d}", { d: shortDate(parseDate(week[week.length - 1].nextDate)) }) : t("nos próximos 7 dias")}
            />
          </div>

          <Section
            id="proximas"
            title={t("Próximas cobranças")}
            meta={
              <button type="button" onClick={() => go("/inscricoes", "tab")} className="t-strong -mr-2 h-11 cursor-pointer rounded-full px-2 text-text">
                {t("Ver todas")}
              </button>
            }
          >
          <Card as="div" className="px-4 py-2">
            {subs.slice(0, 3).map((s) => (
              <SubscriptionRow
                key={s.id}
                logo={getService(s.serviceId)?.logo ?? null}
                name={s.name}
                meta={[planName(s), shortDate(parseDate(s.nextDate)), relative(parseDate(s.nextDate))].filter(Boolean).join(" · ")}
                price={myPrice(s)}
                badge={trialBadge(s)}
                onClick={() => go(`/inscricao/${s.id}`)}
              />
            ))}
          </Card>
          </Section>
        </>
      )}
    </Screen>
    <AnimatePresence>
      {sheet && (
        <BudgetSheet
          budget={state.budget}
          used={total}
          onClose={() => setSheet(false)}
          onSave={(value) => {
            dispatch({ type: "budget", value });
            setSheet(false);
          }}
        />
      )}
    </AnimatePresence>
    </>
  );
}
