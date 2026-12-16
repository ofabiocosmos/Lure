"use client";

import { Bell, ChevronLeft } from "lucide-react";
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

/** Adicionar (com `serviceId` vindo do catálogo) e Editar (com `id`). */
export function SubscriptionForm({ id, serviceId: picked, presetName }: { id?: string; serviceId?: string; presetName?: string }) {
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
    if (!nextDate) e.date = "Escolha a data da próxima cobrança.";
    setErrors(e);
    if (Object.keys(e).length) return;

    const sub: Subscription = {
      id: editing?.id ?? `${serviceId}-${++seq}`,
      serviceId,
      name: svc ? svc.name : name.trim(),
      planId: svc ? planId : null,
      price: value!,
      cycle,
      nextDate,
      category,
      reminder,
    };
    if (editing) {
      dispatch({ type: "update", sub });
      back(`/inscricao/${sub.id}`);
    } else {
      dispatch({ type: "add", sub });
      go("/painel", "back");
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
            onClick={() => back(editing ? `/inscricao/${editing.id}` : "/adicionar")}
          />
        }
        title={editing ? `Editar ${editing.name}` : "Nova inscrição"}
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
              <button
                type="button"
                onClick={() => back("/adicionar")}
                aria-label="Trocar serviço"
                className="t-strong h-11 cursor-pointer rounded-full px-3 text-text"
              >
                Trocar
              </button>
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

        <TextField
          label="Valor"
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          error={errors.price}
          hint={svc ? "Quanto você paga por ciclo. Edite se for diferente." : "Quanto você paga por ciclo."}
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

        <TextField
          label="Próxima cobrança"
          type="date"
          value={nextDate}
          onChange={(e) => setNextDate(e.target.value)}
          error={errors.date}
          hint="Usada no Calendário e nos lembretes."
        />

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
          title="Lembrete de cobrança"
          value="1 dia antes"
          trailing={<Toggle checked={reminder} onChange={setReminder} label="Lembrete de cobrança" />}
        />

        <Button type="submit">{editing ? "Salvar alterações" : "Salvar inscrição"}</Button>
      </form>
    </Screen>
  );
}
