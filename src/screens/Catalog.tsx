"use client";

import { ChevronRight, ImageUp, type LucideIcon, Pencil, Plus, Search, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useId, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Card, Chip, Divider, IconButton } from "@/components/ui/primitives";
import { Sheet } from "@/components/ui/Sheet";
import { CATEGORIES, type Category, SERVICES, type Service } from "@/lib/data";
import { plural, t } from "@/lib/i18n";
import { useRouter } from "@/lib/store";
import { Screen, TopBar } from "./shared";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Escolher serviço: busca, filtro por categoria e grade de logos. */
export function Catalog() {
  const { go, back } = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Category | "Todos">("Todos");
  const searchId = useId();
  const [sheet, setSheet] = useState(false);

  const q = norm(query.trim());
  const matches = SERVICES.filter((s) => (filter === "Todos" || s.category === filter) && (!q || norm(s.name).includes(q)));
  const groups = CATEGORIES.map((c) => ({
    c,
    items: matches.filter((s) => s.category === c),
  })).filter((g) => g.items.length);

  const other = () => go(query.trim() ? `/adicionar/outro/${encodeURIComponent(query.trim())}` : "/adicionar/outro");

  return (
    <>
    <Screen label={t("Escolher serviço")} withNav>
      <TopBar left={<IconButton icon={X} label={t("Fechar")} variant="ghost" onClick={() => back("/painel")} />} title={t("Escolher serviço")} />

      <div className="field flex h-[52px] items-center gap-3 rounded-full border border-divider bg-card px-4">
        <Search size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />
        <label htmlFor={searchId} className="sr-only">
          {t("Buscar serviço")}
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Buscar serviço")}
          autoComplete="off"
          className="t-body min-w-0 flex-1 bg-transparent text-[16px] text-text outline-none placeholder:text-text-2"
        />
      </div>

      {/* Linha rolável: os filtros não empurram a grade para baixo. */}
      <div role="group" aria-label={t("Filtrar por categoria")} data-drag-scroll className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {(["Todos", ...CATEGORIES] as const).map((c) => (
          <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
            {t(c)}
          </Chip>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {plural(matches.length, "1 serviço", "{n} serviços")}
      </p>

      {groups.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 px-5 py-8 text-center">
          <p className="t-strong text-text">{t("Nenhum serviço encontrado")}</p>
          <p className="t-caption text-text-2">{t("Confira a busca ou adicione “{q}” como outro serviço.", { q: query.trim() })}</p>
        </Card>
      ) : (
        groups.map(({ c, items }, i) => (
          <section key={c} aria-labelledby={`cat-${c}`} className="flex flex-col gap-3 pt-1">
            {i > 0 && (
              <div className="pb-2">
                <Divider />
              </div>
            )}
            <h2 id={`cat-${c}`} className="t-caps text-text-2">
              {t(c)}
            </h2>
            {/* Cada categoria rola para o lado; o último app fica cortado na borda para mostrar que tem mais. */}
            <ul data-drag-scroll className="no-scrollbar -mx-4 flex snap-x snap-proximity gap-[14px] overflow-x-auto scroll-px-4 px-4 pb-1">
              {items.map((s) => (
                <li key={s.id} className="w-[74px] shrink-0 snap-start">
                  <Tile service={s} onPick={() => go(`/adicionar/${s.id}`)} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {/* Espaço para a lista não terminar embaixo do "Não encontrou?" fixo. */}
      <div className="h-6" aria-hidden="true" />
    </Screen>

      {/* Fixo no rodapé enquanto a lista rola; o degradê esconde o que passa por baixo. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-b from-transparent via-[var(--app)] via-30% to-[var(--app)] px-4 pb-8 pt-7">
        <OptionCard
          className="pointer-events-auto shadow-card"
          icon={Plus}
          title={t("Não encontrou?")}
          body={t("Envie prints da tela ou digite o nome.")}
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
        />
      </div>

      <AnimatePresence>
        {sheet && (
          <Sheet title={t("Não encontrou?")} description={t("Escolha como adicionar o serviço.")} onClose={() => setSheet(false)}>
            <div className="flex flex-col gap-3">
              <OptionCard icon={Pencil} title={t("Digitar o nome")} body={t("Preencha nome, valor e data da cobrança.")} onClick={other} />
              <OptionCard
                icon={ImageUp}
                title={t("Enviar prints")}
                body={t("Mande prints da fatura ou da loja de apps. A IA encontra as assinaturas.")}
                onClick={() => go("/adicionar/prints")}
              />
            </div>
          </Sheet>
        )}
      </AnimatePresence>
    </>
  );
}

function OptionCard({
  icon: Icon,
  title,
  body,
  className = "",
  ...rest
}: {
  icon: LucideIcon;
  title: string;
  body: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-md border border-border-card bg-card px-4 py-3 text-left transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100 ${className}`}
      {...rest}
    >
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-text">
        <Icon size={20} strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="t-strong text-text">{title}</span>
        <span className="t-caption text-text-2">{body}</span>
      </span>
      <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />
    </button>
  );
}

function Tile({ service, onPick }: { service: Service; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-md py-1 transition-transform duration-150 ease-out active:scale-[0.95] motion-reduce:active:scale-100"
    >
      <Logo logo={service.logo} name={service.name} size={64} />
      <span className="t-caption line-clamp-2 text-center text-text">{service.name}</span>
    </button>
  );
}
