"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronLeft, Info, Newspaper, ShieldCheck, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Mark } from "@/components/ui/Mark";
import { Button, Card, Checkbox, IconButton } from "@/components/ui/primitives";
import { ONBOARDED_KEY, useRouter } from "@/lib/store";

/* Colagem diagonal do passo 1 (decorativa): 25 marcas diferentes, nenhuma repetida. */
const COLLAGE: [string, string][][] = [
  [["tidal", "Tidal"], ["netflix", "Netflix"], ["spotify", "Spotify"], ["disney", "Disney+"], ["chatgpt", "ChatGPT"]],
  [["crunchyroll", "Crunchyroll"], ["applemusic", "Apple Music"], ["max", "HBO Max"], ["claude", "Claude"], ["xbox", "Xbox"]],
  [["notion", "Notion"], ["playstation", "PlayStation"], ["appletv", "Apple TV+"], ["smartfit", "Smart Fit"], ["deezer", "Deezer"]],
  [["icloud", "iCloud+"], ["duolingo", "Duolingo"], ["dropbox", "Dropbox"], ["youtubemusic", "YouTube Music"], ["ifood", "iFood"]],
  [["perplexity", "Perplexity"], ["primevideo", "Prime Video"], ["paramountplus", "Paramount+"], ["globoplay", "Globoplay"], ["midjourney", "Midjourney"]],
];

function Collage() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[400px] overflow-hidden">
      {/* Centro da grade em (195, 190), girada 14° como no Figma. */}
      <div className="absolute left-1/2 top-[190px] flex -translate-x-1/2 -translate-y-1/2 rotate-[-14deg] flex-col gap-[18px]">
        {COLLAGE.map((row, r) => (
          <div
            key={r}
            className="flex gap-[18px]"
            style={{
              paddingLeft: r % 2 ? 52 : 0,
              paddingRight: r % 2 ? 0 : 52,
            }}
          >
            {row.map(([k, n], i) => (
              <motion.span
                key={k}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 24,
                  delay: 0.03 * (r + i),
                }}
              >
                <Logo logo={k} name={n} size={84} />
              </motion.span>
            ))}
          </div>
        ))}
      </div>
      <div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{
          background: "linear-gradient(to bottom, transparent, var(--app) 85%)",
        }}
      />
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
          animate={{
            opacity: 1,
            x: 0,
            transition: { type: "spring", stiffness: 420, damping: 40 },
          }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="relative flex min-h-full flex-col gap-3 px-4 pb-10 pt-[60px]"
        >
          {step === 0 ? (
            <>
              <Collage />
              <div className="h-[316px]" aria-hidden="true" />
              <span className="t-title-md relative flex items-center gap-2.5 text-text">
                <Mark size={28} />
                Scription
              </span>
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
                    Como o Scription funciona
                  </h1>
                  <Card as="div" className="px-5 py-2">
                    <ol>
                      <Item
                        num="1"
                        title="Escolha seus serviços"
                        body="Toque em + e escolha o app na lista. O plano já vem com o valor de referência."
                      />
                      <Item
                        num="2"
                        title="Acompanhe os gastos"
                        body="O Painel mostra o total do mês e o seu orçamento. O Calendário, quando cada cobrança vence."
                      />
                      <Item
                        num="3"
                        title="Receba avisos"
                        body="Saiba quando um preço muda, um plano é alterado ou uma cobrança está chegando."
                      />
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
                      <Item icon={ShieldCheck} title="Sem dados bancários" body="O Scription não pede nem acessa conta, cartão ou banco." />
                      <Item icon={Info} title="Só o que você digita" body="Serviço, plano, valor, data da cobrança e categoria." />
                      <Item
                        icon={Newspaper}
                        title="Notícias e avisos"
                        body="A lista dos seus serviços serve só para escolher as notícias e avisos que você vê."
                      />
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
              <Checkbox id={checkId} checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span className="t-body text-text">Li e entendi como o Scription usa meus dados.</span>
            </label>
          )}

          {step < 2 ? (
            <Button onClick={() => to(step + 1)}>Continuar</Button>
          ) : (
            <Button
              disabled={!agreed}
              onClick={() => {
                window.localStorage.setItem(ONBOARDED_KEY, "1");
                go("/painel");
              }}
            >
              Começar
            </Button>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
