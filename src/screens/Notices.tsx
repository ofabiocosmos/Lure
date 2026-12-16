"use client";

import type { LucideIcon } from "lucide-react";
import { CalendarClock, ChevronLeft, Gift, Tag, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, Divider, IconButton } from "@/components/ui/primitives";
import { brl, monthlyTotal, myPrice, priceOn, type Notice, type NoticeKind } from "@/lib/data";
import { useNotices, useRouter, useStore } from "@/lib/store";
import { DiagonalArt } from "@/components/ui/details";
import { t } from "@/lib/i18n";
import { Screen, TopBar } from "./shared";

const ICON: Record<NoticeKind, LucideIcon> = { preco: TrendingUp, plano: Tag, cobranca: CalendarClock, teste: Gift };

/** Avisos: mudança de preço, mudança de plano e cobranças próximas. */
export function Notices() {
  const { state, dispatch } = useStore();
  const { go, back } = useRouter();
  const { list } = useNotices();
  // Quem era novo ao abrir continua em "Novos" até sair da tela; o contador do sino zera.
  const [fresh] = useState(() => new Set(list.filter((n) => !n.read).map((n) => n.id)));
  useEffect(() => {
    if (fresh.size) dispatch({ type: "seen", ids: [...fresh] });
  }, [fresh, dispatch]);

  const total = monthlyTotal(state.subs);
  // Exemplo: o reajuste da Netflix vale para o plano Padrão (44,90 → 49,90).
  const extra = (n: Notice) => {
    const sub = state.subs.find((s) => s.serviceId === n.serviceId && s.planId === "padrao" && s.cycle === "mensal");
    return n.id === "a-netflix-preco" && sub ? ` ${t("Seu total mensal passaria para {v}.", { v: brl(total - myPrice(sub) + priceOn(sub, new Date(2027, 1, 18))) })}` : "";
  };
  const open = (n: Notice) => {
    const sub = state.subs.find((s) => (n.subId ? s.id === n.subId : s.serviceId === n.serviceId));
    if (sub) go(`/inscricao/${sub.id}`);
  };

  const novos = list.filter((n) => fresh.has(n.id));
  const antigos = list.filter((n) => !fresh.has(n.id));

  return (
    <Screen label={t("Avisos")}>
      <TopBar left={<IconButton icon={ChevronLeft} label={t("Voltar")} variant="ghost" onClick={() => back("/painel")} />} title={t("Avisos")} />

      {list.length === 0 ? (
        <Card className="mt-2 flex flex-col items-center gap-3 px-5 py-8 text-center">
          <DiagonalArt />
          <p className="t-strong text-text">{t("Nenhum aviso agora")}</p>
          <p className="t-caption text-text-2">{t("Avisamos quando um preço ou plano mudar, ou quando uma cobrança estiver chegando.")}</p>
        </Card>
      ) : (
        [
          ["Novos", novos],
          ["Anteriores", antigos],
        ].map(([title, items]) =>
          (items as Notice[]).length ? (
            <section key={title as string} aria-labelledby={`av-${title}`} className="flex flex-col gap-2 pt-2">
              <h2 id={`av-${title}`} className="t-caps text-text-2">
                {t(title as string)}
              </h2>
              <Card className="px-4 py-1">
                <ul>
                  {(items as Notice[]).map((n, i) => {
                    const Icon = ICON[n.kind];
                    const isNew = fresh.has(n.id);
                    return (
                      <li key={n.id}>
                        {i > 0 && <Divider />}
                        <button
                          type="button"
                          onClick={() => open(n)}
                          className="flex w-full cursor-pointer gap-3 py-3.5 text-left"
                        >
                          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-text">
                            <Icon size={20} strokeWidth={1.75} />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="t-strong text-text">
                              {n.title}
                              {isNew && <span className="sr-only"> {t("(novo)")}</span>}
                            </span>
                            <span className="t-caption text-text-2">
                              {n.body}
                              {extra(n)}
                            </span>
                            <span className="t-caption text-text-2">{n.when}</span>
                          </span>
                          {isNew && <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-danger" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>
          ) : null,
        )
      )}
    </Screen>
  );
}
