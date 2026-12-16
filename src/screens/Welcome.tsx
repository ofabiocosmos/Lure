"use client";

import type { LucideIcon } from "lucide-react";
import { Bell, Check, ChevronLeft, ShieldCheck, Tag, Trash2, TrendingUp, X } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { ProgressMark } from "@/components/ui/Mark";
import { Button, IconButton, TextField } from "@/components/ui/primitives";
import { money, monthName } from "@/lib/data";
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

/** Linha da arte de um card: ícone, o que é e um resumo curto. `tone` pinta o ícone. */
type ArtRow = { icon: LucideIcon; title: string; note: string; tone: "ok" | "no" | "neutral" };

/** Cards do passo final: a pessoa aceita um por um (botão ou arrastar para o lado). */
const CARDS: { icon: LucideIcon; title: string; body: string; rows: ArtRow[] }[] = [
  {
    icon: ShieldCheck,
    title: "Seus dados ficam com você",
    body: "O Scription não pede senha do banco nem lê o seu cartão. Você digita só o que quiser acompanhar.",
    rows: [
      { icon: X, title: "Senha do banco", note: "não pedimos", tone: "no" },
      { icon: X, title: "Leitura do cartão", note: "não fazemos", tone: "no" },
      { icon: Check, title: "O que você digitar", note: "só isso", tone: "ok" },
    ],
  },
  {
    icon: Bell,
    title: "Avisos antes de cobrar",
    body: "Escolha quantos dias antes quer ser lembrado. Também avisamos quando um preço ou plano muda.",
    rows: [
      { icon: Bell, title: "Lembrete de cobrança", note: "1 dia antes", tone: "neutral" },
      { icon: TrendingUp, title: "Mudança de preço", note: "quando o valor mudar", tone: "neutral" },
      { icon: Tag, title: "Mudança no plano", note: "quando o plano mudar", tone: "neutral" },
    ],
  },
  {
    icon: Trash2,
    title: "Você no controle",
    body: "Edite ou exclua qualquer inscrição quando quiser. Excluir aqui não cancela no serviço.",
    rows: [
      { icon: Check, title: "Editar inscrição", note: "quando quiser", tone: "ok" },
      { icon: Check, title: "Excluir do Scription", note: "quando quiser", tone: "ok" },
      { icon: X, title: "Cancelar no serviço", note: "é feito no próprio serviço", tone: "no" },
    ],
  },
];

/** Etapas da marca: o ponto anda pelo anel e completa a volta no último card. */
const MARK_STEPS = 5;
const CARD_STEP = 3;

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
  const [cardsDone, setCardsDone] = useState(0);
  const [fromMark, setFromMark] = useState(0);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    root.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const markOf = (s: Step) =>
    s === "idioma" ? 0 : s === "inicio" ? 1 : s === "cards" ? Math.min(CARD_STEP + cardsDone, MARK_STEPS) : 2;
  const mark = markOf(step);
  const markEl = <ProgressMark step={mark} from={fromMark} steps={MARK_STEPS} />;

  const to = (s: Step) => {
    setFromMark(mark);
    if (s === "cards") setCardsDone(0);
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
      <span className="flex size-12 items-center justify-center text-text">{markEl}</span>
    </div>
  ) : (
    <span className="flex h-12 items-center text-text">{markEl}</span>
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
                {markEl}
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
              <InsightsArt />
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

          {step === "cards" && (
            <CardStack
              done={cardsDone}
              onAccept={() => {
                setFromMark(mark);
                setCardsDone((n) => n + 1);
                if (cardsDone + 1 >= CARDS.length) window.setTimeout(finish, 260);
              }}
            />
          )}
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

/** Arte do login: um pedaço dos Insights (total do mês, projeção e um aviso de reajuste). Decorativa. */
function InsightsArt() {
  const reduce = useReducedMotion();
  const enter = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { type: "spring" as const, stiffness: 260, damping: 26, delay: 0.12 + i * 0.08 },
        };
  const segments: [string, number][] = [
    ["#FFB800", 29],
    ["#111111", 27],
    ["#D97757", 25],
    ["#E50914", 10],
    ["#1DB954", 5],
    ["#3693F3", 4],
  ];
  return (
    <div aria-hidden="true" className="flex min-h-[276px] flex-1 items-center">
      <div className="relative h-[268px] w-full">
        <motion.div {...enter(0)} className="absolute left-0 top-0 flex w-[250px] flex-col gap-1.5 rounded-xl border border-border-card bg-card px-[18px] py-4 shadow-card">
          <span className="t-caps text-text-2">{t("Total do mês")}</span>
          <span className="flex items-baseline gap-1 text-text">
            <span className="t-strong text-text-2">R$</span>
            <span className="t-number-lg text-[32px] leading-10">{money(441.5)}</span>
          </span>
          <span className="flex gap-0.5">
            {segments.map(([c, w]) => (
              <span key={c} className="h-1.5 rounded-full" style={{ background: c, flexGrow: w, flexBasis: 0, minWidth: 4 }} />
            ))}
          </span>
          <span className="t-caption text-text-2">{t("6 inscrições ativas")}</span>
        </motion.div>
        <motion.div {...enter(1)} className="absolute right-0 top-[96px] flex w-[200px] flex-col gap-2.5 rounded-xl border border-border-card bg-card px-4 py-3.5 shadow-card">
          <span className="t-caps text-text-2">{t("Projeção · 12 meses")}</span>
          <span className="t-number-lg text-[20px] text-text">R$ {money(5358)}</span>
          <span className="flex h-[50px] items-end gap-1.5">
            {[44, 50, 44, 44, 44, 44].map((h, i) => (
              <span
                key={i}
                className={`flex-1 rounded-[6px] ${i === 1 ? "bg-accent" : "bg-text"}`}
                style={{ height: h, opacity: i > 1 ? 0.1 : 1 }}
              />
            ))}
          </span>
        </motion.div>
        <motion.div {...enter(2)} className="absolute bottom-0 left-0 flex items-center gap-2 rounded-full border border-border-card bg-card py-2 pl-2.5 pr-3.5 shadow-card">
          <TrendingUp size={16} strokeWidth={2.2} className="text-accent" />
          <span className="t-caption font-medium text-text">{t("Netflix sobe {v} em {m}", { v: `R$ ${money(5)}`, m: monthName(1) })}</span>
        </motion.div>
      </div>
    </div>
  );
}

