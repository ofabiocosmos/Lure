"use client";

import { ChevronRight, Plus, Search, X } from "lucide-react";
import { useId, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Card, Chip, IconButton } from "@/components/ui/primitives";
import { CATEGORIES, type Category, SERVICES, type Service } from "@/lib/data";
import { useRouter } from "@/lib/store";
import { Screen, TopBar } from "./shared";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Escolher serviço: busca, filtro por categoria e grade de logos. */
export function Catalog() {
  const { go, back } = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Category | "Todos">("Todos");
  const searchId = useId();

  const q = norm(query.trim());
  const matches = SERVICES.filter((s) => (filter === "Todos" || s.category === filter) && (!q || norm(s.name).includes(q)));
  const groups = CATEGORIES.map((c) => ({ c, items: matches.filter((s) => s.category === c) })).filter((g) => g.items.length);

  const other = () => go(query.trim() ? `/adicionar/outro/${encodeURIComponent(query.trim())}` : "/adicionar/outro");

  return (
    <Screen label="Escolher serviço">
      <TopBar left={<IconButton icon={X} label="Fechar" variant="ghost" onClick={() => back("/painel")} />} title="Escolher serviço" />

      <div className="field flex h-[52px] items-center gap-3 rounded-full border border-divider bg-card px-4">
        <Search size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />
        <label htmlFor={searchId} className="sr-only">
          Buscar serviço
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar serviço"
          autoComplete="off"
          className="t-body min-w-0 flex-1 bg-transparent text-[16px] text-text outline-none placeholder:text-text-2"
        />
      </div>

      {/* Linha rolável: os filtros não empurram a grade para baixo. */}
      <div role="group" aria-label="Filtrar por categoria" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {(["Todos", ...CATEGORIES] as const).map((c) => (
          <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
            {c}
          </Chip>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {matches.length} {matches.length === 1 ? "serviço" : "serviços"}
      </p>

      {groups.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 px-5 py-8 text-center">
          <p className="t-strong text-text">Nenhum serviço encontrado</p>
          <p className="t-caption text-text-2">Confira a busca ou adicione “{query.trim()}” como outro serviço.</p>
        </Card>
      ) : (
        groups.map(({ c, items }) => (
          <section key={c} aria-labelledby={`cat-${c}`} className="flex flex-col gap-3 pt-2">
            <h2 id={`cat-${c}`} className="t-caps text-text-2">
              {c}
            </h2>
            <ul className="grid grid-cols-4 gap-x-2 gap-y-4">
              {items.map((s) => (
                <li key={s.id}>
                  <Tile service={s} onPick={() => go(`/adicionar/${s.id}`)} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <button
        type="button"
        onClick={other}
        className="mt-2 flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-md border border-border-card bg-card px-4 py-3 text-left transition-transform duration-150 active:scale-[0.98] motion-reduce:active:scale-100"
      >
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-text">
          <Plus size={20} strokeWidth={1.75} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="t-strong text-text">Não encontrou?</span>
          <span className="t-caption text-text-2">Adicione outro serviço pelo nome.</span>
        </span>
        <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />
      </button>
    </Screen>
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
