"use client";

import type { LucideIcon } from "lucide-react";
import { Check, ChevronLeft, Info, Newspaper, ShieldCheck, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, IconButton } from "@/components/ui/primitives";
import { useRouter } from "@/lib/store";

/* Colagem diagonal do passo 1 (decorativa). */
const COLLAGE: [string, string][] = [
  ["netflix", "Netflix"], ["spotify", "Spotify"], ["max", "Max"], ["chatgpt", "ChatGPT"], ["applemusic", "Apple Music"],
  ["icloud", "iCloud+"], ["disney", "Disney+"], ["claude", "Claude"], ["crunchyroll", "Crunchyroll"], ["smartfit", "Smart Fit"],
  ["deezer", "Deezer"], ["appletv", "Apple TV+"], ["youtubemusic", "YouTube Music"],
];

function Collage() {
  const rows = Array.from({ length: 5 }, (_, r) => Array.from({ length: 7 }, (_, k) => COLLAGE[(r * 7 + k) % COLLAGE.length]));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[400px] overflow-hidden">
      <div className="absolute -left-[150px] -top-5 flex rotate-[-14deg] flex-col gap-4">
        {rows.map((row, r) => (
          <div key={r} className="flex gap-4" style={{ marginLeft: r % 2 ? 40 : 0 }}>
            {row.map(([k, n], i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.04 * (r + i) }}
              >
                <Logo logo={k} name={n} size={64} />
              </motion.span>
            ))}
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-40" style={{ background: "linear-gradient(to bottom, transparent, var(--app) 85%)" }} />
    </div>
  );
}

function Dots({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="sr-only">Passo {step + 1} de 3</span>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className={`h-2 rounded-full ${i === step ? "bg-action" : "bg-divider"}`}
          animate={{ width: i === step ? 20 : 8 }}
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      ))}
    </div>
  );
}

function Item({ icon: Icon, num, title, body }: { icon?: LucideIcon; num?: string; title: string; body: string }) {
  return (
    <li className="flex gap-4 py-3">
      <span aria-hidden="true" className="t-strong flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-text">
        {Icon ? <Icon size={20} strokeWidth={1.75} /> : num}
      </span>
      <div className="flex flex-col gap-1">
        <p className="t-strong text-text">{title}</p>
        <p className="t-caption text-text-2">{body}</p>
      </div>
    </li>
  );
}

/** Onboarding em 3 passos. Só entra no app depois de confirmar que entendeu o uso dos dados. */
export function Welcome() {
  const { go } = useRouter();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [agreed, setAgreed] = useState(false);
  const checkId = useId();
  const root = useRef<HTMLElement>(null);

  // Foco no título de cada passo (leitores de tela).
  useEffect(() => {
    root.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const to = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };

  return (
    <main ref={root} aria-label="Boas-vindas" className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain">
      <AnimatePresence initial={false} mode="wait" custom={dir}>
        <motion.div
          key={step}
          custom={dir}
          initial={{ opacity: 0, x: 32 * dir }}
          animate={{ opacity: 1, x: 0, transition: { type: "spring", stiffness: 420, damping: 40 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="relative flex min-h-full flex-col gap-3 px-4 pb-10 pt-[60px]"
        >
          {step === 0 ? (
            <>
              <Collage />
              <div className="h-[316px]" aria-hidden="true" />
              <span className="t-title-md relative text-text">Lure</span>
              <h1 tabIndex={-1} className="t-title-lg relative text-text outline-none">
                Todas as suas assinaturas num só lugar
              </h1>
              <p className="t-body relative text-text-2">
                Streaming, IA, academia e outros serviços: veja quanto gasta por mês e quando cada cobrança vence.
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <IconButton icon={ChevronLeft} label="Voltar" variant="ghost" onClick={() => to(step - 1)} />
                <Dots step={step} />
                <span className="size-12" aria-hidden="true" />
              </div>
              {step === 1 ? (
                <>
                  <h1 tabIndex={-1} className="t-title-lg text-text outline-none">
                    Como o Lure funciona
                  </h1>
                  <Card as="div" className="px-5 py-2">
                    <ol>
                      <Item num="1" title="Escolha seus serviços" body="Toque em + e escolha o app na lista. O plano já vem com o valor de referência." />
                      <Item num="2" title="Acompanhe os gastos" body="O Painel mostra o total do mês e o seu orçamento. O Calendário, quando cada cobrança vence." />
                      <Item num="3" title="Receba avisos" body="Saiba quando um preço muda, um plano é alterado ou uma cobrança está chegando." />
                    </ol>
                  </Card>
                </>
              ) : (
                <>
                  <h1 tabIndex={-1} className="t-title-lg text-text outline-none">
                    Seus dados, do seu jeito
                  </h1>
                  <Card as="div" className="px-5 py-2">
                    <ul>
                      <Item icon={ShieldCheck} title="Sem dados bancários" body="O Lure não pede nem acessa conta, cartão ou banco." />
                      <Item icon={Info} title="Só o que você digita" body="Serviço, plano, valor, data da cobrança e categoria." />
                      <Item icon={Newspaper} title="Notícias e avisos" body="A lista dos seus serviços serve só para escolher as notícias e avisos que você vê." />
                      <Item icon={Trash2} title="Você no controle" body="Edite ou exclua qualquer inscrição quando quiser." />
                    </ul>
                  </Card>
                </>
              )}
            </>
          )}

          <div className="min-h-6 flex-1" aria-hidden="true" />

          {step === 0 && <Dots step={0} />}

          {step === 2 && (
            <label
              htmlFor={checkId}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-border-card bg-card px-4 py-3"
            >
              <span className="relative flex size-6 shrink-0">
                <input
                  id={checkId}
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="peer absolute inset-0 cursor-pointer appearance-none rounded-[6px] border-2 border-text-2 checked:border-action checked:bg-action"
                />
                <Check
                  size={16}
                  strokeWidth={2.5}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1 top-1 text-on-action opacity-0 peer-checked:opacity-100"
                />
              </span>
              <span className="t-body text-text">Li e entendi como o Lure usa meus dados.</span>
            </label>
          )}

          {step < 2 ? (
            <Button onClick={() => to(step + 1)}>Continuar</Button>
          ) : (
            <Button disabled={!agreed} onClick={() => go("/painel")}>
              Começar
            </Button>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
