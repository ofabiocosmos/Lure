"use client";

import { CalendarDays, LayoutGrid, List, Newspaper, SlidersHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "@/lib/store";

const ITEMS = [
  { path: "/painel", label: "Painel", icon: LayoutGrid },
  { path: "/inscricoes", label: "Inscrições", icon: List },
  { path: "/calendario", label: "Calendário", icon: CalendarDays },
  { path: "/novidades", label: "Novidades", icon: Newspaper },
  { path: "/ajustes", label: "Ajustes", icon: SlidersHorizontal },
];

/** Barra flutuante: ícone + texto em todos os itens; a tela atual tem aria-current. */
export function NavBar({ active }: { active: string }) {
  const { go } = useRouter();
  return (
    <nav
      aria-label="Principal"
      className="pointer-events-auto mx-4 mb-4 flex h-20 items-center justify-between rounded-xl border border-border-card bg-card px-1 py-2 shadow-card"
    >
      {ITEMS.map(({ path, label, icon: Icon }) => {
        const on = path === active;
        return (
          <a
            key={path}
            href={`#${path}`}
            aria-current={on ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              go(path, "tab");
            }}
            className="flex h-16 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg"
          >
            <span className="relative flex size-11 items-center justify-center">
              {on && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-subtle"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <Icon size={24} strokeWidth={1.75} aria-hidden="true" className={`relative ${on ? "text-text" : "text-text-2"}`} />
            </span>
            <span className={`t-nav ${on ? "text-text" : "text-text-2"}`}>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
