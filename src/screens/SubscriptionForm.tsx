"use client";

import { Bell, ChevronLeft, X } from "lucide-react";
import { useState } from "react";
import { SettingsRow } from "@/components/ui/blocks";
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

/** Adicionar (sem `id`) e Editar (com `id`). */
export function SubscriptionForm({ id }: { id?: string }) {
  const { state, dispatch } = useStore();
  const { go, back } = useRouter();
  const editing = id ? state.subs.find((s) => s.id === id) : undefined;

  const first = SERVICES[0];
  const [serviceId, setServiceId] = useState(editing?.serviceId ?? first.id);
  const [name, setName] = useState(editing && editing.serviceId === OTHER_SERVICE_ID ? editing.name : "");
  const [planId, setPlanId] = useState<string | null>(editing ? editing.planId : (first.plans[1] ?? first.plans[0]).id);
  const [price, setPrice] = useState(money(editing?.price ?? (first.plans[1] ?? first.plans[0]).price));
  const [cycle, setCycle] = useState<Cycle>(editing?.cycle ?? "mensal");
  const [nextDate, setNextDate] = useState(editing?.nextDate ?? "2026-12-18");
  const [category, setCategory] = useState<Category>(editing?.category ?? first.category);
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
          editing ? (
            <IconButton icon={ChevronLeft} label="Voltar" onClick={() => back(`/inscricao/${editing.id}`)} />
          ) : (
            <IconButton icon={X} label="Fechar" onClick={() => back("/painel")} />
          )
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
        <SelectField label="Serviço" value={serviceId} onChange={(e) => pickService(e.target.value)}>
          {SERVICES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
          <option value={OTHER_SERVICE_ID}>Outro serviço</option>
        </SelectField>

        {svc ? (
          <SelectField label="Plano" value={planId ?? ""} onChange={(e) => pickPlan(e.target.value)}>
            {svc.plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
        ) : (
          <TextField label="Nome do serviço" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="off" />
        )}

        <TextField
          label="Valor (R$)"
          inputMode="decimal"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          error={errors.price}
          hint={svc ? "Preço de referência do plano. Edite se o seu for diferente." : undefined}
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

        <TextField label="Próxima cobrança" type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} error={errors.date} />

        <SelectField label="Categoria" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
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
