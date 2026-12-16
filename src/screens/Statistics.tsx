"use client";

import { ChevronLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { DiagonalArt } from "@/components/ui/details";
import { Card, IconButton, Segmented } from "@/components/ui/primitives";
import { brl, CATEGORIES, inTrial, money, monthlyValue, MONTHS, parseDate, serviceColor, TODAY, type Category } from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { Screen, TopBar } from "./shared";

type View = "servico" | "categoria";
type Item = { key: string; name: string; value: number; color: string; meta: string; subId?: string; day?: number };

const SIZE = 232;
const THICK = 28;
const R = (SIZE - THICK) / 2 - 6; // folga para a fatia selecionada engrossar sem cortar
const GAP = 0.035; // radianos entre fatias
// Largura do texto do miolo: corda do furo com folga, considerando a fatia selecionada (THICK + 10).
const INNER = Math.floor(2 * (R - (THICK + 10) / 2) * 0.82);

const pt = (a: number, r = R) => [SIZE / 2 + r * Math.cos(a), SIZE / 2 + r * Math.sin(a)] as const;
function arc(a0: number, a1: number) {
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  return `M${x0} ${y0}A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
}

const pct = (v: number, t: number) => Math.round((v / t) * 100);

/** Estatísticas do mês: rosca por serviço ou por categoria, com a lista de detalhes embaixo. */
export function Statistics() {
  const { state } = useStore();
  const { go, back } = useRouter();
  const reduce = useReducedMotion();
  const [view, setView] = useState<View>("servico");
  const [sel, setSel] = useState<string | null>(null);

  const paid = state.subs.filter((s) => !inTrial(s));
  const trials = state.subs.length - paid.length;
  const total = paid.reduce((t, s) => t + monthlyValue(s), 0);

  const items: Item[] =
    view === "servico"
      ? paid.map((s) => ({
          key: s.id,
          name: s.name,
          value: monthlyValue(s),
          color: serviceColor(s.serviceId),
          meta: s.category,
          subId: s.id,
          day: parseDate(s.nextDate).getDate(),
        }))
      : CATEGORIES.map((c: Category, i) => {
          const list = paid.filter((s) => s.category === c);
          return {
            key: c,
            name: c,
            value: list.reduce((t, s) => t + monthlyValue(s), 0),
            color: `var(--cat-${i + 1})`,
            meta: list.map((s) => s.name).join(", "),
          };
        }).filter((i) => i.value > 0);
  items.sort((a, b) => b.value - a.value);

  const selected = items.find((i) => i.key === sel) ?? null;
  const toggle = (key: string) => setSel((k) => (k === key ? null : key));
  const changeView = (v: View) => {
    setView(v);
    setSel(null);
  };

  // Ângulos de cada fatia, a partir do topo, no sentido horário.
  const pad = items.length > 1 ? GAP / 2 : 0;
  const slices = items.map((i, n) => {
    const before = items.slice(0, n).reduce((t, x) => t + x.value, 0);
    const a0 = -Math.PI / 2 + (2 * Math.PI * before) / total;
    const a1 = a0 + (2 * Math.PI * i.value) / total;
    return { ...i, a0: a0 + pad, a1: a1 - pad };
  });

  const month = `${MONTHS[TODAY.getMonth()]} ${TODAY.getFullYear()}`;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 30 };

  return (
    <Screen label="Estatísticas">
      <TopBar left={<IconButton icon={ChevronLeft} label="Voltar" variant="ghost" onClick={() => back("/painel")} />} title="Estatísticas" />

      {paid.length === 0 ? (
        <Card className="flex flex-col items-center gap-1 px-5 py-8 text-center">
          <DiagonalArt />
          <p className="t-strong pt-2 text-text">Nada para mostrar ainda</p>
          <p className="t-caption text-text-2">Quando houver inscrições pagas, o gráfico do mês aparece aqui.</p>
        </Card>
      ) : (
        <>
          <Segmented
            label="Agrupar por"
            showLabel={false}
            value={view}
            onChange={changeView}
            options={[
              { value: "servico", label: "Por serviço" },
              { value: "categoria", label: "Por categoria" },
            ]}
          />

          <Card className="flex flex-col items-center gap-3 p-5" aria-label="Gráfico do mês">
            <div className="flex w-full justify-between">
              <span className="t-caps text-text-2">{month}</span>
              <span className="t-caption text-text-2">
                {paid.length} {paid.length === 1 ? "inscrição" : "inscrições"}
              </span>
            </div>

            <div className="relative" style={{ width: SIZE, height: SIZE }}>
              {/* As fatias são atalhos de toque; pelo teclado e leitor de tela, a lista abaixo faz o mesmo. */}
              <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
                {slices.length === 1 ? (
                  <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={slices[0].color} strokeWidth={THICK} />
                ) : (
                  slices.map((s, i) => {
                    const on = sel === s.key;
                    return (
                      <motion.path
                        key={`${view}-${s.key}`}
                        d={arc(s.a0, s.a1)}
                        fill="none"
                        stroke={s.color}
                        className="cursor-pointer"
                        onClick={() => toggle(s.key)}
                        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: sel && !on ? 0.25 : 1, strokeWidth: on ? THICK + 10 : THICK }}
                        transition={{ ...spring, pathLength: reduce ? { duration: 0 } : { duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] } }}
                      />
                    );
                  })
                )}
              </svg>
              {/* Miolo: caixa fixa inscrita no furo da rosca (mesmo com a fatia selecionada mais grossa). Nada passa do anel. */}
              <div
                aria-live="polite"
                className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
                style={{ width: INNER }}
              >
                <span className="t-caps block w-full truncate text-text-2">{selected ? selected.name : "Total do mês"}</span>
                <span className="block w-full truncate text-[30px] font-semibold leading-[36px] tracking-[-0.02em] text-text tabular-nums">
                  {money(selected ? selected.value : total)}
                </span>
                <span className="t-caption block w-full truncate text-text-2">
                  {selected ? `${pct(selected.value, total)}% do mês` : state.budget > 0 ? `${pct(total, state.budget)}% de ${brl(state.budget)}` : "sem orçamento"}
                </span>
              </div>
            </div>

            <p className="t-caption text-center text-text-2">
              {selected
                ? `${view === "servico" ? `${selected.meta} · cobra todo dia ${selected.day}` : selected.meta}. Toque de novo para voltar ao total.`
                : "Toque numa fatia ou num item da lista para ver o detalhe."}
            </p>
            {selected?.subId && (
              <button
                type="button"
                onClick={() => go(`/inscricao/${selected.subId}`)}
                className="t-strong inline-flex h-11 cursor-pointer items-center rounded-full bg-subtle px-[18px] text-text transition-transform duration-150 active:scale-[0.97] motion-reduce:active:scale-100"
              >
                Ver detalhe do {selected.name}
              </button>
            )}
          </Card>

          <Card className="flex flex-col p-3 pt-4" aria-labelledby="detalhes-titulo">
            <h2 id="detalhes-titulo" className="t-caps px-2 pb-2 text-text-2">
              Detalhes
            </h2>
            <ul className="flex flex-col">
              {items.map((i) => {
                const on = sel === i.key;
                const p = pct(i.value, total);
                return (
                  <li key={`${view}-${i.key}`}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(i.key)}
                      className={`flex w-full cursor-pointer flex-col gap-2 rounded-md px-2 py-2.5 text-left transition-colors duration-200 ${on ? "bg-subtle" : ""}`}
                    >
                      <span className="flex w-full items-center gap-2.5">
                        <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: i.color }} />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="t-strong text-text">{i.name}</span>
                          <span className="t-caption truncate text-text-2">
                            {p}% do mês · {i.meta}
                          </span>
                        </span>
                        <span className="t-number text-text tabular-nums">{money(i.value)}</span>
                      </span>
                      <span aria-hidden="true" className="block h-1 w-full overflow-hidden rounded-[3px] bg-subtle">
                        <motion.span
                          className="block h-full rounded-[3px]"
                          style={{ backgroundColor: i.color, transformOrigin: "left" }}
                          initial={reduce ? false : { scaleX: 0 }}
                          animate={{ scaleX: i.value / total }}
                          transition={reduce ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {trials > 0 && (
              <p className="t-caption px-2 pt-2 text-text-2">
                {trials === 1 ? "1 teste grátis fica" : `${trials} testes grátis ficam`} de fora até acabar.
              </p>
            )}
          </Card>

          <div className="flex gap-3">
            {[
              ["Por ano", money(total * 12), "se nada mudar"],
              ["Média", money(total / paid.length), "por inscrição"],
            ].map(([l, v, c]) => (
              <div key={l} className="flex flex-1 flex-col gap-0.5 rounded-lg border border-border-card bg-card p-4 shadow-card">
                <span className="t-caps text-text-2">{l}</span>
                <span className="t-number-lg text-text">{v}</span>
                <span className="t-caption text-text-2">{c}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Screen>
  );
}
