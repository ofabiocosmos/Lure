"use client";

import { useEffect, useRef } from "react";

/** Área rolável de uma tela. Move o foco para o título ao entrar (leitores de tela). */
/** `tab`: tela de aba (header fixo em cima e barra embaixo). `withNav`: só reserva espaço embaixo. */
export function Screen({
  children,
  withNav = false,
  tab = false,
  label,
}: {
  children: React.ReactNode;
  withNav?: boolean;
  tab?: boolean;
  label: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = ref.current?.querySelector<HTMLElement>("h1");
    h?.focus({ preventScroll: true });
  }, []);
  return (
    <main
      ref={ref}
      aria-label={label}
      className={`no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-4 ${tab ? "pt-[120px]" : "pt-[60px]"} ${withNav || tab ? "pb-28" : "pb-10"}`}
    >
      <div className="flex flex-col gap-3">{children}</div>
    </main>
  );
}

export function Title({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 tabIndex={-1} className={`t-title-lg text-text outline-none ${className}`}>
      {children}
    </h1>
  );
}

export function TopBar({ left, title, right }: { left: React.ReactNode; title: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      {left}
      <h1 tabIndex={-1} className="t-strong text-text-2 outline-none">
        {title}
      </h1>
      {right ?? <span className="size-12" aria-hidden="true" />}
    </div>
  );
}
