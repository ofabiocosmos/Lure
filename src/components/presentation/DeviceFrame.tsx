"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const W = 390;
const H = 844;
const PAD = 12;

/**
 * Camada de apresentação (separada do app). Um único app montado:
 * - celular (<768px): tela cheia, sem moldura;
 * - tablet/desktop: moldura de celular centralizada, escalada para caber, com cursor de toque.
 */
export function DeviceFrame({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const fit = () =>
      setScale(Math.min(1, (window.innerHeight - 48) / (H + PAD * 2), (window.innerWidth - 48) / (W + PAD * 2)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <div
      className="h-dvh w-full bg-[#d4d4d4] md:flex md:items-center md:justify-center"
      style={{ "--s": scale } as React.CSSProperties}
    >
      <div className="h-full w-full md:h-[calc(868px*var(--s))] md:w-[calc(414px*var(--s))]">
        <div className="h-full w-full md:h-[868px] md:w-[414px] md:origin-top-left md:scale-(--s) md:rounded-[60px] md:bg-[#0f0f0f] md:p-3 md:shadow-[0_30px_80px_rgba(0,0,0,0.22)]">
          <div className="relative h-full w-full overflow-hidden md:rounded-[48px]">
            <TapArea>{children}</TapArea>
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-3 z-50 hidden h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-black md:block" />
            <div aria-hidden="true" className="pointer-events-none absolute bottom-2 left-1/2 z-50 hidden h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-black/25 md:block" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Cursor de toque (só com mouse): círculo no lugar da seta + onda no clique. Nunca intercepta eventos. */
function TapArea({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const [inside, setInside] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const local = (e: React.PointerEvent) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const s = r.width / el.offsetWidth || 1;
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  };

  return (
    <div
      ref={ref}
      className="relative h-full w-full [@media(pointer:fine)]:cursor-none [@media(pointer:fine)]:[&_*]:cursor-none"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const { x, y } = local(e);
        if (dot.current) dot.current.style.transform = `translate(${x - 14}px, ${y - 14}px)`;
        if (!inside) setInside(true);
      }}
      onPointerLeave={() => setInside(false)}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") return;
        setPressed(true);
        const { x, y } = local(e);
        setRipples((r) => [...r, { id: e.timeStamp, x, y }]);
      }}
      onPointerUp={() => setPressed(false)}
    >
      {children}
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[60] size-7 rounded-full border border-white/80 bg-black/25"
        style={{ opacity: inside ? 1 : 0 }}
      >
        <div className={`size-full rounded-full transition-transform duration-150 ${pressed ? "scale-75" : "scale-100"}`} />
      </div>
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            aria-hidden="true"
            className="pointer-events-none absolute z-[59] size-10 rounded-full bg-black/20"
            style={{ left: r.x - 20, top: r.y - 20 }}
            initial={{ scale: 0.4, opacity: 0.6 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            onAnimationComplete={() => setRipples((all) => all.filter((x) => x.id !== r.id))}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
