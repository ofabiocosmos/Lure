"use client";

import { Bell, ChevronLeft, Gift } from "lucide-react";
import { useState } from "react";
import { SettingsRow } from "@/components/ui/blocks";
import { Logo } from "@/components/ui/Logo";
import { Button, IconButton, Segmented, SelectField, TextField, Toggle } from "@/components/ui/primitives";
import {
  CATEGORIES,
  type Category,
  type Cycle,
  getService,
  money,
  OTHER_SERVICE_ID,
  parseMoney,
  SERVICES,
  type Subscription,
} from "@/lib/data";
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
    const p = svc?.plans.find((x) => x.id === v);
    if (p) setPrice(money(p.price));
  }

  function save() {
    const e: Record<string, string> = {};
    const value = parseMoney(price);
    if (value === null || value <= 0) e.price = "Informe o valor da cobrança, por exemplo 44,90.";
    if (!svc && !name.trim()) e.name = "Informe o nome do serviço.";
    if (!trialOn && !nextDate) e.date = "Escolha a data da próxima cobrança.";
    if (trialOn && !trialStart) e.trialStart = "Escolha quando o teste começou.";
    if (trialOn && (!trialEnd || trialDays <= 0)) e.trialEnd = "O fim do teste precisa ser depois do início.";
    setErrors(e);
    if (Object.keys(e).length) return;

    const sub: Subscription = {
      id: editing?.id ?? `${serviceId}-${++seq}`,
      serviceId,
      name: svc ? svc.name : name.trim(),
      planId: svc ? planId : null,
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
    <Screen label={editing ? `Editar ${editing.name}` : "Nova inscrição"}>
      <TopBar
        left={
          <IconButton
            icon={ChevronLeft}
            label="Voltar"
            variant="ghost"
            onClick={() => back(editing ? `/inscricao/${editing.id}` : queue ? "/adicionar/celular" : "/adicionar")}
          />
        }
        title={editing ? `Editar ${editing.name}` : "Nova inscrição"}
        right={
          queue && queue.ids.length > 1 ? (
            <span className="t-caption flex size-12 items-center justify-center text-text-2">
              <span className="sr-only">Serviço </span>
              {queue.index + 1} de {queue.ids.length}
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
          <SelectField label="Serviço" value={serviceId} onChange={(e) => pickService(e.target.value)} hint="Toque para trocar de serviço.">
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            <option value={OTHER_SERVICE_ID}>Outro serviço</option>
          </SelectField>
        ) : (
          <div className="flex flex-col gap-2">
            <span className="t-strong text-text">Serviço</span>
            <div className="flex min-h-16 items-center gap-3 rounded-md border border-border-card bg-card py-3 pl-3 pr-2">
              <Logo logo={svc?.logo ?? null} name={svc?.name ?? (name || "Outro")} size={40} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="t-strong truncate text-text">{svc?.name ?? "Outro serviço"}</span>
                <span className="t-caption text-text-2">{svc?.category ?? "Fora da lista"}</span>
              </span>
              {!queue && (
                <button
                  type="button"
                  onClick={() => back("/adicionar")}
                  aria-label="Trocar serviço"
                  className="t-strong h-11 cursor-pointer rounded-full px-3 text-text"
                >
                  Trocar
                </button>
              )}
            </div>
          </div>
        )}

        {svc ? (
          <SelectField
            label="Plano"
            value={planId ?? ""}
            onChange={(e) => pickPlan(e.target.value)}
            hint="O valor de referência do plano entra no campo abaixo."
          >
            {svc.plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
        ) : (
          <TextField
            label="Nome do serviço"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            hint="Como vai aparecer na sua lista."
            autoComplete="off"
          />
        )}

        <SettingsRow
          icon={Gift}
          title="Teste grátis"
          value={trialOn ? "Não cobra até o fim do teste" : "Desligado"}
          trailing={<Toggle checked={trialOn} onChange={setTrialOn} label="Teste grátis" />}
        />

        {trialOn && (
          <>
            <TextField
              label="Início do teste"
              type="date"
              value={trialStart}
              onChange={(e) => setTrialStart(e.target.value)}
              error={errors.trialStart}
              hint="Quando você começou a usar."
            />
            <TextField
              label="Fim do teste"
              type="date"
              value={trialEnd}
              onChange={(e) => setTrialEnd(e.target.value)}
              error={errors.trialEnd}
              hint={
                trialDays > 0
                  ? `${trialDays} ${trialDays === 1 ? "dia" : "dias"} de teste. A primeira cobrança é nesse dia.`
                  : "A primeira cobrança é nesse dia."
              }
            />
          </>
        )}

        <TextField
          label={trialOn ? "Valor depois do teste" : "Valor"}
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          error={errors.price}
          hint={
            trialOn
              ? "Não entra no total do mês até o teste acabar."
              : svc
                ? "Quanto você paga por ciclo. Edite se for diferente."
                : "Quanto você paga por ciclo."
          }
        />

        <Segmented
          label="Ciclo de cobrança"
          value={cycle}
          onChange={setCycle}
          options={[
            { value: "mensal", label: "Mensal" },
            { value: "anual", label: "Anual" },
          ]}
        />

        {!trialOn && (
          <TextField
            label="Próxima cobrança"
            type="date"
            value={nextDate}
            onChange={(e) => setNextDate(e.target.value)}
            error={errors.date}
            hint="Usada no Calendário e nos lembretes."
          />
        )}

        <SelectField
          label="Categoria"
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          hint="Ajuda a filtrar suas inscrições."
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectField>

        <SettingsRow
          icon={Bell}
          title={trialOn ? "Aviso antes do fim do teste" : "Lembrete de cobrança"}
          value={trialOn ? "2 dias antes" : "1 dia antes"}
          trailing={<Toggle checked={reminder} onChange={setReminder} label={trialOn ? "Aviso antes do fim do teste" : "Lembrete de cobrança"} />}
        />

        <Button type="submit">
          {editing ? "Salvar alterações" : queue && queue.index + 1 < queue.ids.length ? "Salvar e ir para o próximo" : "Salvar inscrição"}
        </Button>
      </form>
    </Screen>
  );
}
