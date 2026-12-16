"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { INITIAL_SUBSCRIPTIONS, noticesFor, type Subscription } from "./data";
import type { Lang } from "./i18n";

export type Profile = { name: string; email: string; provider: "apple" | "google" | "email"; photo?: string };

/* ---------- estado do app (em memória; o protótipo não salva nada) ---------- */

type State = {
  subs: Subscription[];
  budget: number;
  reminders: boolean;
  /** Tipos de aviso que a pessoa quer receber (Ajustes → Avisos). */
  alerts: { price: boolean; plan: boolean; news: boolean };
  /** Avisos já vistos na tela Avisos. */
  seen: string[];
  theme: "light" | "dark";
  lang: Lang;
  /** Conta (login simulado). null = entrou sem conta. */
  profile: Profile | null;
  /** Passo do tour do Painel (0 a 3) ou null quando não está aberto. */
  tour: number | null;
};

type Action =
  | { type: "add"; sub: Subscription }
  | { type: "update"; sub: Subscription }
  | { type: "remove"; id: string }
  /** Desfazer a exclusão: volta para a mesma posição. */
  | { type: "restore"; sub: Subscription; index: number }
  | { type: "reminders"; on: boolean }
  | { type: "alert"; key: keyof State["alerts"]; on: boolean }
  | { type: "seen"; ids: string[] }
  | { type: "budget"; value: number }
  | { type: "theme"; theme: State["theme"] }
  | { type: "lang"; lang: Lang }
  | { type: "profile"; profile: Profile | null }
  | { type: "tour"; step: number | null };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "add":
      return { ...s, subs: [...s.subs, a.sub] };
    case "update":
      return { ...s, subs: s.subs.map((x) => (x.id === a.sub.id ? a.sub : x)) };
    case "remove":
      return { ...s, subs: s.subs.filter((x) => x.id !== a.id) };
    case "restore": {
      if (s.subs.some((x) => x.id === a.sub.id)) return s;
      const subs = [...s.subs];
      subs.splice(Math.min(a.index, subs.length), 0, a.sub);
      return { ...s, subs };
    }
    case "reminders":
      return { ...s, reminders: a.on };
    case "alert":
      return { ...s, alerts: { ...s.alerts, [a.key]: a.on } };
    case "seen":
      return { ...s, seen: Array.from(new Set([...s.seen, ...a.ids])) };
    case "budget":
      return { ...s, budget: a.value };
    case "theme":
      return { ...s, theme: a.theme };
    case "lang":
      return { ...s, lang: a.lang };
    case "profile":
      return { ...s, profile: a.profile };
    case "tour":
      return { ...s, tour: a.step };
  }
}

const StoreCtx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    subs: INITIAL_SUBSCRIPTIONS,
    budget: 500,
    reminders: true,
    alerts: { price: true, plan: true, news: true },
    seen: [],
    theme: "light",
    lang: "pt",
    profile: null,
    tour: null,
  });
  return <StoreCtx.Provider value={{ state, dispatch }}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore fora do StoreProvider");
  return ctx;
}

/** Marca que o onboarding já foi feito (só neste navegador): depois disso o app abre no Painel. */
export const ONBOARDED_KEY = "scription:onboarded";
export const PROFILE_KEY = "scription:profile";

/* ---------- navegação por hash (#/painel, #/inscricao/netflix ...) ---------- */

export type Direction = "forward" | "back" | "up" | "tab" | "none";

type RouterValue = {
  path: string;
  dir: Direction;
  go: (path: string, dir?: Direction) => void;
  back: (fallback: string) => void;
};

const RouterCtx = createContext<RouterValue | null>(null);

const readHash = () => (typeof window === "undefined" ? "/" : window.location.hash.replace(/^#/, "") || "/");

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<{ path: string; dir: Direction }>({ path: "/", dir: "none" });
  const pendingDir = useRef<Direction | null>(null);
  const depth = useRef(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com o hash da URL ao montar
    setRoute({ path: readHash(), dir: "none" });
    const onHash = () => {
      const dir = pendingDir.current ?? "back";
      pendingDir.current = null;
      setRoute({ path: readHash(), dir });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = useCallback((path: string, dir: Direction = "forward") => {
    if (path === readHash()) return;
    pendingDir.current = dir;
    depth.current += 1;
    window.location.hash = path;
  }, []);

  const back = useCallback((fallback: string) => {
    if (depth.current > 0) {
      depth.current -= 1;
      pendingDir.current = "back";
      window.history.back();
    } else {
      pendingDir.current = "back";
      window.location.hash = fallback;
    }
  }, []);

  const value = useMemo(() => ({ ...route, go, back }), [route, go, back]);
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>;
}

export function useRouter() {
  const ctx = useContext(RouterCtx);
  if (!ctx) throw new Error("useRouter fora do RouterProvider");
  return ctx;
}

/* ---------- avisos ---------- */

export function useNotices() {
  const { state } = useStore();
  const list = noticesFor(state.subs, { price: state.alerts.price, plan: state.alerts.plan, reminders: state.reminders }).map((n) => ({
    ...n,
    read: n.read || state.seen.includes(n.id),
  }));
  return { list, unread: list.filter((n) => !n.read).length };
}
