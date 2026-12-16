"use client";

import { Trash2 } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { SubscriptionRow } from "@/components/ui/blocks";
import { Card, Chip, Divider } from "@/components/ui/primitives";
import { Toast } from "@/components/ui/Toast";
import { DiagonalArt } from "@/components/ui/details";
import {
  CATEGORIES,
  type Category,
  getService,
  inTrial,
  money,
  monthlyTotal,
  myPrice,
  parseDate,
  planName,
  shortDate,
  type Subscription,
  trialBadge,
  upcoming,
} from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { plural, t } from "@/lib/i18n";
import { Screen, Title } from "./shared";

export function Subscriptions() {
  const { state, dispatch } = useStore();
  const { go } = useRouter();
  const [filter, setFilter] = useState<Category | "Todas">("Todas");
  const [undo, setUndo] = useState<{ sub: Subscription; index: number; key: number } | null>(null);
  const toastSeq = useRef(0);
  const list = upcoming(state.subs).filter((s) => filter === "Todas" || s.category === filter);
  const trials = list.filter(inTrial).length;

  function remove(sub: Subscription) {
    const index = state.subs.findIndex((s) => s.id === sub.id);
    dispatch({ type: "remove", id: sub.id });
    toastSeq.current += 1;
    setUndo({ sub, index, key: toastSeq.current });
  }

  return (
    <>
      <Screen label={t("Inscrições")} tab>
        <Title>{t("Inscrições")}</Title>

        <div role="group" aria-label={t("Filtrar por categoria")} data-drag-scroll className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
          {(["Todas", ...CATEGORIES] as const).map((c) => (
            <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
              {t(c)}
            </Chip>
          ))}
        </div>

        <div className="flex items-baseline justify-between pt-2" aria-live="polite">
          <span className="t-caption text-text-2">
            {plural(list.length, "1 inscrição", "{n} inscrições")}
            {trials > 0 && ` · ${t("{n} em teste", { n: trials })}`}
          </span>
          <span className="t-number text-text">{t("{v} / mês", { v: money(monthlyTotal(list)) })}</span>
        </div>

        {list.length === 0 ? (
          <Card className="flex flex-col items-center gap-1 px-5 py-8 text-center">
            <DiagonalArt />
            <p className="t-strong pt-2 text-text">{filter === "Todas" ? t("Nenhuma inscrição ainda") : t("Nenhuma inscrição em {c}", { c: t(filter) })}</p>
            <p className="t-caption pt-1 text-text-2">{t("Use o botão + para adicionar.")}</p>
          </Card>
        ) : (
          <Card className="px-4 py-1">
            <p className="sr-only">{t("Arraste uma inscrição para a esquerda para excluir.")}</p>
            <ul>
              <AnimatePresence initial={false}>
                {list.map((s, i) => (
                  <motion.li
                    key={s.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ type: "spring", stiffness: 500, damping: 42 }}
                  >
                    {i > 0 && <Divider />}
                    <SwipeToDelete name={s.name} onDelete={() => remove(s)}>
                      <SubscriptionRow
                        logo={getService(s.serviceId)?.logo ?? null}
                        name={s.name}
                        meta={[planName(s), t(s.category), shortDate(parseDate(s.nextDate)), s.split ? plural(s.split.people.length - 1, "dividido com 1", "dividido com {n}") : null].filter(Boolean).join(" · ")}
                        price={myPrice(s)}
                        badge={trialBadge(s)}
                        onClick={() => go(`/inscricao/${s.id}`)}
                      />
                    </SwipeToDelete>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Card>
        )}
      </Screen>

      <AnimatePresence>
        {undo && (
          <Toast
            key={undo.key}
            message={t("{name} excluída", { name: undo.sub.name })}
            action={t("Desfazer")}
            onAction={() => {
              dispatch({ type: "restore", sub: undo.sub, index: undo.index });
              setUndo(null);
            }}
            onDone={() => setUndo(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

const ACTION_W = 88;

/**
 * Deslizar para excluir, como no Spotify: a área vermelha cresce junto com a linha que sai, do tamanho exato do espaço
 * aberto, e o ícone fica colado na borda da linha. Soltou antes da metade: para no botão Excluir. Soltou depois da
 * metade (ou num deslize rápido): a linha sai inteira e a inscrição é excluída, com Desfazer.
 * Alternativa sem gesto: abrir a inscrição e tocar em Excluir.
 */
function SwipeToDelete({ name, onDelete, children }: { name: string; onDelete: () => void; children: React.ReactNode }) {
  const x = useMotionValue(0);
  const box = useRef<HTMLDivElement>(null);
  const width = useTransform(x, (v) => Math.max(0, -v));
  // A área só aparece quando a linha sai do lugar (evita um filete vermelho na borda).
  const opacity = useTransform(x, [-12, -2], [1, 0]);
  const [open, setOpen] = useState(false);
  const dragged = useRef(false);
  const reduce = useReducedMotion();
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 500, damping: 40 };

  const settle = (to: number) => {
    setOpen(to !== 0);
    animate(x, to, spring);
  };
  const remove = () => {
    const w = box.current?.offsetWidth ?? 360;
    animate(x, -w, reduce ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }).then(onDelete);
  };

  return (
    <div ref={box} className="relative overflow-hidden rounded-md">
      <motion.button
        type="button"
        onClick={remove}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        aria-label={t("Excluir {name}", { name })}
        className="t-caption absolute inset-y-1 right-0 flex cursor-pointer items-center justify-start overflow-hidden rounded-md bg-danger font-semibold text-on-danger"
        style={{ width, opacity }}
      >
        <span className="flex w-[88px] shrink-0 flex-col items-center justify-center gap-1">
          <Trash2 size={20} strokeWidth={1.75} aria-hidden="true" />
          {t("Excluir")}
        </span>
      </motion.button>
      <motion.div
        className="relative bg-card"
        style={{ x, touchAction: "pan-y" }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -1000, right: 0 }}
        dragElastic={{ left: 0, right: 0 }}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={(_, info) => {
          const w = box.current?.offsetWidth ?? 360;
          if (x.get() < -w / 2 || info.velocity.x < -900) {
            setOpen(false);
            remove();
            return;
          }
          settle(x.get() < -ACTION_W / 2 ? -ACTION_W : 0);
        }}
        onClickCapture={(e) => {
          // Um arraste não vale como toque; com a ação aberta, o toque só fecha.
          if (dragged.current || open) {
            e.stopPropagation();
            e.preventDefault();
            dragged.current = false;
            if (open) settle(0);
          }
        }}
        onPointerDown={() => {
          dragged.current = false;
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
