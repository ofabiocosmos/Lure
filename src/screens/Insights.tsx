"use client";

import { ChevronLeft } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { DiagonalArt } from "@/components/ui/details";
import { Card, Divider, IconButton, Segmented } from "@/components/ui/primitives";
import {
  brl,
  cap,
  CATEGORIES,
  type Category,
  getService,
  inTrial,
  money,
  monthName,
  monthShort,
  monthlyValue,
  myPrice,
  NEW_THIS_MONTH,
  parseDate,
  PLAN_NOTE,
  planName,
  PRICE_HISTORY,
  priceOn,
  projection,
  serviceColor,
  type Subscription,
  TODAY,
} from "@/lib/data";
import { plural, t } from "@/lib/i18n";
import { useRouter, useStore } from "@/lib/store";
import { Screen, TopBar } from "./shared";

type View = "servico" | "categoria";
type Item = { key: string; name: string; value: number; color: string; subId?: string };

/* ---------- Anel: o gráfico tem a forma da marca (anel aberto de 315°, com o ponto) ---------- */
const SIZE = 240;
const THICK = 26;
const R = (SIZE - THICK) / 2 - 10; // folga para a parte selecionada engrossar e para o ponto
const C = SIZE / 2;
const START = -Math.PI / 4; // começa no alto, à direita (onde fica o ponto na marca)
const SPAN = (Math.PI * 7) / 4; // 315°: a abertura do anel fica entre 12h e 1h30
const REST = START - (2 * Math.PI - SPAN) / 2; // ponto parado no meio da abertura
const GAP = 0.04;
const INNER = Math.floor(2 * (R - (THICK + 8) / 2) * 0.8);

