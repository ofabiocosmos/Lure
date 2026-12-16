"use client";

import { List, Plus } from "lucide-react";
import { BudgetBar, StatCard, SubscriptionRow } from "@/components/ui/blocks";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, Divider, IconButton } from "@/components/ui/primitives";
import { daysUntil, getService, money, MONTHS, monthlyTotal, parseDate, planName, relative, shortDate, TODAY, upcoming } from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { Screen } from "./shared";

export function Dashboard() {
  const { state } = useStore();
  const { go } = useRouter();
  const subs = upcoming(state.subs);
  const total = monthlyTotal(state.subs);
  const month = `${MONTHS[TODAY.getMonth()][0].toUpperCase()}${MONTHS[TODAY.getMonth()].slice(1)} ${TODAY.getFullYear()}`;
  const next = subs[0];
  const week = subs.filter((s) => {
    const d = daysUntil(parseDate(s.nextDate));
    return d >= 0 && d <= 7;
  });
  const weekSum = week.reduce((t, s) => t + s.price, 0);

  return (
    <Screen label="Painel" withNav>
      <div className="flex items-center justify-between">
        <h1 tabIndex={-1} className="t-strong flex h-12 items-center rounded-full border border-border-card bg-card px-5 text-text shadow-card outline-none">
          {month}
        </h1>
        <IconButton icon={Plus} label="Adicionar inscrição" variant="action" onClick={() => go("/adicionar", "up")} />
      </div>

      <Card className="flex flex-col gap-1 p-5" aria-label="Total mensal">
        <span className="t-caps text-text-2">Total mensal</span>
        <span className="t-display text-text">{money(total)}</span>
        <span className="t-caption text-text-2">
          reais · {subs.length ? `${subs.length} ${subs.length === 1 ? "inscrição ativa" : "inscrições ativas"}` : "nenhuma inscrição ainda"}
        </span>
        {subs.length > 0 && (
          <>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {state.subs.map((s) => (
                <Logo key={s.id} logo={getService(s.serviceId)?.logo ?? null} name={s.name} size={32} />
              ))}
            </div>
            <div className="py-3">
              <Divider />
            </div>
            <BudgetBar used={total} budget={state.budget} />
          </>
        )}
      </Card>

      {subs.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-8 text-center">
          <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-subtle text-text">
            <List size={24} strokeWidth={1.75} />
          </span>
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
                onClick={() => go(`/inscricao/${s.id}`)}
              />
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
