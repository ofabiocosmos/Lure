"use client";

import type { LucideIcon } from "lucide-react";
import { Bell, ChevronLeft, ShieldCheck, Trash2 } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Mark } from "@/components/ui/Mark";
import { Button, IconButton, TextField } from "@/components/ui/primitives";
import { LANGS, t } from "@/lib/i18n";
import { ONBOARDED_KEY, useRouter, useStore, type Profile } from "@/lib/store";

/* Colagem diagonal das boas-vindas (decorativa): 25 marcas diferentes, nenhuma repetida. */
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
          <div key={r} className="flex gap-[18px]" style={{ paddingLeft: r % 2 ? 52 : 0, paddingRight: r % 2 ? 0 : 52 }}>
            {row.map(([k, n], i) => (
              <motion.span
                key={k}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.03 * (r + i) }}
              >
                <Logo logo={k} name={n} size={84} />
              </motion.span>
            ))}
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-40" style={{ background: "linear-gradient(to bottom, transparent, var(--app) 85%)" }} />
    </div>
  );
}

/** Cards do passo final: a pessoa aceita um por um (botão ou arrastar para o lado). */
const CARDS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ShieldCheck,
    title: "Seus dados ficam com você",
    body: "O Scription não pede senha do banco nem lê o seu cartão. Você digita só o que quiser acompanhar.",
  },
  {
    icon: Bell,
    title: "Avisos antes de cobrar",
    body: "Escolha quantos dias antes quer ser lembrado. Também avisamos quando um preço ou plano muda.",
  },
  {
    icon: Trash2,
    title: "Você no controle",
    body: "Edite ou exclua qualquer inscrição quando quiser. Excluir aqui não cancela no serviço.",
  },
];

/** Login simulado: o protótipo não fala com Apple nem Google. */
const DEMO: Record<"apple" | "google", Profile> = {
  apple: { name: "Lia Souza", email: "lia.souza@icloud.com", provider: "apple" },
  google: { name: "Lia Souza", email: "lia.souza@gmail.com", provider: "google" },
};

type Step = "idioma" | "inicio" | "entrar" | "email" | "cards";
const ORDER: Step[] = ["idioma", "inicio", "entrar", "cards"];

