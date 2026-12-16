"use client";

import { useEffect } from "react";

/**
 * No computador, o mouse não arrasta faixas com rolagem lateral como o dedo faz no celular.
 * Qualquer elemento com `data-drag-scroll` passa a rolar arrastando com o mouse.
 * Se o arraste passou de alguns pixels, o clique que vem depois é ignorado para não abrir nada sem querer.
 */
export function useDragScroll() {
  useEffect(() => {
    let el: HTMLElement | null = null;
    let startX = 0;
    let startLeft = 0;
    let moved = false;
    let snap = "";

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-drag-scroll]");
      if (!target || target.scrollWidth <= target.clientWidth) return;
      el = target;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      moved = false;
    };

    const onMove = (e: PointerEvent) => {
      if (!el) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) {
        moved = true;
        snap = el.style.scrollSnapType;
        el.style.scrollSnapType = "none"; // o ímã atrapalha enquanto arrasta
        el.style.cursor = "grabbing";
      }
      el.scrollLeft = startLeft - dx;
      e.preventDefault();
    };

    const onUp = () => {
      if (!el) return;
      if (moved) {
        const node = el;
        node.style.cursor = "";
        // Devolve o ímã depois de soltar, para encaixar no item mais próximo.
        requestAnimationFrame(() => (node.style.scrollSnapType = snap));
        const block = (ev: MouseEvent) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        window.addEventListener("click", block, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", block, { capture: true }), 0);
      }
      el = null;
    };

    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);
}
