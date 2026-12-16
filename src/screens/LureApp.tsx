"use client";

import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react";
import { NavBar } from "@/components/ui/NavBar";
import { RouterProvider, StoreProvider, useRouter, useStore, type Direction } from "@/lib/store";
import { Calendar } from "./Calendar";
import { Catalog } from "./Catalog";
import { News } from "./News";
import { Notices } from "./Notices";
import { Dashboard } from "./Dashboard";
import { Detail } from "./Detail";
import { Settings } from "./Settings";
import { SubscriptionForm } from "./SubscriptionForm";
import { Subscriptions } from "./Subscriptions";
import { Welcome } from "./Welcome";

const TABS = ["/painel", "/inscricoes", "/calendario", "/novidades", "/ajustes"];

function resolve(path: string) {
  let m;
  if (path === "/painel") return <Dashboard />;
  if (path === "/inscricoes") return <Subscriptions />;
  if (path === "/calendario") return <Calendar />;
  if (path === "/novidades") return <News />;
  if (path === "/ajustes") return <Settings />;
  if (path === "/avisos") return <Notices />;
  if (path === "/adicionar") return <Catalog />;
  if ((m = path.match(/^\/adicionar\/outro(?:\/(.+))?$/))) return <SubscriptionForm serviceId="outro" presetName={m[1] ? decodeURIComponent(m[1]) : undefined} />;
  if ((m = path.match(/^\/adicionar\/([^/]+)$/))) return <SubscriptionForm serviceId={m[1]} />;
  if ((m = path.match(/^\/inscricao\/([^/]+)\/editar$/))) return <SubscriptionForm id={m[1]} />;
  if ((m = path.match(/^\/inscricao\/([^/]+)$/))) return <Detail id={m[1]} />;
  return <Welcome />;
}

// Transições só com transform e opacity. Com "reduzir movimento", MotionConfig desliga o deslocamento.
const variants: Variants = {
  enter: (d: Direction) => ({
    opacity: 0,
    x: d === "forward" ? 32 : d === "back" ? -32 : 0,
    y: d === "up" ? 48 : 0,
  }),
  center: { opacity: 1, x: 0, y: 0, transition: { type: "spring", stiffness: 420, damping: 40, opacity: { duration: 0.18 } } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

function Shell() {
  const { path, dir } = useRouter();
  const { state } = useStore();
  const tab = TABS.find((t) => t === path);

  return (
    <div data-theme={state.theme} className="relative h-full w-full overflow-hidden bg-app text-text transition-colors duration-300">
      <AnimatePresence initial={false} mode="wait" custom={dir}>
        <motion.div key={path} className="absolute inset-0" custom={dir} variants={variants} initial="enter" animate="center" exit="exit">
          {resolve(path)}
        </motion.div>
      </AnimatePresence>
      {tab && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          <NavBar active={tab} />
        </div>
      )}
      <div id="lure-overlay" className="pointer-events-none absolute inset-0 z-40" />
    </div>
  );
}

export function LureApp() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <RouterProvider>
          <Shell />
        </RouterProvider>
      </StoreProvider>
    </MotionConfig>
  );
}