const pt = (a: number) => [C + R * Math.cos(a), C + R * Math.sin(a)] as const;
function arc(a0: number, a1: number) {
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  return `M${x0} ${y0}A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
}
const pct = (v: number, tot: number) => (tot > 0 ? Math.round((v / tot) * 100) : 0);
const signed = (v: number) => `${v >= 0 ? "+" : "−"}${money(Math.abs(v))}`;

/** Insights: projeção, distribuição (no formato do Anel), histórico de preços, comparações e custo-benefício. */
export function Insights() {
  const { state } = useStore();
  const { go, back } = useRouter();
  const [view, setView] = useState<View>("servico");
  const [sel, setSel] = useState<string | null>(null);

  const paid = state.subs.filter((s) => !inTrial(s));
  const trials = state.subs.length - paid.length;
  const total = Math.round(paid.reduce((tot, s) => tot + monthlyValue(s), 0) * 100) / 100;

  const items: Item[] =
    view === "servico"
      ? paid.map((s) => ({ key: s.id, name: s.name, value: monthlyValue(s), color: serviceColor(s.serviceId), subId: s.id }))
      : CATEGORIES.map((c: Category, i) => ({
          key: c,
          name: t(c),
          value: paid.filter((s) => s.category === c).reduce((tot, s) => tot + monthlyValue(s), 0),
          color: `var(--cat-${i + 1})`,
        })).filter((i) => i.value > 0);
  items.sort((a, b) => b.value - a.value);

  return (
    <Screen label={t("Insights")}>
      <TopBar left={<IconButton icon={ChevronLeft} label={t("Voltar")} onClick={() => back("/painel")} />} title={t("Insights")} />

      {paid.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-5 py-8 text-center">
          <DiagonalArt />
          <p className="t-strong text-text">{t("Nada para analisar ainda")}</p>
          <p className="t-caption text-text-2">{t("Os Insights aparecem quando houver inscrições pagas. Testes grátis entram depois do fim.")}</p>
        </Card>
      ) : (
        <>
          <Segmented
            label={t("Agrupar por")}
            showLabel={false}
            value={view}
            onChange={(v) => {
              setView(v);
              setSel(null);
            }}
            options={[
              { value: "servico", label: t("Por serviço") },
              { value: "categoria", label: t("Por categoria") },
            ]}
          />
          <ProjectionCard subs={state.subs} />
          <Distribution items={items} total={total} budget={state.budget} sel={sel} setSel={setSel} trials={trials} onOpen={(id) => go(`/inscricao/${id}`)} />
          <HistoryCard subs={paid} />
          <Comparisons subs={paid} total={total} budget={state.budget} />
          <ValueCard subs={paid} />
        </>
      )}
    </Screen>
  );
}

/* ---------- Projeção ---------- */

function ProjectionCard({ subs }: { subs: Subscription[] }) {
  const months = projection(subs, 12);
  const sum = months.reduce((tot, m) => tot + m.value, 0);
  const shown = months.slice(0, 6);
  const now = subs.filter((s) => !inTrial(s)).reduce((tot, s) => tot + myPrice(s), 0);
  // Reajustes já anunciados que mudam o valor de um mês para o outro.
  const raises = shown.flatMap((m, k) => {
    const prevDate = k === 0 ? TODAY : new Date(shown[k - 1].year, shown[k - 1].month, 28);
    return subs
      .filter((s) => s.cycle === "mensal")
      .map((s) => ({ s, d: priceOn(s, new Date(m.year, m.month, 28)) - priceOn(s, prevDate), m }))
      .filter((x) => x.d > 0.004);
  });
  const raised = new Set(raises.map((r) => `${r.m.year}-${r.m.month}`));
  const max = Math.max(...shown.map((m) => m.value));
  const min = Math.min(...shown.map((m) => m.value), now);
  const first = raises[0];

  return (
    <Card className="flex flex-col gap-2 p-5" aria-labelledby="proj">
      <h2 id="proj" className="t-caps text-text-2">
        {t("Projeção")}
      </h2>
      <p className="flex items-baseline gap-1 text-text">
        <span className="t-strong text-text-2">R$</span>
        <span className="t-number-lg text-[32px] leading-10">{money(sum)}</span>
      </p>
      <p className="t-caption text-text-2">
        {t("nos próximos 12 meses, se nada mudar.")}
        {first && ` ${t("Já conta o reajuste de {name} em {m} ({v}/mês).", { name: first.s.name, m: monthName(first.m.month), v: signed(first.d) })}`}
      </p>
      <div
        role="img"
        aria-label={shown.map((m) => `${monthName(m.month)}: ${brl(m.value)}`).join("; ")}
        className="flex h-[120px] items-end gap-2 pt-3"
      >
        {shown.map((m, i) => {
          const up = raised.has(`${m.year}-${m.month}`);
          const h = 28 + (max > min ? ((m.value - min) / (max - min)) * 64 : 32);
          return (
            <div key={`${m.year}-${m.month}`} className="flex flex-1 flex-col items-center gap-1.5">
              <motion.span
                aria-hidden="true"
                className={`w-full origin-bottom rounded-[6px] ${up ? "bg-action" : i === 0 ? "bg-text" : "bg-subtle"}`}
                style={{ height: h }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 28, delay: i * 0.04 }}
              />
              <span aria-hidden="true" className={`t-caption ${up ? "font-semibold text-text" : "text-text-2"}`}>
                {monthShort(m.month)}
              </span>
            </div>
          );
        })}
      </div>
      <p className="t-caption text-text-2">
        {first
          ? t("{m} sobe {v} por causa do reajuste de {name}.", { m: cap(monthName(first.m.month)), v: money(first.d), name: first.s.name })
          : t("Sem reajustes anunciados nos próximos meses.")}
      </p>
    </Card>
  );
}

/* ---------- Distribuição no formato do Anel ---------- */

function Distribution({
  items,
  total,
  budget,
  sel,
  setSel,
  trials,
  onOpen,
}: {
  items: Item[];
  total: number;
  budget: number;
  sel: string | null;
  setSel: (f: (k: string | null) => string | null) => void;
  trials: number;
  onOpen: (id: string) => void;
}) {
  const reduce = useReducedMotion();
  const pad = items.length > 1 ? GAP / 2 : 0;
  const slices = items.map((it, n) => {
    const before = items.slice(0, n).reduce((tot, x) => tot + x.value, 0);
    const a0 = START + (SPAN * before) / total;
    const a1 = a0 + (SPAN * it.value) / total;
    return { ...it, a0: a0 + pad, a1: a1 - pad };
  });
  const selected = slices.find((s) => s.key === sel) ?? null;

  // O ponto da marca desliza pelo anel até o meio da parte escolhida.
  const angle = useMotionValue(REST);
  const cx = useTransform(angle, (a) => C + R * Math.cos(a));
  const cy = useTransform(angle, (a) => C + R * Math.sin(a));
  const target = selected ? (selected.a0 + selected.a1) / 2 : REST;
  useEffect(() => {
    const c = animate(angle, target, reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 22 });
    return () => c.stop();
  }, [target, reduce, angle]);

  const toggle = (key: string) => setSel((k) => (k === key ? null : key));
  const month = `${cap(monthName(TODAY.getMonth()))} ${TODAY.getFullYear()}`;

  return (
    <Card className="flex flex-col gap-3 p-5" aria-labelledby="dist">
      <div className="flex items-baseline justify-between">
        <h2 id="dist" className="t-caps text-text-2">
          {t("Distribuição")}
        </h2>
        <span className="t-caption text-text-2">{month}</span>
      </div>

      <div className="relative mx-auto" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
          {slices.map((s, i) => {
            const on = sel === s.key;
            const dim = sel !== null && !on;
            return (
              <motion.path
                key={s.key}
                d={arc(s.a0, s.a1)}
                fill="none"
                stroke={s.color}
                strokeLinecap="butt"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1, strokeWidth: on ? THICK + 8 : THICK, opacity: dim ? 0.3 : 1 }}
                transition={{ pathLength: { duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }, default: { type: "spring", stiffness: 400, damping: 32 } }}
                className="cursor-pointer"
                style={{ pointerEvents: "stroke" }}
                onClick={() => toggle(s.key)}
              />
            );
          })}
          <motion.circle cx={cx} cy={cy} r={THICK * 0.55} fill="var(--accent)" stroke="var(--card)" strokeWidth={3} />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-live="polite">
          <div className="flex flex-col items-center text-center" style={{ width: INNER }}>
            {selected ? (
              <>
                <span className="t-caps w-full truncate text-text-2">{selected.name}</span>
                <span className="t-number-lg text-[30px] leading-9 text-text">{money(selected.value)}</span>
                <span className="t-caption text-text-2">{t("{p}% do mês", { p: pct(selected.value, total) })}</span>
              </>
            ) : (
              <>
                <span className="t-caps text-text-2">{t("Total do mês")}</span>
                <span className="t-number-lg text-[30px] leading-9 text-text">{money(total)}</span>
                {budget > 0 && <span className="t-caption w-full truncate text-text-2">{t("{p}% de {v}", { p: pct(total, budget), v: brl(budget) })}</span>}
              </>
            )}
          </div>
        </div>
      </div>

      <p className="t-caption text-center text-text-2">
        {selected?.subId ? (
          <button type="button" onClick={() => onOpen(selected.subId!)} className="t-strong h-11 cursor-pointer rounded-full px-3 text-text underline underline-offset-4">
            {t("Abrir {name}", { name: selected.name })}
          </button>
        ) : (
          t("Toque numa parte do anel ou num item da lista.")
        )}
      </p>

      <ul>
        {slices.map((s) => (
          <li key={s.key}>
            <button
              type="button"
              aria-pressed={sel === s.key}
              onClick={() => toggle(s.key)}
              className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-sm px-1 text-left transition-opacity ${sel && sel !== s.key ? "opacity-50" : ""}`}
            >
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="t-body min-w-0 flex-1 truncate text-text">{s.name}</span>
              <span className="t-caption w-10 text-right text-text-2">{pct(s.value, total)}%</span>
              <span className="t-number w-20 text-right text-text">{money(s.value)}</span>
            </button>
          </li>
        ))}
      </ul>
      {trials > 0 && <p className="t-caption text-text-2">{plural(trials, "1 teste grátis fica fora até acabar.", "{n} testes grátis ficam fora até acabarem.")}</p>}
    </Card>
  );
}

