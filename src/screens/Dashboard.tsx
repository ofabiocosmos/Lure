"use client";

import { ChartPie, Pencil } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { BudgetSheet } from "@/components/ui/BudgetSheet";
import { DiagonalArt, GiantTotal, SpendStrip } from "@/components/ui/details";
import { BudgetBar, StatCard, SubscriptionRow } from "@/components/ui/blocks";
import { Button, Card, Divider } from "@/components/ui/primitives";
import { brl, daysUntil, getService, inTrial, trialBadge, money, MONTHS, monthlyTotal, parseDate, planName, relative, shortDate, TODAY, upcoming } from "@/lib/data";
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
  const month = `${MONTHS[TODAY.getMonth()][0].toUpperCase()}${MONTHS[TODAY.getMonth()].slice(1)} ${TODAY.getFullYear()}`;
  const next = subs[0];
  const week = subs.filter((s) => {
    const d = daysUntil(parseDate(s.nextDate));
    return d >= 0 && d <= 7;
  });
  const weekSum = week.reduce((t, s) => t + s.price, 0);

  return (
    <>
    <Screen label="Painel" tab>
      <div className="flex items-center">
        <h1 tabIndex={-1} className="t-strong flex h-12 items-center rounded-full border border-border-card bg-card px-5 text-text shadow-card outline-none">
          {month}
        </h1>
      </div>

      <Card className="flex flex-col gap-1 p-5" aria-label="Total mensal">
        <span className="t-caps text-text-2">Total mensal</span>
        <GiantTotal value={total} />
        <span className="t-caption text-text-2">
          {paid.length ? `${paid.length} ${paid.length === 1 ? "inscrição ativa" : "inscrições ativas"}` : subs.length ? "nada pago ainda" : "nenhuma inscrição ainda"}
        </span>
        {trials.length > 0 && (
          // Testes grátis ficam fora do total até acabarem; aqui mostra quanto passam a custar e quando.
          <button
            type="button"
            onClick={() => go(`/inscricao/${trials[0].id}`)}
            className="t-strong -mx-1 min-h-11 cursor-pointer self-start rounded-sm px-1 text-left text-text"
          >
            + {trials.length} {trials.length === 1 ? "teste grátis · vira" : "testes grátis · o primeiro vira"} {brl(trials[0].price)} em {shortDate(parseDate(trials[0].nextDate))}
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
              <button type="button" onClick={() => setSheet(true)} aria-label="Ajustar orçamento" className="t-strong inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-subtle px-3 text-text transition-transform duration-150 active:scale-[0.97] motion-reduce:active:scale-100">
                <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
                Ajustar
              </button>
              <button type="button" onClick={() => go("/estatisticas")} className="t-strong inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-subtle px-3 text-text transition-transform duration-150 active:scale-[0.97] motion-reduce:active:scale-100">
                <ChartPie size={16} strokeWidth={1.75} aria-hidden="true" />
                Estatísticas
              </button>
            </div>
          </>
        )}
      </Card>

      {subs.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-8 text-center">
          <DiagonalArt />
          <p className="t-strong text-text">Nenhuma inscrição ainda</p>
          <p className="t-caption text-text-2">Adicione sua primeira assinatura para ver o total do mês, o orçamento e as próximas cobranças.</p>
          <Button className="w-full" onClick={() => go("/adicionar", "up")}>
            Adicionar inscrição
          </Button>
        </Card>
      ) : (
        <>
          <div className="flex gap-3">
            <StatCard label="Próxima" title={next.name} value={money(next.price)} caption={relative(parseDate(next.nextDate))} />
            <StatCard
              label="Esta semana"
              title={week.length === 1 ? "1 cobrança" : `${week.length} cobranças`}
              value={money(weekSum)}
              caption={week.length ? `até ${shortDate(parseDate(week[week.length - 1].nextDate))}` : "nos próximos 7 dias"}
            />
          </div>

          <Card className="px-4 py-2">
            <div className="flex h-11 items-center justify-between">
              <h2 className="t-caps text-text-2">Próximas cobranças</h2>
              <button type="button" onClick={() => go("/inscricoes", "tab")} className="t-strong -mr-2 h-11 cursor-pointer rounded-full px-2 text-text">
                Ver todas
              </button>
            </div>
            {subs.slice(0, 3).map((s) => (
              <SubscriptionRow
                key={s.id}
                logo={getService(s.serviceId)?.logo ?? null}
                name={s.name}
                meta={[planName(s), shortDate(parseDate(s.nextDate)), relative(parseDate(s.nextDate))].filter(Boolean).join(" · ")}
                price={s.price}
                badge={trialBadge(s)}
                onClick={() => go(`/inscricao/${s.id}`)}
              />
            ))}
          </Card>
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
