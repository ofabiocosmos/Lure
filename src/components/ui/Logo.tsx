import { LOGOS } from "@/lib/logos";

/** Tile branco com o glyph do serviço. Decorativo: o nome sempre aparece ao lado. */
export function Logo({ logo, name, size = 40 }: { logo: string | null; name: string; size?: 32 | 40 | 64 }) {
  const glyph = logo ? LOGOS[logo] : undefined;
  const g = size === 64 ? (logo === "smartfit" ? 38 : 36) : size === 40 ? (logo === "smartfit" ? 24 : 22) : logo === "smartfit" ? 19 : 18;
  const radius = size === 64 ? "rounded-md" : "rounded-sm";
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-divider bg-logo ${radius}`}
      style={{ width: size, height: size }}
    >
      {glyph ? (
        <svg width={g} height={g} viewBox={glyph.viewBox}>
          {glyph.paths.map((p, i) => (
            <path key={i} d={p.d} fill={p.fill} />
          ))}
        </svg>
      ) : (
        <span className={`font-semibold text-[#111111] ${size === 64 ? "text-[22px]" : "text-[14px]"}`}>{initials}</span>
      )}
    </span>
  );
}
