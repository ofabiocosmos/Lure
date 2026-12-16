import { DICT } from "./i18n-dict";

/** Idiomas do app. O texto-base é o português; inglês e espanhol vêm do dicionário. */
export type Lang = "pt" | "en" | "es";

export const LANGS: { value: Lang; label: string; htmlLang: string }[] = [
  { value: "pt", label: "Português (Brasil)", htmlLang: "pt-BR" },
  { value: "en", label: "English", htmlLang: "en" },
  { value: "es", label: "Español", htmlLang: "es" },
];

export const LANG_KEY = "scription:lang";

// Idioma atual. O app inteiro é remontado quando ele muda (ver LureApp), então funções fora de componentes
// (datas, avisos) também leem o valor certo.
let current: Lang = "pt";
export function setCurrentLang(l: Lang) {
  current = l;
}
export const getLang = () => current;

/**
 * Traduz um texto em português. `{nome}` no texto é trocado pelo valor em `vars`.
 * Sem tradução no dicionário, mostra o português.
 */
export function t(pt: string, vars?: Record<string, string | number>) {
  let s = current === "pt" ? pt : (DICT[pt]?.[current] ?? pt);
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
  return s;
}

/** Plural simples: `n` com a forma certa (um / vários). */
export const plural = (n: number, one: string, many: string, vars: Record<string, string | number> = {}) =>
  t(n === 1 ? one : many, { n, ...vars });
