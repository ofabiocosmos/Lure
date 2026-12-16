"use client";

import { ChevronLeft, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PlanOption } from "@/components/ui/blocks";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, Divider, IconButton } from "@/components/ui/primitives";
import { brl, getService, inTrial, money, monthlyValue, parseDate, planName, relative, shortDate, trialProgress } from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { Screen, TopBar } from "./shared";

export function Detail({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const { go, back } = useRouter();
  const [confirm, setConfirm] = useState(false);
  const sub = state.subs.find((s) => s.id === id);

  if (!sub) {
    return (
      <Screen label="Detalhe">
        <TopBar left={<IconButton icon={ChevronLeft} label="Voltar" onClick={() => back("/inscricoes")} />} title="Detalhe" />
        <p className="t-body pt-6 text-text-2">Esta inscrição não existe mais.</p>
      </Screen>
    );
  }

  const svc = getService(sub.serviceId);
  const plan = planName(sub);
  const next = parseDate(sub.nextDate);
  const current = monthlyValue(sub);
  const plans = svc ? [...svc.plans].sort((a, b) => a.price - b.price) : [];
  const trial = inTrial(sub) ? trialProgress(sub) : null;
  const per = sub.cycle === "anual" ? "ano" : "mês";
  const rows: [string, string][] = trial
    ? [
        ["Fim do teste", `${shortDate(next)} · ${relative(next)}`],
        ["Depois do teste", `${brl(sub.price)} / ${per}`],
        ["Aviso", sub.reminder && state.reminders ? "2 dias antes do fim" : "Desligado"],
      ]
    : [
        ["Próxima cobrança", `${shortDate(next)} · ${relative(next)}`],
        ["Ciclo", sub.cycle === "anual" ? "Anual" : "Mensal"],
        ["Lembrete", sub.reminder && state.reminders ? "1 dia antes" : "Desligado"],
      ];

  return (
    <>
      <Screen label={`Detalhe de ${sub.name}`}>
        <TopBar left={<IconButton icon={ChevronLeft} label="Voltar" onClick={() => back("/inscricoes")} />} title="Detalhe" />

        <div className="flex items-center gap-4 pt-1">
          <Logo logo={svc?.logo ?? null} name={sub.name} size={64} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="t-title-lg truncate text-text">{sub.name}</h2>
            <p className="t-caption text-text-2">
              {sub.category}
              {plan ? ` · plano ${plan}` : ""}
              {trial ? " · teste grátis" : ""}
            </p>
          </div>
        </div>

        <Card className="flex flex-col gap-1 p-5">
          <span className="t-caps text-text-2">{trial ? "Hoje você paga" : "Você paga"}</span>
          <p className="flex items-baseline gap-2">
            <span className="t-number-lg text-text">{money(trial ? 0 : sub.price)}</span>
            <span className="t-caption text-text-2">{trial ? "reais · teste grátis" : `reais / ${per}`}</span>
          </p>
          {trial && (
            <div className="flex flex-col gap-2 pt-2">
              <div
                role="progressbar"
                aria-label="Andamento do teste grátis"
                aria-valuemin={1}
                aria-valuemax={trial.total}
                aria-valuenow={trial.day}
                aria-valuetext={`Dia ${trial.day} de ${trial.total}`}
                className="h-2 w-full overflow-hidden rounded-full bg-divider"
              >
                <motion.div
                  className="h-full origin-left rounded-full bg-action"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: trial.day / trial.total }}
                  transition={{ type: "spring", stiffness: 200, damping: 30 }}
                />
              </div>
              <span className="t-caption text-text-2">
                Dia {trial.day} de {trial.total} · começou em {shortDate(parseDate(sub.trial!.start))}
              </span>
            </div>
          )}
          <div className="py-2">
            <Divider />
          </div>
          <dl className="flex flex-col">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-1">
                <dt className="t-caption text-text-2">{k}</dt>
                <dd className="t-strong text-text">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {plans.length > 0 && (
          <section className="flex flex-col gap-3 pt-2" aria-labelledby="planos">
            <div className="flex flex-col gap-0.5">
              <h2 id="planos" className="t-title-md text-text">
                Planos {sub.name === "Netflix" || sub.name === "Smart Fit" ? "da" : "do"} {sub.name}
              </h2>
              <p className="t-caption text-text-2">Compare com o seu plano para economizar ou fazer upgrade.</p>
            </div>
            <ul className="flex flex-col gap-2">
              {plans.map((p) => (
                <PlanOption key={p.id} name={p.name} price={p.price} isCurrent={p.id === sub.planId} delta={p.price - current} />
              ))}
            </ul>
            <p className="t-caption text-text-2">Valores de referência. Confira o preço atual no site do serviço.</p>
          </section>
        )}

        <div className="flex gap-3 pt-1">
          <Button variant="secondary" className="flex-1" onClick={() => go(`/inscricao/${sub.id}/editar`)}>
            Editar
          </Button>
          <Button variant="destructive" className="flex-1" onClick={() => setConfirm(true)}>
            Excluir
          </Button>
        </div>
      </Screen>

      <AnimatePresence>
        {confirm && (
          <ConfirmDelete
            name={sub.name}
            onCancel={() => setConfirm(false)}
            onConfirm={() => {
              dispatch({ type: "remove", id: sub.id });
              go("/inscricoes", "back");
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function ConfirmDelete({ name, onCancel, onConfirm }: { name: string; onCancel: () => void; onConfirm: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const cancelCb = useRef(onCancel);
  useEffect(() => {
    cancelCb.current = onCancel;
  });

  // Só ao abrir e sem rolar a tela de fundo (mesma correção da folha inferior).
  useEffect(() => {
    cancelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancelCb.current();
      if (e.key === "Tab" && boxRef.current) {
        const f = boxRef.current.querySelectorAll<HTMLElement>("button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="absolute inset-0 z-30 overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onCancel}
        aria-hidden="true"
      />
      <motion.div
        ref={boxRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="del-title"
        aria-describedby="del-desc"
        className="absolute inset-x-4 bottom-6 flex flex-col gap-3 rounded-xl bg-card p-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24, transition: { duration: 0.15 } }}
        transition={{ type: "spring", stiffness: 380, damping: 34 }}
      >
        <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-subtle text-danger">
          <Trash2 size={24} strokeWidth={1.75} />
        </span>
        <h2 id="del-title" className="t-title-md text-text">
          Excluir {name} do Scription?
        </h2>
        <p id="del-desc" className="t-body text-text-2">
          Ela sai do total, do orçamento e do calendário. Isso não cancela a assinatura {name === "Netflix" ? "na" : "no"} {name} — para cancelar, faça no próprio serviço.
        </p>
        <Button variant="destructive" onClick={onConfirm}>
          Excluir inscrição
        </Button>
        <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </motion.div>
    </div>
  );
}