/* ---------- Histórico de preços ---------- */

function Spark({ prices }: { prices: number[] }) {
  const w = 64;
  const h = 24;
  if (prices.length < 2) return <svg width={w} height={h} aria-hidden="true"><line x1={2} x2={w - 2} y1={h / 2} y2={h / 2} stroke="var(--text-2)" strokeWidth={1.5} /></svg>;
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const y = (v: number) => h - 3 - ((v - lo) / (hi - lo || 1)) * (h - 6);
  const step = (w - 4) / prices.length;
  // Degraus: o preço fica igual até o reajuste.
  let d = `M2 ${y(prices[0])}`;
  prices.forEach((p, i) => {
    if (i > 0) d += `V${y(p)}`;
    d += `H${2 + step * (i + 1)}`;
  });
  return (
    <svg width={w} height={h} aria-hidden="true">
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth={1.75} strokeLinejoin="round" />
    </svg>
  );
}

function HistoryCard({ subs }: { subs: Subscription[] }) {
  const rows = subs
    .map((s) => ({ s, hist: PRICE_HISTORY[`${s.serviceId}:${s.planId}`] }))
    .filter((r) => r.hist)
    .slice(0, 5);
  if (!rows.length) return null;
  return (
    <Card className="px-5 pb-2 pt-5" aria-labelledby="hist">
      <h2 id="hist" className="t-caps text-text-2">
        {t("Histórico de preços")}
      </h2>
      <ul>
        {rows.map(({ s, hist }, i) => {
          const prices = hist.map((h) => h.price);
          const first = hist[0];
          const last = hist[hist.length - 1];
          const months = (parseDate(last.from).getFullYear() - parseDate(first.from).getFullYear()) * 12 + parseDate(last.from).getMonth() - parseDate(first.from).getMonth();
          const years = Math.round(months / 12);
          const change = pct(last.price - first.price, first.price);
          const when = years >= 1 ? plural(years, "em 1 ano", "em {n} anos") : plural(months, "em 1 mês", "em {n} meses");
          return (
            <li key={s.id}>
              {i > 0 && <Divider />}
              <div className="flex items-center gap-3 py-3">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="t-strong text-text">{s.name}</span>
                  <span className="t-caption text-text-2">{prices.map(money).join(" → ")}</span>
                </span>
                <Spark prices={prices} />
                <span className={`t-caption w-[84px] text-right ${hist.length > 1 ? "font-semibold text-text" : "text-text-2"}`}>
                  {hist.length > 1 ? `+${change}% ${when}` : t("sem mudança")}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ---------- Comparações ---------- */

function Comparisons({ subs, total, budget }: { subs: Subscription[]; total: number; budget: number }) {
  const added = subs.filter((s) => NEW_THIS_MONTH.includes(s.id));
  const before = total - added.reduce((tot, s) => tot + monthlyValue(s), 0);
  const diff = total - before;
  const prev = (TODAY.getMonth() + 11) % 12;
  const avg = total / subs.length;
  const used = pct(total, budget);
  const rows: [string, string, string][] = [
    [
      `${cap(monthName(prev))} → ${monthName(TODAY.getMonth())}`,
      added.length
        ? `${before > 0 ? `+${pct(diff, before)}%` : ""} · ${plural(added.length, "entrou {names}", "entraram {names}", { names: added.map((s) => s.name).join(", ") })}`
        : t("sem inscrições novas"),
      signed(diff),
    ],
    [t("Média por inscrição"), t("por mês"), money(avg)],
    ...(budget > 0
      ? [[t("Orçamento"), total <= budget ? t("sobram {v} este mês", { v: money(budget - total) }) : t("passou {v} este mês", { v: money(total - budget) }), `${used}%`] as [string, string, string]]
      : []),
  ];
  return (
    <Card className="px-5 pb-2 pt-5" aria-labelledby="comp">
      <h2 id="comp" className="t-caps text-text-2">
        {t("Comparações")}
      </h2>
      <ul>
        {rows.map(([title, meta, value], i) => (
          <li key={title}>
            {i > 0 && <Divider />}
            <div className="flex items-center gap-3 py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="t-strong text-text">{title}</span>
                <span className="t-caption text-text-2">{meta}</span>
              </span>
              <span className="t-number-lg text-[20px] text-text">{value}</span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------- Custo-benefício ---------- */

function ValueCard({ subs }: { subs: Subscription[] }) {
  const perDay = [...subs].map((s) => ({ s, v: monthlyValue(s) / 30 })).sort((a, b) => b.v - a.v).slice(0, 4);
  const savings = subs
    .map((s) => {
      const svc = getService(s.serviceId);
      const current = svc?.plans.find((p) => p.id === s.planId);
      if (!svc || !current || s.cycle !== "mensal") return null;
      const cheaper = svc.plans.filter((p) => p.price < current.price).sort((a, b) => a.price - b.price)[0];
      if (!cheaper) return null;
      const save = (current.price - cheaper.price) * (myPrice(s) / s.price);
      return { s, plan: cheaper, save, note: PLAN_NOTE[`${s.serviceId}:${cheaper.id}`] };
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((a, b) => b.save - a.save)
    .slice(0, 3);

  return (
    <Card className="px-5 pb-2 pt-5" aria-labelledby="cb">
      <h2 id="cb" className="t-caps text-text-2">
        {t("Custo-benefício")}
      </h2>
      <h3 className="t-strong pt-3 text-text">{t("Quanto cada uma custa por dia")}</h3>
      <ul className="pb-2 pt-1">
        {perDay.map(({ s, v }) => (
          <li key={s.id} className="flex min-h-9 items-center justify-between">
            <span className="t-body text-text">{s.name}</span>
            <span className="t-number text-text">{t("{v}/dia", { v: money(v) })}</span>
          </li>
        ))}
      </ul>
      {savings.length > 0 && (
        <>
          <Divider />
          <h3 className="t-strong pt-3 text-text">{t("Dá para economizar")}</h3>
          <ul className="pb-1">
            {savings.map(({ s, plan, save, note }) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="t-body text-text">{t("{name}: plano {p}", { name: s.name, p: t(plan.name) })}</span>
                  {note && <span className="t-caption text-text-2">{t(note)}</span>}
                  {!note && planName(s) && <span className="t-caption text-text-2">{t("Hoje: plano {p}", { p: planName(s)! })}</span>}
                </span>
                <span className="t-number shrink-0 text-text">{t("−{v}/mês", { v: money(save) })}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
