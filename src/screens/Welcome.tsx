"use client";

import { Check, ChevronLeft, Pencil, Trash2, TrendingUp } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Mark, ProgressMark } from "@/components/ui/Mark";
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

type Art = "form" | "notices" | "control";

/** Cards do passo final: a pessoa aceita um por um (botão ou arrastar para o lado).
 *  Cada um mostra um pedaço real do app, com uma animação curta quando chega na frente. */
const CARDS: { art: Art; title: string; body: string }[] = [
  {
    art: "form",
    title: "Seus dados ficam com você",
    body: "O Scription não pede senha do banco nem lê o seu cartão. Você digita só o que quiser acompanhar.",
  },
  {
    art: "notices",
    title: "Avisos antes de cobrar",
    body: "Escolha quantos dias antes quer ser lembrado. Também avisamos quando um preço ou plano muda.",
  },
  {
    art: "control",
    title: "Você no controle",
    body: "Edite ou exclua qualquer inscrição quando quiser. Excluir aqui não cancela no serviço.",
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

function StackCard({ card, depth, onAccept }: { card: (typeof CARDS)[number]; depth: number; onAccept: (dir: number) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-12, 12]);
  const reduce = useReducedMotion();
  const top = depth === 0;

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
      <div aria-hidden="true" className="flex min-h-[214px] flex-col justify-center gap-2.5 rounded-lg bg-subtle px-3.5 py-4">
        {card.art === "form" && <FormArt active={top} />}
        {card.art === "notices" && <NoticesArt active={top} />}
        {card.art === "control" && <ControlArt active={top} />}
      </div>
      <h2 className="t-title-md text-text">{t(card.title)}</h2>
      <p className="t-body text-text-2">{t(card.body)}</p>
    </motion.div>
  );
}

/* ---------- Arte dos cards: pedaços reais do app, animados quando o card chega na frente ---------- */

const tile = "flex items-center gap-2.5 rounded-md bg-card px-3 py-2.5";

