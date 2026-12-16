"use client";

import { Bell, ChevronRight, Coins, Moon, Newspaper, Tag, TrendingUp, Wallet } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { BudgetSheet } from "@/components/ui/BudgetSheet";
import { SettingsRow } from "@/components/ui/blocks";
import { Card, Divider, Segmented, Toggle } from "@/components/ui/primitives";
import { brl, monthlyTotal } from "@/lib/data";
import { t } from "@/lib/i18n";
import { useRouter, useStore } from "@/lib/store";
import { Avatar } from "./Profile";
import { Screen, Title } from "./shared";

export function Settings() {
  const { state, dispatch } = useStore();
  const { go } = useRouter();
  const [sheet, setSheet] = useState(false);
  const alert = (key: keyof typeof state.alerts) => (on: boolean) => dispatch({ type: "alert", key, on });

  return (
    <>
      <Screen label={t("Ajustes")} tab>
        <Title>{t("Ajustes")}</Title>

        <button
          type="button"
          onClick={() => go("/perfil")}
          className="mt-1 flex min-h-[84px] w-full cursor-pointer items-center gap-3.5 rounded-xl border border-border-card bg-card p-4 text-left shadow-card transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100"
        >
          <Avatar size={52} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="t-title-md truncate text-text">{state.profile?.name ?? t("Entrar na sua conta")}</span>
            <span className="t-caption truncate text-text-2">{state.profile?.email ?? t("Para salvar suas inscrições")}</span>
          </span>
          <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />
        </button>

        <Card className="mt-1 px-4 py-1">
          <button type="button" aria-haspopup="dialog" onClick={() => setSheet(true)} className="w-full cursor-pointer text-left">
            <SettingsRow
              icon={Wallet}
              title={t("Orçamento mensal")}
              value={brl(state.budget)}
              trailing={<ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />}
            />
          </button>
          <Divider />
          <SettingsRow
            icon={Bell}
            title={t("Lembretes de cobrança")}
            value={state.reminders ? t("Quantos dias antes: em cada inscrição") : t("Desligados")}
            trailing={<Toggle checked={state.reminders} onChange={(on) => dispatch({ type: "reminders", on })} label={t("Lembretes de cobrança")} />}
          />
          <Divider />
          <SettingsRow icon={Coins} title={t("Moeda")} value={t("Real brasileiro (R$)")} />
        </Card>

        <Card className="mt-1 px-4 py-1" aria-labelledby="avisos-title">
          <h2 id="avisos-title" className="t-caps pb-1 pt-3 text-text-2">
            {t("Avisos")}
          </h2>
          <SettingsRow
            icon={TrendingUp}
            title={t("Mudança de preço")}
            value={t("Quando o valor mudar")}
            trailing={<Toggle checked={state.alerts.price} onChange={alert("price")} label={t("Avisos de mudança de preço")} />}
          />
          <Divider />
          <SettingsRow
            icon={Tag}
            title={t("Mudança no plano")}
            value={t("Quando o plano mudar")}
            trailing={<Toggle checked={state.alerts.plan} onChange={alert("plan")} label={t("Avisos de mudança no plano")} />}
          />
          <Divider />
          <SettingsRow
            icon={Newspaper}
            title={t("Notícias dos seus serviços")}
            value={t("Na aba Novidades")}
            trailing={<Toggle checked={state.alerts.news} onChange={alert("news")} label={t("Notícias dos seus serviços")} />}
          />
        </Card>

        <Card className="mt-1 flex flex-col gap-3 p-4">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-sm bg-subtle text-text">
              <Moon size={24} strokeWidth={1.75} />
            </span>
            <span className="t-strong text-text">{t("Tema")}</span>
          </div>
          <Segmented
            label={t("Tema")}
            showLabel={false}
            value={state.theme}
            onChange={(theme) => dispatch({ type: "theme", theme })}
            options={[
              { value: "light", label: t("Claro") },
              { value: "dark", label: t("Escuro") },
            ]}
          />
        </Card>
      </Screen>
      <AnimatePresence>
        {sheet && (
          <BudgetSheet
            budget={state.budget}
            used={monthlyTotal(state.subs)}
            onClose={() => setSheet(false)}
            onSave={(value) => {
              dispatch({ type: "budget", value });
              setSheet(false);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
