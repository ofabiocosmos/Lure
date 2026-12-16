import { LOGOS } from "@/lib/logos";

export type LogoSize = 32 | 40 | 56 | 64 | 84;

/** Tile com o glyph do serviço. Decorativo: o nome sempre aparece ao lado. Sem glyph → iniciais. */
export function Logo({ logo, name, size = 40 }: { logo: string | null; name: string; size?: LogoSize }) {
  const glyph = logo ? LOGOS[logo] : undefined;
  const [, , vw, vh] = (glyph?.viewBox ?? "0 0 24 24").split(" ").map(Number);
  // O Smart Fit já é um quadrado amarelo: ocupa mais o tile.
  const fit = glyph?.fit ?? (logo === "smartfit" ? 0.6 : 0.56);
  const w = Math.round(size * fit);
  const h = Math.round((w * vh) / vw);
  const radius = size >= 56 ? "rounded-md" : "rounded-sm";
  const initials = name
    .replace(/\+/g, " +")
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => (p === "+" ? "+" : p[0]))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-divider ${radius} ${glyph?.bg ? "" : "bg-logo"}`}
      style={{ width: size, height: size, background: glyph?.bg }}
    >
      {glyph ? (
        glyph.markup ? (
          // Conteúdo fixo de lib/logos.ts (arquivos SVG conferidos), não vem do usuário do app.
          <svg width={w} height={h} viewBox={glyph.viewBox} dangerouslySetInnerHTML={{ __html: glyph.markup }} />
        ) : (
          <svg width={w} height={h} viewBox={glyph.viewBox}>
            {glyph.paths.map((p, i) => (
              <path
                key={i}
                d={p.d}
                fill={p.fill ?? "none"}
                stroke={p.stroke}
                strokeWidth={p.strokeWidth}
                strokeLinecap={p.stroke ? "round" : undefined}
                strokeLinejoin={p.stroke ? "round" : undefined}
                opacity={p.opacity}
              />
            ))}
          </svg>
        )
      ) : (
        <span className={`font-semibold text-[#111111] ${size >= 56 ? "text-[22px]" : size === 40 ? "text-[14px]" : "text-[12px]"}`}>
          {initials}
        </span>
      )}
    </span>
  );
}
