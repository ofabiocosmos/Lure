// Dados do protótipo. Preços de planos são fictícios (valores de referência).

export type Category = "Streaming" | "IA" | "Academia" | "Outros";
export const CATEGORIES: Category[] = ["Streaming", "IA", "Academia", "Outros"];

export type Cycle = "mensal" | "anual";

export type Plan = { id: string; name: string; price: number };

export type Service = {
  id: string;
  name: string;
  logo: string | null; // chave em LOGOS; null = monograma
  category: Category;
  plans: Plan[];
};

export const SERVICES: Service[] = [
  {
    id: "netflix",
    name: "Netflix",
    logo: "netflix",
    category: "Streaming",
    plans: [
      { id: "ads", name: "Padrão com anúncios", price: 20.9 },
      { id: "padrao", name: "Padrão", price: 44.9 },
      { id: "premium", name: "Premium", price: 59.9 },
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    logo: "spotify",
    category: "Streaming",
    plans: [
      { id: "universitario", name: "Universitário", price: 11.9 },
      { id: "individual", name: "Individual", price: 21.9 },
      { id: "duo", name: "Duo", price: 27.9 },
      { id: "familia", name: "Família", price: 34.9 },
    ],
  },
  {
    id: "icloud",
    name: "iCloud+",
    logo: "icloud",
    category: "Outros",
    plans: [
      { id: "50gb", name: "50 GB", price: 5.9 },
      { id: "200gb", name: "200 GB", price: 14.9 },
      { id: "2tb", name: "2 TB", price: 49.9 },
    ],
  },
  {
    id: "smartfit",
    name: "Smart Fit",
    logo: "smartfit",
    category: "Academia",
    plans: [
      { id: "smart", name: "Smart", price: 99.9 },
      { id: "black", name: "Black", price: 129.9 },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    logo: "chatgpt",
    category: "IA",
    plans: [
      { id: "plus", name: "Plus", price: 119.9 },
      { id: "pro", name: "Pro", price: 1199.9 },
    ],
  },
  {
    id: "claude",
    name: "Claude",
    logo: "claude",
    category: "IA",
    plans: [
      { id: "pro", name: "Pro", price: 110 },
      { id: "max", name: "Max", price: 550 },
    ],
  },
];

export const OTHER_SERVICE_ID = "outro";

export function getService(id: string) {
  return SERVICES.find((s) => s.id === id);
}

export type Subscription = {
  id: string;
  serviceId: string; // id do catálogo ou "outro"
  name: string;
  planId: string | null;
  price: number;
  cycle: Cycle;
  nextDate: string; // AAAA-MM-DD
  category: Category;
  reminder: boolean;
};

// "Hoje" fixo do protótipo, igual ao Figma.
export const TODAY = new Date(2026, 11, 15);

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [
  { id: "netflix", serviceId: "netflix", name: "Netflix", planId: "padrao", price: 44.9, cycle: "mensal", nextDate: "2026-12-18", category: "Streaming", reminder: true },
  { id: "spotify", serviceId: "spotify", name: "Spotify", planId: "individual", price: 21.9, cycle: "mensal", nextDate: "2026-12-20", category: "Streaming", reminder: true },
  { id: "icloud", serviceId: "icloud", name: "iCloud+", planId: "200gb", price: 14.9, cycle: "mensal", nextDate: "2026-12-22", category: "Outros", reminder: true },
  { id: "smartfit", serviceId: "smartfit", name: "Smart Fit", planId: "black", price: 129.9, cycle: "mensal", nextDate: "2027-01-05", category: "Academia", reminder: true },
  { id: "chatgpt", serviceId: "chatgpt", name: "ChatGPT", planId: "plus", price: 119.9, cycle: "mensal", nextDate: "2027-01-09", category: "IA", reminder: true },
  { id: "claude", serviceId: "claude", name: "Claude", planId: "pro", price: 110, cycle: "mensal", nextDate: "2027-01-12", category: "IA", reminder: true },
];

/* ---------- formatação ---------- */

const num = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (v: number) => num.format(v);
export const brl = (v: number) => `R$ ${num.format(v)}`;

export function parseMoney(s: string): number | null {
  const clean = s.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  if (!clean) return null;
  const v = Number(clean);
  return Number.isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : null;
}

const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const shortDate = (d: Date) => `${String(d.getDate()).padStart(2, "0")} ${MONTHS_SHORT[d.getMonth()]}`;

const DAY = 86_400_000;
export const daysUntil = (d: Date) => Math.round((d.getTime() - TODAY.getTime()) / DAY);

export function relative(d: Date) {
  const n = daysUntil(d);
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n > 1) return `em ${n} dias`;
  return n === -1 ? "ontem" : `há ${-n} dias`;
}

/* ---------- regras ---------- */

export const monthlyValue = (s: Subscription) => (s.cycle === "anual" ? s.price / 12 : s.price);
export const monthlyTotal = (subs: Subscription[]) =>
  Math.round(subs.reduce((t, s) => t + monthlyValue(s), 0) * 100) / 100;

export function planName(s: Subscription) {
  const svc = getService(s.serviceId);
  return svc?.plans.find((p) => p.id === s.planId)?.name ?? null;
}

export type BudgetLevel = "ok" | "warn" | "over";
export function budgetLevel(used: number, budget: number): BudgetLevel {
  if (budget <= 0) return "ok";
  const r = used / budget;
  if (r > 1) return "over";
  if (r >= 0.75) return "warn";
  return "ok";
}

/** Cobranças de uma assinatura num mês (0-11). Mensal: todo mês no mesmo dia; anual: só no mês da data. */
export function chargeDayInMonth(s: Subscription, year: number, month: number): number | null {
  const next = parseDate(s.nextDate);
  const lastDay = new Date(year, month + 1, 0).getDate();
  if (s.cycle === "anual") {
    return next.getMonth() === month ? Math.min(next.getDate(), lastDay) : null;
  }
  return Math.min(next.getDate(), lastDay);
}

export function upcoming(subs: Subscription[]) {
  return [...subs].sort((a, b) => parseDate(a.nextDate).getTime() - parseDate(b.nextDate).getTime());
}
