"use client";

import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { t } from "@/lib/i18n";
import { useStore } from "@/lib/store";

const STEPS = [
  {
    target: "total",
    title: "Seu mês num número",
    body: "Toque no total para abrir os Insights: projeções, histórico de preços e o que dá para economizar.",
  },
  {
    target: "add",
    title: "Adicione o que você assina",
    body: "Escolha o app na lista. Se não achar, envie prints da tela do celular e o Scription encontra os apps.",
  },
  {
    target: "insights",
    title: "Entenda seus gastos",
    body: "Toque no total ou em Insights para ver projeções, distribuição, histórico de preços e onde dá para economizar.",
  },
  {
    target: "nav-inscricoes",
    title: "Tudo das suas inscrições",
    body: "Em Inscrições, deslize uma linha para excluir. Toque numa inscrição para editar, mudar o lembrete ou dividir o pagamento.",
  },
];

type Box = { x: number; y: number; w: number; h: number; r: number };
const PAD = 6;

/** Tour do Painel: escurece a tela e deixa só a parte explicada à mostra, com uma dica embaixo ou em cima. */
export function Tour({ step }: { step: number }) {
  const { dispatch } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [height, setHeight] = useState(844);
  const s = STEPS[step];
  const last = step === STEPS.length - 1;
  const close = () => dispatch({ type: "tour", step: null });

  useLayoutEffect(() => {
    const root = ref.current?.parentElement?.closest<HTMLElement>("[data-app-root]");
    if (!root) return;
    let el: HTMLElement | null = null;
    let tries = 0;
    let timer = 0;
    const measure = () => {
      if (!el) return;
      const rr = root.getBoundingClientRect();
      const scale = rr.width / root.offsetWidth || 1; // a moldura do celular pode estar reduzida
      const r = el.getBoundingClientRect();
      const radius = parseFloat(getComputedStyle(el).borderRadius) || 16;
      setHeight(root.offsetHeight);
      setBox({
        x: (r.left - rr.left) / scale - PAD,
        y: (r.top - rr.top) / scale - PAD,
        w: r.width / scale + PAD * 2,
        h: r.height / scale + PAD * 2,
        r: radius + PAD,
      });
    };
    // O Painel pode ainda estar entrando: procura o alvo até ele aparecer e esperar a animação.
    const find = () => {
      el = root.querySelector<HTMLElement>(`[data-tour="${s.target}"]`);
      if (el) {
        el.scrollIntoView({ block: "nearest" });
        measure();
        timer = window.setTimeout(measure, 450);
      } else if (tries++ < 40) {
        timer = window.setTimeout(find, 50);
      } else {
        dispatch({ type: "tour", step: null });
      }
    };
    find();
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
    };
  }, [s.target, dispatch]);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dispatch({ type: "tour", step: null });
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, dispatch]);

  const below = box ? box.y + box.h / 2 < height / 2 : true;
  const spring = { type: "spring" as const, stiffness: 320, damping: 34 };

  return (
    <div ref={ref} className="absolute inset-0 z-30 overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body">
      {box && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0"
          initial={false}
          animate={{ x: box.x, y: box.y, width: box.w, height: box.h, borderRadius: box.r }}
          transition={spring}
          style={{ boxShadow: "0 0 0 2000px rgb(0 0 0 / 0.55)" }}
        />
      )}
      {/* Toques fora da dica não chegam ao app enquanto o tour está aberto. */}
      <div className="absolute inset-0" aria-hidden="true" />
      {box && (
        <motion.div
          key={step}
          className="absolute inset-x-4 flex flex-col gap-2 rounded-xl bg-card p-5 shadow-card"
          style={below ? { top: box.y + box.h + 14 } : { bottom: height - box.y + 14 }}
          initial={{ opacity: 0, y: below ? 12 : -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
        >
          <span className="t-caption text-text-2">{t("{a} de {b}", { a: step + 1, b: STEPS.length })}</span>
          <h2 id="tour-title" tabIndex={-1} className="t-title-md text-text outline-none">
            {t(s.title)}
          </h2>
          <p id="tour-body" className="t-body text-text-2">
            {t(s.body)}
          </p>
          <div className="flex items-center justify-between pt-2">
            {last ? (
              <span />
            ) : (
              <button type="button" onClick={close} className="t-strong -ml-2 h-11 cursor-pointer rounded-full px-2 text-text">
                {t("Pular tour")}
              </button>
            )}
            <Button className="h-11" onClick={() => (last ? close() : dispatch({ type: "tour", step: step + 1 }))}>
              {last ? t("Começar") : t("Próximo")}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
