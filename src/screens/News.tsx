"use client";

import { ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, Chip } from "@/components/ui/primitives";
import { getService, NEWS } from "@/lib/data";
import { useRouter, useStore } from "@/lib/store";
import { DiagonalArt } from "@/components/ui/details";
import { t } from "@/lib/i18n";
import { Screen, Title } from "./shared";

/** Novidades: notícias só dos serviços que a pessoa cadastrou. */
export function News() {
  const { state } = useStore();
  const { go } = useRouter();
  const mine = new Set(state.subs.map((s) => s.serviceId));
  const feed = NEWS.filter((n) => mine.has(n.serviceId));
  const services = Array.from(new Set(feed.map((n) => n.serviceId)));
  const [filter, setFilter] = useState<string>("todas");
  const list = feed.filter((n) => filter === "todas" || n.serviceId === filter);

  return (
    <Screen label={t("Novidades")} tab>
      <Title>{t("Novidades")}</Title>
      <p className="t-body -mt-1 text-text-2">{t("Notícias dos serviços que você assina.")}</p>

      {!state.alerts.news ? (
        <Empty
          title={t("Notícias desligadas")}
          body={t("Você desligou as notícias dos seus serviços em Ajustes.")}
          action={<Button variant="secondary" onClick={() => go("/ajustes", "tab")}>{t("Abrir Ajustes")}</Button>}
        />
      ) : feed.length === 0 ? (
        <Empty
          title={t("Nada por aqui ainda")}
          body={t("Adicione suas assinaturas para ver as notícias de cada serviço.")}
          action={<Button onClick={() => go("/adicionar", "up")}>{t("Adicionar inscrição")}</Button>}
        />
      ) : (
        <>
          <div role="group" aria-label={t("Filtrar por serviço")} data-drag-scroll className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
            <Chip selected={filter === "todas"} onClick={() => setFilter("todas")} className="shrink-0">
              {t("Todas")}
            </Chip>
            {services.map((id) => (
              <Chip key={id} selected={filter === id} onClick={() => setFilter(id)} className="shrink-0">
                {getService(id)?.name ?? id}
              </Chip>
            ))}
          </div>

          <ul className="flex flex-col gap-3" aria-live="polite">
            {list.map((n, i) => {
              const svc = getService(n.serviceId);
              return (
                <motion.li
                  key={n.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, type: "spring", stiffness: 380, damping: 34 }}
                >
                  <button
                    type="button"
                    onClick={() => go(`/novidades/${n.id}`)}
                    className="flex w-full cursor-pointer flex-col gap-3 rounded-lg border border-border-card bg-card p-5 text-left shadow-card transition-transform duration-150 active:scale-[0.985] motion-reduce:active:scale-100"
                  >
                    <span className="flex w-full items-center gap-3">
                      <Logo logo={svc?.logo ?? null} name={svc?.name ?? ""} size={40} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="t-strong text-text">{svc?.name}</span>
                        <span className="t-caption text-text-2">{t(n.when)}</span>
                      </span>
                      <span className="t-nav shrink-0 rounded-full bg-subtle px-2 py-0.5 text-text">{t(n.tag)}</span>
                    </span>
                    <span className="t-title-md text-text">{t(n.title)}</span>
                    <span className="t-body text-text-2">{t(n.body)}</span>
                    <span className="t-strong inline-flex items-center gap-1 text-text">
                      {t("Ler notícia completa")}
                      <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </>
      )}
    </Screen>
  );
}

function Empty({ title, body, action }: { title: string; body: string; action: React.ReactNode }) {
  return (
    <Card className="flex flex-col items-center gap-3 px-5 py-8 text-center">
      <DiagonalArt />
      <p className="t-strong text-text">{title}</p>
      <p className="t-caption text-text-2">{body}</p>
      <div className="flex w-full flex-col">{action}</div>
    </Card>
  );
}