/** Card 1: o formulário com o que a pessoa digita. Os campos se preenchem como se alguém digitasse. */
function FormArt({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const value = `R$ ${money(44.9)}`;
  const day = "18";
  const total = value.length + day.length;
  const n = useMotionValue(reduce ? total : 0);
  useEffect(() => {
    if (!active || reduce) return;
    n.set(0);
    const c = animate(n, total, { duration: 1.4, ease: "linear", delay: 0.35 });
    return () => c.stop();
  }, [active, reduce, n, total]);
  const typedValue = useTransform(n, (v) => value.slice(0, Math.floor(v)));
  const typedDay = useTransform(n, (v) => day.slice(0, Math.max(0, Math.floor(v) - value.length)));
  const cursor1 = useTransform(n, (v) => (v < value.length ? 1 : 0));
  const cursor2 = useTransform(n, (v) => (v >= value.length ? 1 : 0));
  const done = useTransform(n, [total - 0.5, total], [0, 1]);
  const caret = "ml-px inline-block h-4 w-[1.5px] translate-y-[3px] bg-accent";
  return (
    <>
      <div className={tile}>
        <Logo logo="netflix" name="Netflix" size={32} />
        <span className="flex flex-col">
          <span className="t-strong text-[14px] leading-[18px] text-text">Netflix</span>
          <span className="t-caption text-text-2">{t("Padrão")}</span>
        </span>
      </div>
      <div className="flex flex-col gap-0.5 rounded-md bg-card px-3 py-2">
        <span className="text-[11px] font-medium leading-4 text-text-2">{t("Valor")}</span>
        <span className="t-number text-text">
          <motion.span>{typedValue}</motion.span>
          <motion.span className={caret} style={{ opacity: cursor1 }} />
        </span>
      </div>
      <div className="flex flex-col gap-0.5 rounded-md bg-card px-3 py-2">
        <span className="text-[11px] font-medium leading-4 text-text-2">{t("Dia da cobrança")}</span>
        <span className="t-number text-text">
          <motion.span>{typedDay}</motion.span>
          <motion.span className={caret} style={{ opacity: cursor2 }} />
        </span>
      </div>
      <motion.p style={{ opacity: done }} className="t-caption flex items-center gap-1.5 font-medium text-text">
        <Check size={14} strokeWidth={2.6} />
        {t("Só isso. Sem banco, sem cartão.")}
      </motion.p>
    </>
  );
}

/** Card 2: notificações do Scription descendo do topo, uma depois da outra. */
function NoticesArt({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const notices = [
    { logo: "netflix", name: "Netflix", title: t("Netflix cobra amanhã"), body: t("{v} no dia {d}", { v: `R$ ${money(44.9)}`, d: 18 }), when: t("agora") },
    {
      logo: "spotify",
      name: "Spotify",
      title: t("O Spotify vai subir"),
      body: t("De {a} para {b} em {m}", { a: `R$ ${money(19.9)}`, b: `R$ ${money(21.9)}`, m: monthName(0) }),
      when: t("ontem"),
    },
  ];
  return (
    <>
      {notices.map((n, i) => (
        <motion.div
          key={n.name}
          className="flex items-start gap-2.5 rounded-[18px] border border-border-card bg-card px-3 py-2.5 shadow-card"
          initial={reduce ? false : { opacity: 0, y: -28, scale: 0.96 }}
          animate={active || reduce ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -28, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 300, damping: 24, delay: active && !reduce ? 0.3 + i * 0.55 : 0 }}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-subtle text-text">
            <Mark size={22} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex justify-between gap-2 text-[11px] leading-4 text-text-2">
              <span className="font-medium">Scription</span>
              {n.when}
            </span>
            <span className="t-strong text-[14px] leading-[18px] text-text">{n.title}</span>
            <span className="t-caption text-text-2">{n.body}</span>
          </span>
          <Logo logo={n.logo} name={n.name} size={32} />
        </motion.div>
      ))}
    </>
  );
}

/** Card 3: editar (o lápis pisca) e excluir (a linha desliza e mostra Excluir). */
function ControlArt({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const run = active && !reduce;
  return (
    <>
      <div className={tile}>
        <Logo logo="smartfit" name="Smart Fit" size={32} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="t-strong text-[14px] leading-[18px] text-text">Smart Fit</span>
          <span className="t-caption text-text-2">{t("{plan} · dia {d}", { plan: "Black", d: 5 })}</span>
        </span>
        <span className="t-number text-text">{money(129.9)}</span>
        <motion.span
          className="flex text-text-2"
          animate={run ? { scale: [1, 1.35, 1], color: ["var(--text-2)", "var(--accent)", "var(--text-2)"] } : { scale: 1 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <Pencil size={16} strokeWidth={2} />
        </motion.span>
      </div>
      <div className="relative overflow-hidden rounded-md bg-danger">
        <span className="t-caption absolute inset-y-0 right-3.5 flex items-center gap-1.5 font-semibold text-on-danger">
          <Trash2 size={16} strokeWidth={2} />
          {t("Excluir")}
        </span>
        <motion.div
          className={`${tile} relative rounded-none`}
          initial={false}
          animate={{ x: active || reduce ? -96 : 0 }}
          transition={run ? { type: "spring", stiffness: 220, damping: 24, delay: 1.2 } : { duration: 0 }}
        >
          <Logo logo="spotify" name="Spotify" size={32} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="t-strong text-[14px] leading-[18px] text-text">Spotify</span>
            <span className="t-caption text-text-2">{t("{plan} · dia {d}", { plan: t("Individual"), d: 20 })}</span>
          </span>
          <span className="t-number text-text">{money(21.9)}</span>
        </motion.div>
      </div>
      <p className="t-caption px-0.5 text-text-2">{t("Excluir aqui não cancela no {name}.", { name: "Spotify" })}</p>
    </>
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
