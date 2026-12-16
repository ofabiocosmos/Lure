"use client";

import { Bell, Plus } from "lucide-react";
import { Mark } from "@/components/ui/Mark";
import { IconButton } from "@/components/ui/primitives";
import { plural, t } from "@/lib/i18n";
import { useNotices, useRouter } from "@/lib/store";

/**
 * Header fixo das abas: marca à esquerda, Avisos e Adicionar à direita.
 * Mesmo vidro da barra inferior; o conteúdo passa por trás com desfoque.
 * Sem suporte a desfoque, ou com "reduzir transparência", fica opaco.
 */
export function AppHeader() {
  const { go } = useRouter();
  const { unread } = useNotices();
  return (
    <header
      className="pointer-events-auto flex items-center justify-between border-b border-divider/80 bg-app px-4 pb-2 pt-[52px] supports-[backdrop-filter]:bg-card/20 supports-[backdrop-filter]:backdrop-blur-2xl supports-[backdrop-filter]:backdrop-brightness-110 supports-[backdrop-filter]:backdrop-saturate-200 [@media(prefers-reduced-transparency:reduce)]:bg-app [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none"
      style={{ boxShadow: "inset 0 -1px 0 var(--glass-edge)" }}
    >
      <span className="flex items-center gap-2.5 text-text">
        <Mark size={26} />
        <span className="text-[20px] font-semibold leading-none tracking-[-0.02em]">Scription</span>
      </span>
      <div className="flex items-center gap-2">
        <span className="relative">
          <IconButton
            icon={Bell}
            label={unread ? plural(unread, "Avisos, 1 novo", "Avisos, {n} novos") : t("Avisos")}
            onClick={() => go("/avisos")}
          />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="t-nav pointer-events-none absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-on-danger ring-2 ring-[var(--app)]"
            >
              {unread}
            </span>
          )}
        </span>
        <IconButton data-tour="add" icon={Plus} label={t("Adicionar inscrição")} variant="action" onClick={() => go("/adicionar", "up")} />
      </div>
    </header>
  );
}
