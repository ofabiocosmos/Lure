"use client";

import { ChevronLeft, Info } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, Checkbox, IconButton } from "@/components/ui/primitives";
import { getService, type Service } from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { Screen, TopBar } from "./shared";

/** Apps "encontrados" no celular. No protótipo a lista é fixa (simulação). */
const FOUND = ["netflix", "disney", "max", "deezer", "duolingo", "ifood"];

/** Procurar no celular: marca os apps que assina e segue para o formulário de cada um. */
export function DeviceApps() {
  const { state } = useStore();
  const { go, back } = useRouter();
  const [picked, setPicked] = useState<string[]>([]);

  const apps = FOUND.map(getService).filter((s): s is Service => !!s);
  const owned = new Set(state.subs.map((s) => s.serviceId));
  const toggle = (id: string, on: boolean) => setPicked((p) => (on ? [...p, id] : p.filter((x) => x !== id)));
  // Mantém a ordem da lista na fila de formulários.
  const queue = apps.map((a) => a.id).filter((id) => picked.includes(id));

  return (
    <Screen label="Apps no celular">
      <TopBar
        left={<IconButton icon={ChevronLeft} label="Voltar" variant="ghost" onClick={() => back("/adicionar")} />}
        title="Apps no celular"
      />

      <p className="t-body text-text-2">Encontramos estes apps de assinatura no seu celular. Marque os que você assina.</p>

      <Card as="div" className="flex gap-4 px-5 py-4">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-text">
          <Info size={20} strokeWidth={1.75} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="t-strong text-text">Lista de exemplo</p>
          <p className="t-caption text-text-2">Neste protótipo os apps são simulados. O Scription não lê nada do seu celular.</p>
        </div>
      </Card>

      <Card className="px-4 py-2" aria-label="Apps encontrados">
        <ul>
          {apps.map((a) => {
            const has = owned.has(a.id);
            const inputId = `app-${a.id}`;
            const row = (
              <>
                <Logo logo={a.logo} name={a.name} size={40} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="t-strong truncate text-text">{a.name}</span>
                  <span className="t-caption text-text-2">{has ? `${a.category} · já está no Scription` : a.category}</span>
                </span>
              </>
            );
            return (
              <li key={a.id}>
                {has ? (
                  <div className="flex min-h-16 items-center gap-3 py-3">{row}</div>
                ) : (
                  <label htmlFor={inputId} className="flex min-h-16 cursor-pointer items-center gap-3 py-3">
                    {row}
                    <Checkbox id={inputId} checked={picked.includes(a.id)} onChange={(e) => toggle(a.id, e.target.checked)} />
                  </label>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="min-h-4 flex-1" aria-hidden="true" />

      <Button disabled={queue.length === 0} onClick={() => go(`/adicionar/fila/0/${queue.join(",")}`)}>
        {queue.length === 0 ? "Marque os apps que você assina" : `Adicionar ${queue.length} ${queue.length === 1 ? "serviço" : "serviços"}`}
      </Button>
    </Screen>
  );
}
