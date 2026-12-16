/** Marca do Scription: anel aberto com um ponto (o ciclo de cobrança que se repete). */
export const RING_PATH = "M84.7 35.3A35 35 0 1 1 60 25";

export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <path d={RING_PATH} fill="none" stroke="currentColor" strokeWidth={13} strokeLinecap="round" />
      <circle cx={85} cy={35} r={9} fill="var(--accent)" />
    </svg>
  );
}
