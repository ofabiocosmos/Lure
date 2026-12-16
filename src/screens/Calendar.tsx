"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { SubscriptionRow } from "@/components/ui/blocks";
import { Card, IconButton } from "@/components/ui/primitives";
import { chargeDayInMonth, getService, money, MONTHS, planName, relative, TODAY, WEEKDAYS } from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { Screen, Title } from "./shared";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function Calendar() {
  const { state } = useStore();
  const { go } = useRouter();
  const [ym, setYm] = useState({ y: TODAY.getFullYear(), m: TODAY.getMonth() });

  const charges = new Map<number, typeof state.subs>();
  for (const s of state.subs) {
    const d = chargeDayInMonth(s, ym.y, ym.m);
    if (d) charges.set(d, [...(charges.get(d) ?? []), s]);
  }
  const isThisMonth = ym.y === TODAY.getFullYear() && ym.m === TODAY.getMonth();
  const isPastMonth = ym.y < TODAY.getFullYear() || (ym.y === TODAY.getFullYear() && ym.m < TODAY.getMonth());
  const firstUpcoming = [...charges.keys()].sort((a, b) => a - b).find((d) => !isThisMonth || d >= TODAY.getDate());
  const [selected, setSelected] = useState<number>(firstUpcoming ?? (isThisMonth ? TODAY.getDate() : 1));

  const lead = new Date(ym.y, ym.m, 1).getDay();
  const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const isPast = (d: number) => isPastMonth || (isThisMonth && d < TODAY.getDate());

  function move(delta: number) {
    const d = new Date(ym.y, ym.m + delta, 1);
    setYm({ y: d.getFullYear(), m: d.getMonth() });
    setSelected(1);
  }

  const daySubs = charges.get(selected) ?? [];
  const selDate = new Date(ym.y, ym.m, selected);

  return (
    <Screen label="Calendário" tab>
      <Title>Calendário</Title>

      <div className="flex items-center justify-between">
        <IconButton icon={ChevronLeft} label="Mês anterior" variant="ghost" onClick={() => move(-1)} />
        <h2 className="t-strong text-text" aria-live="polite">
          {cap(MONTHS[ym.m])} {ym.y}
        </h2>
        <IconButton icon={ChevronRight} label="Próximo mês" variant="ghost" onClick={() => move(1)} />
      </div>

      <Card className="px-2 py-3">
        <div className="grid grid-cols-7 justify-items-center" aria-hidden="true">
          {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
            <span key={i} className="t-caps flex h-6 items-center text-text-2">
              {d}
            </span>
          ))}
        </div>
        <div role="grid" aria-label={`${cap(MONTHS[ym.m])} de ${ym.y}`} className="grid grid-cols-7 justify-items-center gap-y-1">
          {cells.map((d, i) => {
            if (!d) return <span key={i} className="size-11" aria-hidden="true" />;
            const n = charges.get(d)?.length ?? 0;
            const sel = d === selected;
            const today = isThisMonth && d === TODAY.getDate();
            const past = isPast(d);
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(d)}
                aria-pressed={sel}
                aria-current={today ? "date" : undefined}
                aria-label={`${d} de ${MONTHS[ym.m]}${today ? ", hoje" : ""}${n ? `, ${n} ${n === 1 ? "cobrança" : "cobranças"}${past ? " já feita" : ""}` : ""}`}
                className={`t-number relative flex size-11 cursor-pointer flex-col items-center justify-center rounded-full transition-colors duration-150 ${
                  sel ? "bg-action text-on-action" : today ? "text-text ring-[1.5px] ring-text ring-inset" : n && past ? "text-text-2" : "text-text"
                }`}
              >
                {d}
                {n > 0 && (
                  <span
                    aria-hidden="true"
                    // A cobrar: ponto cheio. Já cobrada: anel vazio (a diferença não depende só da cor).
                    className={`absolute bottom-1 size-1.5 rounded-full ${
                      past ? `border-[1.5px] ${sel ? "border-on-action" : "border-text-2"}` : sel ? "bg-on-action" : "bg-text"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="flex gap-4 pt-1" aria-hidden="true">
        <span className="t-caption flex items-center gap-1.5 text-text-2">
          <span className="size-1.5 rounded-full bg-text" /> A cobrar
        </span>
        <span className="t-caption flex items-center gap-1.5 text-text-2">
          <span className="size-1.5 rounded-full border-[1.5px] border-text-2" /> Já cobrada
        </span>
      </div>

      <div className="flex items-baseline justify-between pt-2" aria-live="polite">
        <h2 className="t-strong text-text">
          {WEEKDAYS[selDate.getDay()]}, {selected} de {MONTHS[ym.m]}
        </h2>
        {daySubs.length > 0 && <span className="t-number text-text-2">{money(daySubs.reduce((t, s) => t + s.price, 0))}</span>}
      </div>

      {daySubs.length === 0 ? (
        <p className="t-caption text-text-2">Nenhuma cobrança neste dia.</p>
      ) : (
        <Card className="px-4 py-1">
          {daySubs.map((s) => (
            <SubscriptionRow
              key={s.id}
              logo={getService(s.serviceId)?.logo ?? null}
              name={s.name}
              meta={[planName(s), isThisMonth ? relative(selDate) : null].filter(Boolean).join(" · ")}
              price={s.price}
              onClick={() => go(`/inscricao/${s.id}`)}
            />
          ))}
        </Card>
      )}
    </Screen>
  );
}
