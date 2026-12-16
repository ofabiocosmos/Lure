"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { SubscriptionRow } from "@/components/ui/blocks";
import { Card, Chip, Divider, IconButton } from "@/components/ui/primitives";
import { CATEGORIES, type Category, getService, money, monthlyTotal, parseDate, planName, shortDate, upcoming } from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { Screen, Title } from "./shared";

export function Subscriptions() {
  const { state } = useStore();
  const { go } = useRouter();
  const [filter, setFilter] = useState<Category | "Todas">("Todas");
  const list = upcoming(state.subs).filter((s) => filter === "Todas" || s.category === filter);

  return (
    <Screen label="Inscrições" withNav>
      <div className="flex items-center justify-between">
        <Title>Inscrições</Title>
        <IconButton icon={Plus} label="Adicionar inscrição" variant="action" onClick={() => go("/adicionar", "up")} />
      </div>

      <div role="group" aria-label="Filtrar por categoria" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {(["Todas", ...CATEGORIES] as const).map((c) => (
          <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
            {c}
          </Chip>
        ))}
      </div>

      <div className="flex items-baseline justify-between pt-2" aria-live="polite">
        <span className="t-caption text-text-2">
          {list.length} {list.length === 1 ? "inscrição" : "inscrições"}
        </span>
        <span className="t-number text-text">{money(monthlyTotal(list))} / mês</span>
      </div>

      {list.length === 0 ? (
        <Card className="px-5 py-8 text-center">
          <p className="t-strong text-text">Nenhuma inscrição {filter === "Todas" ? "ainda" : `em ${filter}`}</p>
          <p className="t-caption pt-1 text-text-2">Use o botão + para adicionar.</p>
        </Card>
      ) : (
        <Card className="px-4 py-1">
          <ul>
            {list.map((s, i) => (
              <li key={s.id}>
                {i > 0 && <Divider />}
                <SubscriptionRow
                  logo={getService(s.serviceId)?.logo ?? null}
                  name={s.name}
                  meta={[planName(s), s.category, shortDate(parseDate(s.nextDate))].filter(Boolean).join(" · ")}
                  price={s.price}
                  onClick={() => go(`/inscricao/${s.id}`)}
                />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Screen>
  );
}
