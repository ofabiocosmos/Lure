"use client";

import { Check, ChevronLeft, ImagePlus, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, Checkbox, Divider, IconButton } from "@/components/ui/primitives";
import { getService, money, type Service } from "@/lib/data";
import { plural, t } from "@/lib/i18n";
import { useRouter, useStore } from "@/lib/store";
import { Screen, TopBar } from "./shared";

/** Apps que a "IA" encontra nos prints. No protótipo a leitura é simulada: a lista é sempre esta. */
const FOUND = ["disney", "max", "duolingo", "deezer", "netflix", "ifood"];
const MAX = 10;
const STEPS = ["Lendo os textos", "Reconhecendo serviços", "Conferindo valores e datas"];
const STEP_MS = 1100;

type Shot = { id: number; url: string };
type Phase = "escolher" | "lendo" | "encontrados";

/** Não encontrou → Enviar prints: escolher imagens, leitura animada e lista para conferir. */
export function Prints() {
  const { state } = useStore();
  const { go, back } = useRouter();
  const [phase, setPhase] = useState<Phase>("escolher");
  const [shots, setShots] = useState<Shot[]>([]);
  const urls = useRef<string[]>([]);
  const seq = useRef(0);
  const inputId = useId();

  const apps = FOUND.map(getService).filter((s): s is Service => !!s);
  const owned = new Set(state.subs.map((s) => s.serviceId));
  const [picked, setPicked] = useState<string[]>(() => apps.filter((a) => !owned.has(a.id)).map((a) => a.id));
  const queue = apps.map((a) => a.id).filter((id) => picked.includes(id));

  // Libera as imagens ao sair da tela.
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = (files: FileList | null) => {
    if (!files) return;
    const next = [...files]
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, MAX - shots.length)
      .map((f) => {
        const url = URL.createObjectURL(f);
        urls.current.push(url);
        seq.current += 1;
        return { id: seq.current, url };
      });
    setShots((s) => [...s, ...next]);
  };

  const title = phase === "escolher" ? t("Enviar prints") : phase === "lendo" ? t("Lendo os prints") : t("Encontrados nos prints");

  return (
    <Screen label={title}>
      <TopBar
        left={
          <IconButton
            icon={ChevronLeft}
            label={t("Voltar")}
            variant="ghost"
            onClick={() => (phase === "escolher" ? back("/adicionar") : setPhase("escolher"))}
          />
        }
        title={title}
      />

      {phase === "escolher" && (
        <>
          <p className="t-body text-text-2">{t("Mande prints da fatura do cartão, do extrato ou da lista de assinaturas da loja de apps.")}</p>

          {shots.length > 0 && (
            <Card className="flex flex-col gap-3 p-4" aria-label={t("Prints escolhidos")}>
              <div className="flex items-baseline justify-between">
                <span className="t-caps text-text-2">{plural(shots.length, "1 print", "{n} prints")}</span>
                <span className="t-caption text-text-2">{t("Até {n}", { n: MAX })}</span>
              </div>
              <ul className="grid grid-cols-3 gap-2.5">
                <AnimatePresence initial={false}>
                  {shots.map((s, i) => (
                    <motion.li
                      key={s.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                      className="relative aspect-[9/17] overflow-hidden rounded-md border border-divider bg-subtle"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- imagem local escolhida agora (blob:) */}
                      <img src={s.url} alt={t("Print {n}", { n: i + 1 })} className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setShots((all) => all.filter((x) => x.id !== s.id))}
                        aria-label={t("Remover print {n}", { n: i + 1 })}
                        className="absolute right-1 top-1 flex size-9 cursor-pointer items-center justify-center rounded-full bg-text text-app"
                      >
                        <X size={16} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </Card>
          )}

          {shots.length < MAX && (
            <label
              htmlFor={inputId}
              className="field flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-text-2/60 px-4 py-5 text-center"
            >
              <ImagePlus size={24} strokeWidth={1.75} aria-hidden="true" className="text-text" />
              <span className="t-strong text-text">{shots.length ? t("Escolher mais prints") : t("Escolher prints")}</span>
              <span className="t-caption text-text-2">{t("PNG ou JPG da galeria")}</span>
              <input
                id={inputId}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  add(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          )}

          <div className="min-h-4 flex-1" aria-hidden="true" />
          <Button disabled={!shots.length} onClick={() => setPhase("lendo")}>
            {shots.length ? plural(shots.length, "Ler 1 print", "Ler {n} prints") : t("Escolha pelo menos um print")}
          </Button>
        </>
      )}

      {phase === "lendo" && <Reading shot={shots[0]?.url} apps={apps.slice(0, 3)} onDone={() => setPhase("encontrados")} onCancel={() => setPhase("escolher")} />}

      {phase === "encontrados" && (
        <>
          <p className="t-body text-text-2">
            {plural(shots.length, "Lemos 1 print e encontramos estes apps de assinatura. Confira e marque os que quer adicionar.", "Lemos {n} prints e encontramos estes apps de assinatura. Confira e marque os que quer adicionar.")}
          </p>
          <Card className="px-4 py-2" aria-label={t("Apps encontrados")}>
            <ul>
              {apps.map((a, i) => {
                const has = owned.has(a.id);
                const id = `print-${a.id}`;
                const plan = a.plans.length > 1 ? a.plans[1] : a.plans[0];
                const row = (
                  <>
                    <Logo logo={a.logo} name={a.name} size={40} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="t-strong truncate text-text">{a.name}</span>
                      <span className="t-caption text-text-2">
                        {has ? t("{c} · já está no Scription", { c: t(a.category) }) : t("{c} · R$ {v} no print", { c: t(a.category), v: money(plan.price) })}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={a.id}>
                    {i > 0 && <Divider />}
                    {has ? (
                      <div className="flex min-h-16 items-center gap-3 py-3">{row}</div>
                    ) : (
                      <label htmlFor={id} className="flex min-h-16 cursor-pointer items-center gap-3 py-3">
                        {row}
                        <Checkbox
                          id={id}
                          checked={picked.includes(a.id)}
                          onChange={(e) => setPicked((p) => (e.target.checked ? [...p, a.id] : p.filter((x) => x !== a.id)))}
                        />
                      </label>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
          <div className="min-h-4 flex-1" aria-hidden="true" />
          <Button disabled={!queue.length} onClick={() => go(`/adicionar/fila/0/${queue.join(",")}`)}>
            {queue.length ? plural(queue.length, "Adicionar 1 serviço", "Adicionar {n} serviços") : t("Marque os apps que você assina")}
          </Button>
        </>
      )}
    </Screen>
  );
}

/** Leitura simulada: a faixa vinho passa pelo print, as etapas viram check e os apps aparecem em pílulas. */
function Reading({ shot, apps, onDone, onCancel }: { shot?: string; apps: Service[]; onDone: () => void; onCancel: () => void }) {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(0);
  const doneCb = useRef(onDone);
  useEffect(() => {
    doneCb.current = onDone;
  });

  useEffect(() => {
    const ids = STEPS.map((_, i) => window.setTimeout(() => setDone(i + 1), STEP_MS * (i + 1)));
    const end = window.setTimeout(() => doneCb.current(), STEP_MS * STEPS.length + 500);
    return () => [...ids, end].forEach((id) => window.clearTimeout(id));
  }, []);

  const pills = [
    { left: "6%", top: "20%" },
    { right: "4%", top: "40%" },
    { left: "8%", top: "62%" },
  ];

  return (
    <>
      <p className="t-body text-text-2">{t("A IA está lendo os prints para encontrar suas assinaturas. Leva poucos segundos.")}</p>
      <Card as="div" className="relative h-[300px] overflow-hidden">
        <div className="absolute left-1/2 top-5 h-[260px] w-[140px] -translate-x-1/2 overflow-hidden rounded-lg border border-divider bg-subtle">
          {shot && (
            // eslint-disable-next-line @next/next/no-img-element -- imagem local escolhida agora (blob:)
            <img src={shot} alt="" className="size-full object-cover" />
          )}
          {!reduce && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-0 h-14"
              style={{ background: "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--accent) 30%, transparent))" }}
              initial={{ top: "-20%" }}
              animate={{ top: "100%" }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />
            </motion.div>
          )}
        </div>
        {apps.map((a, i) =>
          done > i ? (
            <motion.span
              key={a.id}
              className="t-caption absolute flex items-center gap-1.5 rounded-full bg-card py-1.5 pl-2.5 pr-3 font-medium text-text shadow-card"
              style={pills[i]}
              initial={{ opacity: 0, scale: 0.8, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
            >
              <Check size={14} strokeWidth={2.25} aria-hidden="true" />
              {a.name}
            </motion.span>
          ) : null,
        )}
      </Card>

      <Card className="px-4 py-1.5" aria-label={t("Etapas da leitura")}>
        <ol aria-live="polite">
          {STEPS.map((s, i) => {
            const state = i < done ? "feito" : i === done ? "agora" : "depois";
            return (
              <li key={s}>
                {i > 0 && <Divider />}
                <div className="flex items-center gap-3 py-3">
                  {state === "feito" ? (
                    <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-action text-on-action">
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                  ) : state === "agora" ? (
                    <motion.span
                      aria-hidden="true"
                      className="size-6 rounded-full border-[2.5px] border-action border-r-transparent"
                      animate={reduce ? undefined : { rotate: 360 }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <span aria-hidden="true" className="size-6 rounded-full border-[1.5px] border-text-2" />
                  )}
                  <span className={`t-body ${state === "depois" ? "text-text-2" : state === "agora" ? "font-semibold text-text" : "text-text"}`}>
                    {t(s)}
                    <span className="sr-only">{state === "feito" ? `, ${t("feito")}` : state === "agora" ? `, ${t("em andamento")}` : ""}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </Card>

      <button type="button" onClick={onCancel} className="t-strong h-12 cursor-pointer rounded-full text-text">
        {t("Cancelar")}
      </button>
    </>
  );
}