function CardStack({ done, onAccept }: { done: number; onAccept: () => void }) {
  const [exitDir, setExitDir] = useState(1);
  const left = CARDS.slice(done);
  const finished = done >= CARDS.length;

  const accept = (d: number) => {
    if (finished) return;
    setExitDir(d);
    onAccept();
  };

  return (
    <>
      <span className="t-caption text-text-2" aria-live="polite">
        {t("{a} de {b}", { a: Math.min(done + 1, CARDS.length), b: CARDS.length })}
      </span>
      <h1 tabIndex={-1} className="t-title-lg text-text outline-none">
        {t("Antes de começar")}
      </h1>
      <div className="relative mt-2 min-h-[452px] flex-1">
        <AnimatePresence initial={false} custom={exitDir}>
          {left
            .map((c, i) => <StackCard key={c.title} card={c} depth={i} onAccept={accept} />)
            .reverse()}
        </AnimatePresence>
      </div>
      <p className="t-caption text-center text-text-2">{t("Toque em Entendi ou arraste o card para o lado.")}</p>
      <Button onClick={() => accept(1)} disabled={finished}>
        {t("Entendi")}
      </Button>
    </>
  );
}

const cardVariants: Variants = {
  exit: (d: number) => ({ x: 420 * d, rotate: 14 * d, opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }),
  fade: { opacity: 0, transition: { duration: 0.1 } },
};

const TONE: Record<ArtRow["tone"], string> = {
  ok: "bg-[color-mix(in_srgb,var(--status-ok)_22%,transparent)] text-text",
  no: "bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] text-danger",
  neutral: "bg-subtle text-text",
};

function StackCard({ card, depth, onAccept }: { card: (typeof CARDS)[number]; depth: number; onAccept: (dir: number) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-12, 12]);
  const reduce = useReducedMotion();
  const top = depth === 0;
  const Icon = card.icon;

  return (
    <motion.div
      className="absolute inset-x-0 bottom-7 top-0 flex flex-col gap-3 rounded-xl border border-border-card bg-card p-4 shadow-card"
      style={{ x, rotate, zIndex: 10 - depth, touchAction: "pan-y", transformOrigin: "50% 100%" }}
      initial={{ scale: 0.9, y: 24, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.05, y: depth * 14, opacity: depth > 2 ? 0 : 1 }}
      variants={cardVariants}
      exit={reduce ? "fade" : "exit"}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      drag={top ? "x" : false}
      dragSnapToOrigin={false}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 700) onAccept(info.offset.x < 0 ? -1 : 1);
        else animate(x, 0, { type: "spring", stiffness: 500, damping: 34 });
      }}
      aria-hidden={!top}
    >
      <div className="flex flex-col items-center gap-2.5 rounded-lg bg-subtle px-3.5 pb-[18px] pt-5">
        <Icon size={40} strokeWidth={1.5} aria-hidden="true" className="mb-1 text-text" />
        <ul className="flex w-full flex-col gap-2">
          {card.rows.map((r) => {
            const RowIcon = r.icon;
            return (
              <li key={r.title} className="flex items-center gap-2.5 rounded-md bg-card px-3 py-2.5">
                <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-full ${TONE[r.tone]}`}>
                  <RowIcon size={16} strokeWidth={2.4} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="t-strong text-[14px] leading-[18px] text-text">{t(r.title)}</span>
                  <span className="t-caption text-text-2">{t(r.note)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <h2 className="t-title-md text-text">{t(card.title)}</h2>
      <p className="t-body text-text-2">{t(card.body)}</p>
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
