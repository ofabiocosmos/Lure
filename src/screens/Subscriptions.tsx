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
  parseDate,
  planName,
  shortDate,
  type Subscription,
  trialBadge,
  upcoming,
} from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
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
      <Screen label="Inscrições" tab>
        <Title>Inscrições</Title>

        <div role="group" aria-label="Filtrar por categoria" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
          {(["Todas", ...CATEGORIES] as const).map((c) => (
            <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
              {c}
            </Chip>
          ))}
        </div>

        <div className="flex items-baseline justify-between pt-2" aria-live="polite">
          <span className="t-caption text-text-2">
            {list.length} {list.length === 1 ? "inscrição" : "inscrições"}
            {trials > 0 && ` · ${trials} em teste`}
          </span>
          <span className="t-number text-text">{money(monthlyTotal(list))} / mês</span>
        </div>

        {list.length === 0 ? (
          <Card className="flex flex-col items-center gap-1 px-5 py-8 text-center">
            <DiagonalArt />
            <p className="t-strong pt-2 text-text">Nenhuma inscrição {filter === "Todas" ? "ainda" : `em ${filter}`}</p>
            <p className="t-caption pt-1 text-text-2">Use o botão + para adicionar.</p>
          </Card>
        ) : (
          <Card className="px-4 py-1">
            <p className="sr-only">Arraste uma inscrição para a esquerda para excluir.</p>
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
                        meta={[planName(s), s.category, shortDate(parseDate(s.nextDate))].filter(Boolean).join(" · ")}
                        price={s.price}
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
            message={`${undo.sub.name} excluída`}
            action="Desfazer"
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
 * Arrastar para a esquerda mostra "Excluir"; arrastar até o fim exclui direto.
 * Alternativa sem gesto: abrir a inscrição e tocar em Excluir.
 */
function SwipeToDelete({ name, onDelete, children }: { name: string; onDelete: () => void; children: React.ReactNode }) {
  const x = useMotionValue(0);
  // A ação só aparece quando a linha sai do lugar (evita um filete vermelho na borda).
  const actionOpacity = useTransform(x, [-12, -2], [1, 0]);
  const [open, setOpen] = useState(false);
  const dragged = useRef(false);
  const reduce = useReducedMotion();
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 500, damping: 40 };

  const settle = (to: number) => {
    setOpen(to !== 0);
    animate(x, to, spring);
  };

  return (
    <div className="relative overflow-hidden rounded-md">
      <motion.button
        type="button"
        onClick={onDelete}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        aria-label={`Excluir ${name}`}
        className="t-caption absolute inset-y-1 right-0 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md bg-danger font-semibold text-on-action"
        style={{ width: ACTION_W, opacity: actionOpacity }}
      >
        <Trash2 size={20} strokeWidth={1.75} aria-hidden="true" />
        Excluir
      </motion.button>
      <motion.div
        className="relative bg-card"
        style={{ x, touchAction: "pan-y" }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -ACTION_W, right: 0 }}
        dragElastic={{ left: 0.5, right: 0 }}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -ACTION_W * 1.8 || info.velocity.x < -900) {
            animate(x, -400, reduce ? { duration: 0 } : { duration: 0.18 });
            onDelete();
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