/** Onboarding: idioma, boas-vindas, entrar e três cards para aceitar. Depois abre o Painel com o tour. */
export function Welcome() {
  const { state, dispatch } = useStore();
  const { go } = useRouter();
  const [step, setStep] = useState<Step>("idioma");
  const [dir, setDir] = useState(1);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    root.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const to = (s: Step) => {
    setDir(ORDER.indexOf(s === "email" ? "cards" : s) >= ORDER.indexOf(step === "email" ? "entrar" : step) ? 1 : -1);
    setStep(s);
  };
  const login = (profile: Profile | null) => {
    dispatch({ type: "profile", profile });
    to("cards");
  };
  const finish = () => {
    window.localStorage.setItem(ONBOARDED_KEY, "1");
    go("/painel");
    dispatch({ type: "tour", step: 0 });
  };

  const backTo: Partial<Record<Step, Step>> = { inicio: "idioma", entrar: "inicio", email: "entrar", cards: "entrar" };
  const top = backTo[step] ? (
    <div className="flex items-center justify-between">
      <IconButton icon={ChevronLeft} label={t("Voltar")} variant="ghost" onClick={() => to(backTo[step]!)} />
      <span className="size-12" aria-hidden="true" />
    </div>
  ) : (
    <span className="flex h-12 items-center text-text">
      <Mark size={28} />
    </span>
  );

  return (
    <main ref={root} aria-label={t("Boas-vindas")} className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain">
      <AnimatePresence initial={false} mode="wait" custom={dir}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 32 * dir }}
          animate={{ opacity: 1, x: 0, transition: { type: "spring", stiffness: 420, damping: 40 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="relative flex min-h-full flex-col gap-3 px-4 pb-10 pt-[60px]"
        >
          {step === "inicio" && <Collage />}
          {step !== "inicio" && top}

          {step === "idioma" && (
            <>
              <h1 tabIndex={-1} className="t-title-lg pt-2 text-text outline-none">
                {t("Escolha o idioma")}
              </h1>
              <p className="t-body text-text-2">{t("Dá para trocar depois no Perfil.")}</p>
              <div role="radiogroup" aria-label={t("Idioma")} className="flex flex-col gap-2 pt-1">
                {LANGS.map((l) => {
                  const on = state.lang === l.value;
                  return (
                    <button
                      key={l.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      lang={l.htmlLang}
                      onClick={() => dispatch({ type: "lang", lang: l.value })}
                      className={`t-strong flex min-h-14 cursor-pointer items-center justify-between rounded-md bg-card px-4 text-left text-text transition-colors ${
                        on ? "border-2 border-action" : "border border-border-card"
                      }`}
                    >
                      {l.label}
                      <span
                        aria-hidden="true"
                        className={`flex size-5 items-center justify-center rounded-full border-2 ${on ? "border-action" : "border-text-2"}`}
                      >
                        {on && <span className="size-2.5 rounded-full bg-action" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="min-h-6 flex-1" aria-hidden="true" />
              <Button onClick={() => to("inicio")}>{t("Continuar")}</Button>
            </>
          )}

          {step === "inicio" && (
            <>
              <div className="h-[316px]" aria-hidden="true" />
              <span className="t-title-md relative flex items-center gap-2.5 text-text">
                <Mark size={28} />
                Scription
              </span>
              <h1 tabIndex={-1} className="t-title-lg relative text-text outline-none">
                {t("Todas as suas assinaturas num só lugar")}
              </h1>
              <p className="t-body relative text-text-2">
                {t("Streaming, IA, academia e outros serviços: veja quanto gasta por mês e quando cada cobrança vence.")}
              </p>
              <div className="min-h-6 flex-1" aria-hidden="true" />
              <Button onClick={() => to("entrar")}>{t("Continuar")}</Button>
            </>
          )}

          {step === "entrar" && (
            <>
              <h1 tabIndex={-1} className="t-title-lg pt-2 text-text outline-none">
                {t("Entre para salvar suas inscrições")}
              </h1>
              <p className="t-body text-text-2">{t("Seus dados ficam na sua conta e aparecem em qualquer aparelho.")}</p>
              <div className="min-h-6 flex-1" aria-hidden="true" />
              <button
                type="button"
                onClick={() => login(DEMO.apple)}
                className="t-button inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 text-on-brand transition-transform duration-150 active:scale-[0.97] motion-reduce:active:scale-100"
              >
                <AppleIcon />
                {t("Continuar com Apple")}
              </button>
              <Button variant="secondary" onClick={() => login(DEMO.google)}>
                <GoogleIcon />
                {t("Continuar com Google")}
              </Button>
              <button type="button" onClick={() => to("email")} className="t-strong h-12 cursor-pointer rounded-full text-text">
                {t("Continuar com e-mail")}
              </button>
              <button type="button" onClick={() => login(null)} className="t-strong h-12 cursor-pointer rounded-full text-text-2">
                {t("Agora não")}
              </button>
            </>
          )}

          {step === "email" && <EmailLogin onDone={login} />}

          {step === "cards" && <CardStack onDone={finish} />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

function EmailLogin({ onDone }: { onDone: (p: Profile) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  return (
    <form
      noValidate
      className="flex flex-1 flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const er: typeof errors = {};
        if (!name.trim()) er.name = t("Informe seu nome.");
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) er.email = t("Informe um e-mail válido, por exemplo voce@email.com.");
        setErrors(er);
        if (!er.name && !er.email) onDone({ name: name.trim(), email: email.trim(), provider: "email" });
      }}
    >
      <h1 tabIndex={-1} className="t-title-lg pt-2 text-text outline-none">
        {t("Entrar com e-mail")}
      </h1>
      <TextField label={t("Nome")} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" />
      <TextField
        label={t("E-mail")}
        type="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        autoComplete="email"
        hint={t("Enviamos um link para confirmar.")}
      />
      <div className="min-h-6 flex-1" aria-hidden="true" />
      <Button type="submit">{t("Continuar")}</Button>
    </form>
  );
}

function CardStack({ onDone }: { onDone: () => void }) {
  const [done, setDone] = useState(0);
  const [exitDir, setExitDir] = useState(1);
  const left = CARDS.slice(done);

  const accept = (d: number) => {
    if (done + 1 >= CARDS.length) window.setTimeout(onDone, 260);
    setExitDir(d);
    setDone((n) => n + 1);
  };

  return (
    <>
      <span className="t-caption text-text-2" aria-live="polite">
        {t("{a} de {b}", { a: Math.min(done + 1, CARDS.length), b: CARDS.length })}
      </span>
      <h1 tabIndex={-1} className="t-title-lg text-text outline-none">
        {t("Antes de começar")}
      </h1>
      <div className="relative mt-2 h-[340px]">
        <AnimatePresence initial={false} custom={exitDir}>
          {left
            .map((c, i) => <StackCard key={c.title} card={c} depth={i} onAccept={accept} />)
            .reverse()}
        </AnimatePresence>
      </div>
      <p className="t-caption pt-6 text-text-2">{t("Toque em Entendi ou arraste o card para o lado.")}</p>
    </>
  );
}

const cardVariants: Variants = {
  exit: (d: number) => ({ x: 420 * d, rotate: 14 * d, opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }),
  fade: { opacity: 0, transition: { duration: 0.1 } },
};

function StackCard({ card, depth, onAccept }: { card: (typeof CARDS)[number]; depth: number; onAccept: (dir: number) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-12, 12]);
  const reduce = useReducedMotion();
  const top = depth === 0;
  const Icon = card.icon;
  const fling = (d: number) => onAccept(d);

  return (
    <motion.div
      className="absolute inset-x-0 top-0 flex flex-col gap-3 rounded-xl border border-border-card bg-card p-4 shadow-card"
      style={{ x, rotate, zIndex: 10 - depth, touchAction: "pan-y" }}
      initial={{ scale: 0.9, y: 24, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.05, y: depth * 14, opacity: depth > 2 ? 0 : 1 }}
      variants={cardVariants}
      exit={reduce ? "fade" : "exit"}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      drag={top ? "x" : false}
      dragSnapToOrigin={false}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 700) fling(info.offset.x < 0 ? -1 : 1);
        else animate(x, 0, { type: "spring", stiffness: 500, damping: 34 });
      }}
      aria-hidden={!top}
    >
      <div aria-hidden="true" className="flex h-32 items-center justify-center rounded-lg bg-subtle text-text">
        <Icon size={40} strokeWidth={1.5} />
      </div>
      <h2 className="t-title-md text-text">{t(card.title)}</h2>
      <p className="t-body text-text-2">{t(card.body)}</p>
      <Button tabIndex={top ? 0 : -1} onClick={() => fling(1)}>
        {t("Entendi")}
      </Button>
    </motion.div>
  );
}

function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.62c-.02-2.4 1.96-3.56 2.05-3.62-1.12-1.64-2.86-1.86-3.48-1.89-1.48-.15-2.89.87-3.64.87-.75 0-1.91-.85-3.14-.83-1.61.02-3.1.94-3.93 2.38-1.68 2.91-.43 7.21 1.2 9.57.8 1.15 1.75 2.45 2.99 2.4 1.2-.05 1.65-.78 3.1-.78 1.45 0 1.86.78 3.13.75 1.29-.02 2.11-1.17 2.9-2.33.92-1.34 1.29-2.63 1.31-2.7-.03-.01-2.51-.96-2.49-3.82zM13.98 5.58c.66-.8 1.1-1.91.98-3.02-.95.04-2.1.63-2.78 1.43-.61.7-1.15 1.84-1 2.92 1.06.08 2.14-.54 2.8-1.33z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9h-4v3.1C3.3 21.3 7.3 24 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4V6.5h-4C.5 8.2 0 10 0 12s.5 3.8 1.3 5.5l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.5l4 3.1c1-2.8 3.6-4.8 6.7-4.8z" />
    </svg>
  );
}
