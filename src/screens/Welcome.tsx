"use client";

import { ShieldCheck } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { Logo } from "@/components/ui/Logo";
import { useRouter } from "@/lib/store";
import { Screen } from "./shared";

const SHOWCASE: [string, string][] = [
  ["netflix", "Netflix"],
  ["spotify", "Spotify"],
  ["chatgpt", "ChatGPT"],
  ["smartfit", "Smart Fit"],
  ["icloud", "iCloud+"],
];

export function Welcome() {
  const { go } = useRouter();
  return (
    <Screen label="Boas-vindas">
      <div className="flex flex-col gap-6">
        <span className="t-title-md text-text">Lure</span>
        <div className="flex gap-2">
          {SHOWCASE.map(([k, n]) => (
            <Logo key={k} logo={k} name={n} size={64} />
          ))}
        </div>
        <div className="h-10" aria-hidden="true" />
        <h1 tabIndex={-1} className="t-title-lg text-text outline-none">
          Todas as suas assinaturas num só lugar
        </h1>
        <p className="t-body text-text-2">
          Registre streaming, IA, academia e outros serviços. Veja quanto paga por mês, o que cabe no seu orçamento e quando cada cobrança chega.
        </p>
        <Card className="flex gap-3 rounded-lg p-4">
          <ShieldCheck size={24} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text" />
          <div className="flex flex-col gap-1">
            <p className="t-strong text-text">Sem dados bancários</p>
            <p className="t-caption text-text-2">
              O Lure não pede nem acessa sua conta, cartão ou banco. Você mesmo cadastra cada assinatura — é só para acompanhar.
            </p>
          </div>
        </Card>
        <div className="h-6" aria-hidden="true" />
        <Button onClick={() => go("/painel")}>Começar</Button>
      </div>
    </Screen>
  );
}
