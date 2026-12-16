"use client";

import { Bell, ChevronRight, Coins, Moon, Wallet } from "lucide-react";
import { useState } from "react";
import { SettingsRow } from "@/components/ui/blocks";
import { Button, Card, Divider, Segmented, TextField, Toggle } from "@/components/ui/primitives";
import { brl, money, parseMoney } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Screen, Title } from "./shared";

export function Settings() {
  const { state, dispatch } = useStore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(money(state.budget));
  const [error, setError] = useState<string>();

  function saveBudget() {
    const v = parseMoney(draft);
    if (v === null || v <= 0) return setError("Informe um valor maior que zero, por exemplo 500,00.");
    dispatch({ type: "budget", value: v });
    setError(undefined);
    setEditing(false);
  }

  return (
    <Screen label="Ajustes" withNav>
      <Title>Ajustes</Title>

      <Card className="mt-1 px-4 py-1">
        <button
          type="button"
          aria-expanded={editing}
          onClick={() => setEditing((e) => !e)}
          className="w-full cursor-pointer text-left"
        >
          <SettingsRow
            icon={Wallet}
            title="Orçamento mensal"
            value={brl(state.budget)}
            trailing={
              <ChevronRight
                size={24}
                strokeWidth={1.75}
                aria-hidden="true"
                className={`shrink-0 text-text-2 transition-transform duration-200 ${editing ? "rotate-90" : ""}`}
              />
            }
          />
        </button>
        {editing && (
          <form
            className="flex flex-col gap-3 pb-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveBudget();
            }}
          >
            <TextField label="Valor do orçamento (R$)" inputMode="decimal" value={draft} onChange={(e) => setDraft(e.target.value)} error={error} autoFocus />
            <Button type="submit">Salvar orçamento</Button>
          </form>
        )}
        <Divider />
        <SettingsRow
          icon={Bell}
          title="Lembretes de cobrança"
          value={state.reminders ? "1 dia antes de cada cobrança" : "Desligados"}
          trailing={<Toggle checked={state.reminders} onChange={(on) => dispatch({ type: "reminders", on })} label="Lembretes de cobrança" />}
        />
        <Divider />
        <SettingsRow icon={Coins} title="Moeda" value="Real brasileiro (R$)" />
      </Card>

      <Card className="mt-1 flex flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-sm bg-subtle text-text">
            <Moon size={24} strokeWidth={1.75} />
          </span>
          <span className="t-strong text-text">Tema</span>
        </div>
        <Segmented
          label="Tema"
          showLabel={false}
          value={state.theme}
          onChange={(theme) => dispatch({ type: "theme", theme })}
          options={[
            { value: "light", label: "Claro" },
            { value: "dark", label: "Escuro" },
          ]}
        />
      </Card>
    </Screen>
  );
}
