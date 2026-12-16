"use client";

import { ChevronLeft, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PlanOption } from "@/components/ui/blocks";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, Checkbox, Divider, IconButton } from "@/components/ui/primitives";
import { brl, getService, inTrial, money, myPrice, parseDate, planName, relative, reminderText, shortDate, trialProgress } from "@/lib/data";
import { getLang, plural, t } from "@/lib/i18n";
import { useRouter, useStore } from "@/lib/store";
import { Screen, TopBar } from "./shared";

export function Detail({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const { go, back } = useRouter();
  const [confirm, setConfirm] = useState(false);
  const sub = state.subs.find((s) => s.id === id);

  if (!sub) {
    return (
      <Screen label={t("Detalhe")}>
        <TopBar left={<IconButton icon={ChevronLeft} label={t("Voltar")} onClick={() => back("/inscricoes")} />} title={t("Detalhe")} />
        <p className="t-body pt-6 text-text-2">{t("Esta inscrição não existe mais.")}</p>
      </Screen>
    );
  }

  const svc = getService(sub.serviceId);
  const plan = planName(sub);
  const next = parseDate(sub.nextDate);
  // Planos comparam o preço cheio por mês, não só a sua parte.
  const current = sub ? (sub.cycle === "anual" ? sub.price / 12 : sub.price) : 0;
  const plans = svc ? [...svc.plans].sort((a, b) => a.price - b.price) : [];
  const trial = inTrial(sub) ? trialProgress(sub) : null;
  const per = sub.cycle === "anual" ? t("ano") : t("mês");
  const split = sub.split;
  const days = sub.reminderDays ?? 1;
  const rows: [string, string][] = trial
    ? [
        [t("Fim do teste"), `${shortDate(next)} · ${relative(next)}`],
        [t("Depois do teste"), `${brl(myPrice(sub))} / ${per}`],
        [t("Aviso"), sub.reminder && state.reminders ? reminderText(days) : t("Desligado")],
      ]
    : [
        ...(split ? [[t("Valor total"), `${money(sub.price)} · ${plural(split.people.length, "1 pessoa", "{n} pessoas")}`] as [string, string]] : []),
        [t("Próxima cobrança"), `${shortDate(next)} · ${relative(next)}`],
        [t("Ciclo"), sub.cycle === "anual" ? t("Anual") : t("Mensal")],
        [t("Lembrete"), sub.reminder && state.reminders ? reminderText(days) : t("Desligado")],
      ];
  const paidCount = split ? split.people.slice(1).filter((p) => p.paid).length : 0;
  const setPaid = (id: string, paid: boolean) =>
    split && dispatch({ type: "update", sub: { ...sub, split: { ...split, people: split.people.map((p) => (p.id === id ? { ...p, paid } : p)) } } });

  return (
    <>
      <Screen label={t("Detalhe de {name}", { name: sub.name })}>
        <TopBar left={<IconButton icon={ChevronLeft} label={t("Voltar")} onClick={() => back("/inscricoes")} />} title={t("Detalhe")} />

        <div className="flex items-center gap-4 pt-1">
          <Logo logo={svc?.logo ?? null} name={sub.name} size={64} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="t-title-lg truncate text-text">{sub.name}</h2>
            <p className="t-caption text-text-2">
              {t(sub.category)}
              {plan ? ` · ${t("plano {p}", { p: plan })}` : ""}
              {trial ? ` · ${t("teste grátis")}` : ""}
            </p>
          </div>
        </div>

        <Card className="flex flex-col gap-1 p-5">
          <span className="t-caps text-text-2">{trial ? t("Hoje você paga") : split ? t("Sua parte") : t("Você paga")}</span>
          <p className="flex items-baseline gap-2">
            <span className="t-number-lg text-text">{money(trial ? 0 : myPrice(sub))}</span>
            <span className="t-caption text-text-2">{trial ? t("reais · teste grátis") : t("reais / {per}", { per })}</span>
          </p>
          {trial && (
            <div className="flex flex-col gap-2 pt-2">
              <div
                role="progressbar"
                aria-label={t("Andamento do teste grátis")}
                aria-valuemin={1}
                aria-valuemax={trial.total}
                aria-valuenow={trial.day}
                aria-valuetext={t("Dia {a} de {b}", { a: trial.day, b: trial.total })}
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
                {t("Dia {a} de {b} · começou em {d}", { a: trial.day, b: trial.total, d: shortDate(parseDate(sub.trial!.start)) })}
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

        {split && (
          <Card className="px-4 pb-1 pt-4" aria-labelledby="dividido">
            <div className="flex items-baseline justify-between">
              <h2 id="dividido" className="t-caps text-text-2">
                {t("Dividido com")}
              </h2>
              <span className="t-caption text-text-2">{t("{a} de {b} pagaram", { a: paidCount, b: split.people.length - 1 })}</span>
            </div>
            <ul className="pt-1">
              {split.people.map((p, i) => (
                <li key={p.id}>
                  {i > 0 && <Divider />}
                  <div className="flex min-h-14 items-center gap-3 py-2.5">
                    <span
                      aria-hidden="true"
                      className={`t-caption flex size-9 shrink-0 items-center justify-center rounded-full font-semibold ${i === 0 ? "bg-action text-on-action" : "bg-subtle text-text"}`}
                    >
                      {(i === 0 ? t("Você") : p.name).slice(0, 2).toUpperCase()}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="t-strong truncate text-text">{i === 0 ? t("Você") : p.name}</span>
                      <span className="t-caption text-text-2">{i === 0 ? t("Sua parte") : p.paid ? t("Pagou") : t("Ainda não pagou")}</span>
                    </span>
                    <span className="t-number text-text">{money(p.share)}</span>
                    {i === 0 ? (
                      <span className="size-6 shrink-0" aria-hidden="true" />
                    ) : (
                      <Checkbox aria-label={t("{name} já pagou", { name: p.name })} checked={p.paid} onChange={(e) => setPaid(p.id, e.target.checked)} />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {plans.length > 0 && (
          <section className="flex flex-col gap-3 pt-2" aria-labelledby="planos">
            <div className="flex flex-col gap-0.5">
              <h2 id="planos" className="t-title-md text-text">
                {getLang() === "pt" ? `Planos ${sub.name === "Netflix" || sub.name === "Smart Fit" ? "da" : "do"} ${sub.name}` : t("Planos de {name}", { name: sub.name })}
              </h2>
              <p className="t-caption text-text-2">{t("Compare com o seu plano para economizar ou fazer upgrade.")}</p>
            </div>
            <ul className="flex flex-col gap-2">
              {plans.map((p) => (
                <PlanOption key={p.id} name={t(p.name)} price={p.price} isCurrent={p.id === sub.planId} delta={p.price - current} />
              ))}
            </ul>
          </section>
        )}

        <div className="flex gap-3 pt-1">
          <Button variant="secondary" className="flex-1" onClick={() => go(`/inscricao/${sub.id}/editar`)}>
            {t("Editar")}
          </Button>
          <Button variant="destructive" className="flex-1" onClick={() => setConfirm(true)}>
            {t("Excluir")}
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
          {t("Excluir {name} do Scription?", { name })}
        </h2>
        <p id="del-desc" className="t-body text-text-2">
          {t("Ela sai do total, do orçamento e do calendário. Isso não cancela a assinatura de {name}: para cancelar, faça no próprio serviço.", { name })}
        </p>
        <Button variant="destructive" onClick={onConfirm}>
          {t("Excluir inscrição")}
        </Button>
        <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
          {t("Cancelar")}
        </Button>
      </motion.div>
    </div>
  );
}
