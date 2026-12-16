"use client";

import { Bell, ChevronLeft, Gift, Minus, Plus, Users } from "lucide-react";
import { useState } from "react";
import { SettingsRow } from "@/components/ui/blocks";
import { Logo } from "@/components/ui/Logo";
import { Button, Checkbox, Divider, IconButton, Segmented, SelectField, TextField, Toggle } from "@/components/ui/primitives";
import {
  brl,
  CATEGORIES,
  equalShares,
  type Category,
  type Cycle,
  getService,
  money,
  OTHER_SERVICE_ID,
  PLAN_OTHER,
  reminderText,
  parseMoney,
  SERVICES,
  type Split,
  type Subscription,
} from "@/lib/data";
import { plural, t } from "@/lib/i18n";
import { useRouter, useStore } from "@/lib/store";
import { Screen, TopBar } from "./shared";

let seq = 0;

/** Fila de apps marcados em "Procurar no celular": um formulário por vez. */
export type FormQueue = { ids: string[]; index: number };

/** Adicionar (com `serviceId` vindo do catálogo) e Editar (com `id`). */
export function SubscriptionForm({
  id,
  serviceId: picked,
  presetName,
  queue,
}: {
  id?: string;
  serviceId?: string;
  presetName?: string;
  queue?: FormQueue;
}) {
  const { state, dispatch } = useStore();
  const { go, back } = useRouter();
  const editing = id ? state.subs.find((s) => s.id === id) : undefined;

  const start = getService(editing?.serviceId ?? picked ?? "");
  const startPlan = start ? (start.plans.length > 1 ? start.plans[1] : start.plans[0]) : undefined;
  const [serviceId, setServiceId] = useState(editing?.serviceId ?? start?.id ?? OTHER_SERVICE_ID);
  const [name, setName] = useState(editing && editing.serviceId === OTHER_SERVICE_ID ? editing.name : (presetName ?? ""));
  const [planId, setPlanId] = useState<string | null>(editing ? editing.planId : (startPlan?.id ?? null));
  const [price, setPrice] = useState(editing ? money(editing.price) : startPlan ? money(startPlan.price) : "");
  const [cycle, setCycle] = useState<Cycle>(editing?.cycle ?? "mensal");
  const [nextDate, setNextDate] = useState(editing?.nextDate ?? "2026-12-18");
  const [category, setCategory] = useState<Category>(editing?.category ?? start?.category ?? "Outros");
  const [reminder, setReminder] = useState(editing?.reminder ?? true);
  const [reminderDays, setReminderDays] = useState(editing?.reminderDays ?? 1);
  const [planLabel, setPlanLabel] = useState(editing?.planLabel ?? "");
  const [splitOn, setSplitOn] = useState(!!editing?.split);
  const [splitMode, setSplitMode] = useState<Split["mode"]>(editing?.split?.mode ?? "igual");
  const [people, setPeople] = useState(
    editing?.split?.people.map((p) => ({ ...p, draft: money(p.share) })) ?? [
      { id: "eu", name: t("Você"), share: 0, paid: true, draft: "" },
      { id: "p1", name: "", share: 0, paid: false, draft: "" },
    ],
  );
  const [trialOn, setTrialOn] = useState(!!editing?.trial);
  const [trialStart, setTrialStart] = useState(editing?.trial?.start ?? "2026-12-15");
  const [trialEnd, setTrialEnd] = useState(editing?.trial?.end ?? "2026-12-22");
  const trialDays = trialOn && trialStart && trialEnd ? Math.round((Date.parse(trialEnd) - Date.parse(trialStart)) / 86_400_000) : 0;
  const [errors, setErrors] = useState<Record<string, string>>({});

  const svc = getService(serviceId);

  function pickService(v: string) {
    setServiceId(v);
    const s = getService(v);
    if (s) {
      const p = s.plans.length > 1 ? s.plans[1] : s.plans[0];
      setPlanId(p.id);
      setPrice(money(p.price));
      setCategory(s.category);
    } else {
      setPlanId(null);
      setCategory("Outros");
    }
  }

  function pickPlan(v: string) {
    setPlanId(v);
    if (v === PLAN_OTHER) return;
    const p = svc?.plans.find((x) => x.id === v);
    if (p) setPrice(money(p.price));
  }

  const priceValue = parseMoney(price) ?? 0;
  const equal = equalShares(priceValue, people.length);
  const shares = splitMode === "igual" ? equal : people.map((p) => parseMoney(p.draft) ?? 0);
  const splitDiff = Math.round((priceValue - shares.reduce((a, b) => a + b, 0)) * 100) / 100;

  function setCount(n: number) {
    const k = Math.min(10, Math.max(2, n));
    setPeople((ps) =>
      k > ps.length
        ? [...ps, ...Array.from({ length: k - ps.length }, (_, i) => ({ id: `p${Date.now()}-${i}`, name: "", share: 0, paid: false, draft: "" }))]
        : ps.slice(0, k),
    );
  }
  const updatePerson = (i: number, patch: Partial<(typeof people)[number]>) => setPeople((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  function save() {
    const e: Record<string, string> = {};
    const value = parseMoney(price);
    if (value === null || value <= 0) e.price = t("Informe o valor da cobrança, por exemplo 44,90.");
    if (!svc && !name.trim()) e.name = t("Informe o nome do serviço.");
    if (svc && planId === PLAN_OTHER && !planLabel.trim()) e.planLabel = t("Informe o nome do plano.");
    if (!trialOn && !nextDate) e.date = t("Escolha a data da próxima cobrança.");
    if (trialOn && !trialStart) e.trialStart = t("Escolha quando o teste começou.");
    if (trialOn && (!trialEnd || trialDays <= 0)) e.trialEnd = t("O fim do teste precisa ser depois do início.");
    if (splitOn && splitMode === "diferente" && splitDiff !== 0)
      e.split = splitDiff > 0 ? t("Faltam {v} para fechar o valor.", { v: brl(splitDiff) }) : t("As partes passam {v} do valor.", { v: brl(-splitDiff) });
    setErrors(e);
    if (Object.keys(e).length) return;

    const sub: Subscription = {
      id: editing?.id ?? `${serviceId}-${++seq}`,
      serviceId,
      name: svc ? svc.name : name.trim(),
      planId: svc ? planId : null,
      planLabel: svc && planId === PLAN_OTHER ? planLabel.trim() : undefined,
      reminderDays,
      split: splitOn
        ? {
            mode: splitMode,
            people: people.map((p, i) => ({ id: p.id, name: i === 0 ? t("Você") : p.name.trim() || t("Pessoa {n}", { n: i + 1 }), share: shares[i], paid: i === 0 ? true : p.paid })),
          }
        : undefined,
      price: value!,
      cycle,
      // No teste grátis, a primeira cobrança é no dia em que o teste acaba.
      nextDate: trialOn ? trialEnd : nextDate,
      category,
      reminder,
      trial: trialOn ? { start: trialStart, end: trialEnd } : undefined,
    };
    if (editing) {
      dispatch({ type: "update", sub });
      back(`/inscricao/${sub.id}`);
    } else {
      dispatch({ type: "add", sub });
      const next = queue && queue.index + 1 < queue.ids.length ? queue.index + 1 : null;
      if (queue && next !== null) go(`/adicionar/fila/${next}/${queue.ids.join(",")}`);
      else go("/painel", "back");
    }
  }

  return (
    <Screen label={editing ? t("Editar {name}", { name: editing.name }) : t("Nova inscrição")}>
      <TopBar
        left={
          <IconButton
            icon={ChevronLeft}
            label={t("Voltar")}
            variant="ghost"
            onClick={() => back(editing ? `/inscricao/${editing.id}` : queue ? "/adicionar/prints" : "/adicionar")}
          />
        }
        title={editing ? t("Editar {name}", { name: editing.name }) : t("Nova inscrição")}
        right={
          queue && queue.ids.length > 1 ? (
            <span className="t-caption flex size-12 items-center justify-center text-text-2">
              <span className="sr-only">{t("Serviço")} </span>
              {t("{a} de {b}", { a: queue.index + 1, b: queue.ids.length })}
            </span>
          ) : undefined
        }
      />

      <form
        noValidate
        className="flex flex-col gap-4 pt-1"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {editing ? (
          <SelectField label={t("Serviço")} value={serviceId} onChange={(e) => pickService(e.target.value)} hint={t("Toque para trocar de serviço.")}>
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            <option value={OTHER_SERVICE_ID}>{t("Outro serviço")}</option>
          </SelectField>
        ) : (
          <div className="flex flex-col gap-2">
            <span className="t-strong text-text">{t("Serviço")}</span>
            <div className="flex min-h-16 items-center gap-3 rounded-md border border-border-card bg-card py-3 pl-3 pr-2">
              <Logo logo={svc?.logo ?? null} name={svc?.name ?? (name || t("Outro"))} size={40} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="t-strong truncate text-text">{svc?.name ?? t("Outro serviço")}</span>
                <span className="t-caption text-text-2">{svc ? t(svc.category) : t("Fora da lista")}</span>
              </span>
              {!queue && (
                <button
                  type="button"
                  onClick={() => back("/adicionar")}
                  aria-label={t("Trocar serviço")}
                  className="t-strong h-11 cursor-pointer rounded-full px-3 text-text"
                >
                  {t("Trocar")}
                </button>
              )}
            </div>
          </div>
        )}

        {svc ? (
          <>
            <SelectField
              label={t("Plano")}
              value={planId ?? ""}
              onChange={(e) => pickPlan(e.target.value)}
              hint={planId === PLAN_OTHER ? undefined : t("O valor do plano entra no campo abaixo.")}
            >
              {svc.plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {t(p.name)}
                </option>
              ))}
              <option value={PLAN_OTHER}>{t("Outro")}</option>
            </SelectField>
            {planId === PLAN_OTHER && (
              <TextField
                label={t("Nome do plano")}
                value={planLabel}
                onChange={(e) => setPlanLabel(e.target.value)}
                error={errors.planLabel}
                hint={t("Aparece no lugar do nome do plano.")}
                placeholder={t("Ex.: Família 4 telas")}
                autoComplete="off"
                autoFocus
              />
            )}
          </>
        ) : (
          <TextField
            label={t("Nome do serviço")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            hint={t("Como vai aparecer na sua lista.")}
            autoComplete="off"
          />
        )}

        <SettingsRow
          icon={Gift}
          title={t("Teste grátis")}
          value={trialOn ? t("Não cobra até o fim do teste") : t("Desligado")}
          trailing={<Toggle checked={trialOn} onChange={setTrialOn} label={t("Teste grátis")} />}
        />

        {trialOn && (
          <>
            <TextField
              label={t("Início do teste")}
              type="date"
              value={trialStart}
              onChange={(e) => setTrialStart(e.target.value)}
              error={errors.trialStart}
              hint={t("Quando você começou a usar.")}
            />
            <TextField
              label={t("Fim do teste")}
              type="date"
              value={trialEnd}
              onChange={(e) => setTrialEnd(e.target.value)}
              error={errors.trialEnd}
              hint={
                trialDays > 0
                  ? plural(trialDays, "1 dia de teste. A primeira cobrança é nesse dia.", "{n} dias de teste. A primeira cobrança é nesse dia.")
                  : t("A primeira cobrança é nesse dia.")
              }
            />
          </>
        )}

        <TextField
          label={trialOn ? t("Valor depois do teste") : t("Valor")}
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          error={errors.price}
          hint={
            trialOn
              ? t("Não entra no total do mês até o teste acabar.")
              : svc
                ? t("Quanto você paga por ciclo. Edite se for diferente.")
                : t("Quanto você paga por ciclo.")
          }
        />

        <Segmented
          label={t("Ciclo de cobrança")}
          value={cycle}
          onChange={setCycle}
          options={[
            { value: "mensal", label: t("Mensal") },
            { value: "anual", label: t("Anual") },
          ]}
        />

        {!trialOn && (
          <TextField
            label={t("Próxima cobrança")}
            type="date"
            value={nextDate}
            onChange={(e) => setNextDate(e.target.value)}
            error={errors.date}
            hint={t("Usada no Calendário e nos lembretes.")}
          />
        )}

        <SelectField
          label={t("Categoria")}
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          hint={t("Ajuda a filtrar suas inscrições.")}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(c)}
            </option>
          ))}
        </SelectField>

        <div className="rounded-xl border border-border-card bg-card px-4 shadow-card">
          <SettingsRow
            icon={Bell}
            title={trialOn ? t("Aviso antes do fim do teste") : t("Lembrete de cobrança")}
            value={reminder ? reminderText(reminderDays) : t("Desligado")}
            trailing={<Toggle checked={reminder} onChange={setReminder} label={trialOn ? t("Aviso antes do fim do teste") : t("Lembrete de cobrança")} />}
          />
          {reminder && (
            <>
              <Divider />
              <Stepper
                label={t("Avisar quantos dias antes")}
                value={reminderDays}
                min={0}
                max={30}
                onChange={setReminderDays}
                valueText={reminderText(reminderDays)}
              />
              <div role="group" aria-label={t("Atalhos de dias")} className="flex flex-wrap gap-2 pb-4">
                {[0, 1, 3, 7].map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={reminderDays === d}
                    onClick={() => setReminderDays(d)}
                    className={`t-caption h-11 cursor-pointer rounded-full px-4 font-medium transition-colors ${
                      reminderDays === d ? "bg-action text-on-action" : "bg-subtle text-text"
                    }`}
                  >
                    {d === 0 ? t("No dia") : plural(d, "1 dia", "{n} dias")}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="rounded-xl border border-border-card bg-card px-4 shadow-card">
          <SettingsRow
            icon={Users}
            title={t("Dividir o pagamento")}
            value={t("Para planos compartilhados")}
            trailing={<Toggle checked={splitOn} onChange={setSplitOn} label={t("Dividir o pagamento")} />}
          />
          {splitOn && (
            <div className="flex flex-col pb-4">
              <Divider />
              <Stepper label={t("Pessoas, com você")} value={people.length} min={2} max={10} onChange={setCount} />
              <Segmented
                label={t("Como dividir")}
                showLabel={false}
                value={splitMode}
                onChange={(m) => {
                  setSplitMode(m);
                  if (m === "diferente") setPeople((ps) => ps.map((p, i) => ({ ...p, draft: money(equal[i]) })));
                }}
                options={[
                  { value: "igual", label: t("Partes iguais") },
                  { value: "diferente", label: t("Valores diferentes") },
                ]}
              />
              <ul className="pt-2">
                {people.map((p, i) => (
                  <li key={p.id}>
                    {i > 0 && <Divider />}
                    <div className="flex items-center gap-3 py-2.5">
                      <span
                        aria-hidden="true"
                        className={`t-caption flex size-9 shrink-0 items-center justify-center rounded-full font-semibold ${i === 0 ? "bg-action text-on-action" : "bg-subtle text-text"}`}
                      >
                        {i === 0 ? t("Você").slice(0, 2).toUpperCase() : (p.name.trim().slice(0, 2) || String(i + 1)).toUpperCase()}
                      </span>
                      {i === 0 ? (
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="t-strong text-text">{t("Você")}</span>
                          <span className="t-caption text-text-2">{t("Sua parte")}</span>
                        </span>
                      ) : (
                        <input
                          aria-label={t("Nome da pessoa {n}", { n: i + 1 })}
                          placeholder={t("Nome")}
                          value={p.name}
                          onChange={(e) => updatePerson(i, { name: e.target.value })}
                          className="field t-body h-11 min-w-0 flex-1 rounded-sm border border-divider bg-card px-3 text-[16px] text-text outline-none placeholder:text-text-2"
                        />
                      )}
                      {splitMode === "igual" ? (
                        <span className="t-number w-16 text-right text-text">{money(equal[i])}</span>
                      ) : (
                        <input
                          aria-label={t("Valor de {name}", { name: i === 0 ? t("Você") : p.name || t("Pessoa {n}", { n: i + 1 }) })}
                          inputMode="decimal"
                          value={p.draft}
                          onChange={(e) => updatePerson(i, { draft: e.target.value })}
                          className="field t-number h-11 w-20 rounded-sm border border-divider bg-card px-2 text-right text-[16px] text-text outline-none"
                        />
                      )}
                      {i === 0 ? (
                        <span className="size-6 shrink-0" aria-hidden="true" />
                      ) : (
                        <Checkbox
                          aria-label={t("{name} já pagou", { name: p.name || t("Pessoa {n}", { n: i + 1 }) })}
                          checked={p.paid}
                          onChange={(e) => updatePerson(i, { paid: e.target.checked })}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {people.length < 10 && (
                <button type="button" onClick={() => setCount(people.length + 1)} className="t-strong flex h-11 cursor-pointer items-center gap-2 self-start rounded-full text-text">
                  <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                  {t("Adicionar pessoa")}
                </button>
              )}
              {errors.split && (
                <p role="alert" className="t-caption pt-1 text-danger">
                  {errors.split}
                </p>
              )}
              <div className="mt-2 flex items-center justify-between rounded-md bg-subtle px-3.5 py-3">
                <span className="flex flex-col">
                  <span className="t-caption text-text-2">{cycle === "anual" ? t("Sua parte por ano") : t("Sua parte por mês")}</span>
                  <span className="t-caption text-text-2">{t("Entra no seu total do Painel")}</span>
                </span>
                <span className="t-number-lg text-text">{brl(shares[0] ?? 0)}</span>
              </div>
            </div>
          )}
        </div>

        <Button type="submit">
          {editing ? t("Salvar alterações") : queue && queue.index + 1 < queue.ids.length ? t("Salvar e ir para o próximo") : t("Salvar inscrição")}
        </Button>
      </form>
    </Screen>
  );
}

/** − valor + para números pequenos (dias, pessoas). */
function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  valueText,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  valueText?: string;
}) {
  return (
    <div className="flex min-h-16 items-center justify-between gap-3 py-2">
      <span className="t-body text-text">{label}</span>
      <div className="flex items-center gap-3">
        <IconButton
          icon={Minus}
          label={t("Diminuir")}
          variant="ghost"
          className="size-11 bg-subtle disabled:opacity-40"
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        />
        <span className="t-number w-6 text-center text-text" aria-live="polite" aria-label={valueText ? `${label}: ${valueText}` : `${label}: ${value}`}>
          {value}
        </span>
        <IconButton icon={Plus} label={t("Aumentar")} variant="ghost" className="size-11 bg-subtle" disabled={value >= max} onClick={() => onChange(value + 1)} />
      </div>
    </div>
  );
}
