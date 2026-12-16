import { getLang, plural, t } from "./i18n";

// Dados do protótipo.

export type Category = "Streaming" | "Música" | "IA" | "Academia" | "Produtividade" | "Jogos" | "Outros";
export const CATEGORIES: Category[] = ["Streaming", "Música", "IA", "Academia", "Produtividade", "Jogos", "Outros"];

export type Cycle = "mensal" | "anual";

export type Plan = { id: string; name: string; price: number };

export type Service = {
  id: string;
  name: string;
  logo: string | null; // chave em LOGOS; null = iniciais
  category: Category;
  plans: Plan[];
};

/** Catálogo da tela "Escolher serviço". */
export const SERVICES: Service[] = [
  { id: "netflix", name: "Netflix", logo: "netflix", category: "Streaming", plans: [{ id: "ads", name: "Padrão com anúncios", price: 20.9 }, { id: "padrao", name: "Padrão", price: 44.9 }, { id: "premium", name: "Premium", price: 59.9 }] },
  { id: "primevideo", name: "Prime Video", logo: "primevideo", category: "Streaming", plans: [{ id: "padrao", name: "Padrão", price: 19.9 }, { id: "sem-anuncios", name: "Sem anúncios", price: 29.9 }] },
  { id: "disney", name: "Disney+", logo: "disney", category: "Streaming", plans: [{ id: "ads", name: "Padrão com anúncios", price: 29.9 }, { id: "padrao", name: "Padrão", price: 46.9 }, { id: "premium", name: "Premium", price: 66.9 }] },
  { id: "max", name: "HBO Max", logo: "max", category: "Streaming", plans: [{ id: "basico", name: "Básico com anúncios", price: 29.9 }, { id: "padrao", name: "Padrão", price: 39.9 }, { id: "platinum", name: "Platinum", price: 55.9 }] },
  { id: "appletv", name: "Apple TV+", logo: "appletv", category: "Streaming", plans: [{ id: "mensal", name: "Mensal", price: 29.9 }] },
  { id: "globoplay", name: "Globoplay", logo: "globoplay", category: "Streaming", plans: [{ id: "padrao", name: "Padrão", price: 22.9 }, { id: "premium", name: "Premium", price: 39.9 }] },
  { id: "paramountplus", name: "Paramount+", logo: "paramountplus", category: "Streaming", plans: [{ id: "basico", name: "Básico", price: 18.9 }, { id: "premium", name: "Premium", price: 34.9 }] },
  { id: "crunchyroll", name: "Crunchyroll", logo: "crunchyroll", category: "Streaming", plans: [{ id: "fan", name: "Fan", price: 14.99 }, { id: "megafan", name: "Mega Fan", price: 24.99 }] },
  { id: "youtubepremium", name: "YouTube Premium", logo: "youtube", category: "Streaming", plans: [{ id: "individual", name: "Individual", price: 26.9 }, { id: "familia", name: "Família", price: 49.9 }] },
  { id: "mubi", name: "MUBI", logo: "mubi", category: "Streaming", plans: [{ id: "mensal", name: "Mensal", price: 34.9 }] },
  { id: "spotify", name: "Spotify", logo: "spotify", category: "Música", plans: [{ id: "universitario", name: "Universitário", price: 11.9 }, { id: "individual", name: "Individual", price: 21.9 }, { id: "duo", name: "Duo", price: 27.9 }, { id: "familia", name: "Família", price: 34.9 }] },
  { id: "applemusic", name: "Apple Music", logo: "applemusic", category: "Música", plans: [{ id: "individual", name: "Individual", price: 21.9 }, { id: "familia", name: "Família", price: 34.9 }] },
  { id: "deezer", name: "Deezer", logo: "deezer", category: "Música", plans: [{ id: "standard", name: "Standard", price: 22.9 }, { id: "familia", name: "Família", price: 34.9 }] },
  { id: "youtubemusic", name: "YouTube Music", logo: "youtubemusic", category: "Música", plans: [{ id: "individual", name: "Individual", price: 21.9 }, { id: "familia", name: "Família", price: 32.9 }] },
  { id: "amazonmusic", name: "Amazon Music", logo: "amazonmusic", category: "Música", plans: [{ id: "unlimited", name: "Unlimited", price: 21.9 }] },
  { id: "tidal", name: "Tidal", logo: "tidal", category: "Música", plans: [{ id: "individual", name: "Individual", price: 21.9 }] },
  { id: "chatgpt", name: "ChatGPT", logo: "chatgpt", category: "IA", plans: [{ id: "plus", name: "Plus", price: 119.9 }, { id: "pro", name: "Pro", price: 1199.9 }] },
  { id: "claude", name: "Claude", logo: "claude", category: "IA", plans: [{ id: "pro", name: "Pro", price: 110 }, { id: "max", name: "Max", price: 550 }] },
  { id: "perplexity", name: "Perplexity", logo: "perplexity", category: "IA", plans: [{ id: "pro", name: "Pro", price: 110 }] },
  { id: "copilot", name: "GitHub Copilot", logo: "githubcopilot", category: "IA", plans: [{ id: "pro", name: "Pro", price: 55 }, { id: "proplus", name: "Pro+", price: 215 }] },
  { id: "cursor", name: "Cursor", logo: "cursor", category: "IA", plans: [{ id: "pro", name: "Pro", price: 110 }, { id: "ultra", name: "Ultra", price: 1100 }] },
  { id: "midjourney", name: "Midjourney", logo: "midjourney", category: "IA", plans: [{ id: "basic", name: "Basic", price: 55 }, { id: "standard", name: "Standard", price: 165 }] },
  { id: "smartfit", name: "Smart Fit", logo: "smartfit", category: "Academia", plans: [{ id: "smart", name: "Smart", price: 99.9 }, { id: "black", name: "Black", price: 129.9 }] },
  { id: "wellhub", name: "Wellhub", logo: "wellhub", category: "Academia", plans: [{ id: "starter", name: "Starter", price: 49.9 }, { id: "gold", name: "Gold", price: 199.9 }] },
  { id: "totalpass", name: "TotalPass", logo: "totalpass", category: "Academia", plans: [{ id: "tp1", name: "TP1", price: 39.9 }, { id: "tp3", name: "TP3", price: 109.9 }] },
  { id: "icloud", name: "iCloud+", logo: "icloud", category: "Produtividade", plans: [{ id: "50gb", name: "50 GB", price: 5.9 }, { id: "200gb", name: "200 GB", price: 14.9 }, { id: "2tb", name: "2 TB", price: 49.9 }] },
  { id: "googleone", name: "Google One", logo: "googleone", category: "Produtividade", plans: [{ id: "100gb", name: "100 GB", price: 9.99 }, { id: "2tb", name: "2 TB", price: 49.99 }] },
  { id: "microsoft365", name: "Microsoft 365", logo: "microsoft365", category: "Produtividade", plans: [{ id: "personal", name: "Personal", price: 45 }, { id: "family", name: "Family", price: 60 }] },
  { id: "dropbox", name: "Dropbox", logo: "dropbox", category: "Produtividade", plans: [{ id: "plus", name: "Plus", price: 59.9 }] },
  { id: "notion", name: "Notion", logo: "notion", category: "Produtividade", plans: [{ id: "plus", name: "Plus", price: 60 }] },
  { id: "canva", name: "Canva", logo: "canva", category: "Produtividade", plans: [{ id: "pro", name: "Pro", price: 34.9 }] },
  { id: "adobe", name: "Adobe Creative Cloud", logo: "adobecreativecloud", category: "Produtividade", plans: [{ id: "foto", name: "Fotografia", price: 49 }, { id: "todos", name: "Todos os apps", price: 290 }] },
  { id: "xbox", name: "Xbox Game Pass", logo: "xbox", category: "Jogos", plans: [{ id: "core", name: "Core", price: 39.9 }, { id: "ultimate", name: "Ultimate", price: 59.9 }] },
  { id: "psplus", name: "PlayStation Plus", logo: "playstation", category: "Jogos", plans: [{ id: "essential", name: "Essential", price: 46.9 }, { id: "extra", name: "Extra", price: 72.9 }, { id: "deluxe", name: "Deluxe", price: 84.9 }] },
  { id: "nso", name: "Nintendo Switch Online", logo: "nintendoswitch", category: "Jogos", plans: [{ id: "individual", name: "Individual", price: 20 }] },
  { id: "amazonprime", name: "Amazon Prime", logo: "amazonprime", category: "Outros", plans: [{ id: "mensal", name: "Mensal", price: 19.9 }] },
  { id: "ifood", name: "iFood Clube", logo: "ifood", category: "Outros", plans: [{ id: "mensal", name: "Mensal", price: 9.9 }] },
  { id: "uberone", name: "Uber One", logo: "uber", category: "Outros", plans: [{ id: "mensal", name: "Mensal", price: 9.9 }] },
  { id: "duolingo", name: "Duolingo Super", logo: "duolingo", category: "Outros", plans: [{ id: "individual", name: "Individual", price: 49.9 }] },
  { id: "linkedin", name: "LinkedIn Premium", logo: "linkedin", category: "Outros", plans: [{ id: "career", name: "Career", price: 89.9 }] },
  { id: "melimais", name: "Meli+", logo: "meliplus", category: "Outros", plans: [{ id: "essencial", name: "Essencial", price: 9.9 }] },
];

export const OTHER_SERVICE_ID = "outro";

/**
 * Cor de cada serviço na faixa de gastos do Painel. Marcas pretas usam a cor do texto (somem no tema escuro se
 * fossem pretas). A faixa sempre vem com a lista de nomes e valores, então a cor nunca é a única informação.
 */
const BRAND_COLOR: Record<string, string> = {
  netflix: "#E50914", primevideo: "#00A8E1", disney: "#113CCF", max: "#002BE7", globoplay: "#FF4C1C",
  paramountplus: "#0064FF", crunchyroll: "#F47521", youtubepremium: "#FF0000", spotify: "#1DB954",
  applemusic: "#FA243C", deezer: "#A238FF", youtubemusic: "#FF0000", amazonmusic: "#25D1DA", claude: "#D97757",
  perplexity: "#1FB8CD", smartfit: "#FFB800", wellhub: "#D8385E", totalpass: "#00C26E", icloud: "#3693F3",
  googleone: "#4285F4", microsoft365: "#D83B01", dropbox: "#0061FF", canva: "#00C4CC", adobe: "#DA1F26",
  xbox: "#107C10", psplus: "#0070D1", nso: "#E60012", amazonprime: "#00A8E1", ifood: "#EA1D2C",
  duolingo: "#58CC02", linkedin: "#0A66C2", melimais: "#FFE600",
};
export const serviceColor = (serviceId: string) =>
  BRAND_COLOR[serviceId] ?? (serviceId === OTHER_SERVICE_ID ? "var(--text-2)" : "var(--text)");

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
  /** Teste grátis: do início até o fim (AAAA-MM-DD). No fim vem a primeira cobrança (= nextDate). */
  trial?: { start: string; end: string };
  /** Nome do plano quando a pessoa escolhe "Outro" na lista de planos. */
  planLabel?: string;
  /** Quantos dias antes da cobrança chega o lembrete (padrão: 1). */
  reminderDays?: number;
  /** Pagamento dividido. A primeira pessoa é sempre você. */
  split?: Split;
};

export type SplitPerson = { id: string; name: string; share: number; paid: boolean };
export type Split = { mode: "igual" | "diferente"; people: SplitPerson[] };

/** Divide o valor em partes iguais, sem perder centavos: a diferença fica com as últimas pessoas. */
export function equalShares(price: number, n: number) {
  const cents = Math.round(price * 100);
  const base = Math.floor(cents / n);
  const rest = cents - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i >= n - rest ? 1 : 0)) / 100);
}

/** Quanto você paga: a sua parte, se o pagamento for dividido. */
export const myPrice = (s: Subscription) => (s.split ? s.split.people[0].share : s.price);

export const PLAN_OTHER = "__outro";

// "Hoje" fixo do protótipo, igual ao Figma.
export const TODAY = new Date(2026, 11, 15);

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [
  {
    id: "netflix", serviceId: "netflix", name: "Netflix", planId: "padrao", price: 44.9, cycle: "mensal", nextDate: "2026-12-18", category: "Streaming", reminder: true,
    split: { mode: "igual", people: [{ id: "eu", name: "Você", share: 14.96, paid: true }, { id: "p1", name: "Ana", share: 14.97, paid: true }, { id: "p2", name: "Bruno", share: 14.97, paid: false }] },
  },
  { id: "spotify", serviceId: "spotify", name: "Spotify", planId: "individual", price: 21.9, cycle: "mensal", nextDate: "2026-12-20", category: "Música", reminder: true },
  { id: "icloud", serviceId: "icloud", name: "iCloud+", planId: "200gb", price: 14.9, cycle: "mensal", nextDate: "2026-12-22", category: "Produtividade", reminder: true },
  { id: "smartfit", serviceId: "smartfit", name: "Smart Fit", planId: "black", price: 129.9, cycle: "mensal", nextDate: "2027-01-05", category: "Academia", reminder: true },
  { id: "chatgpt", serviceId: "chatgpt", name: "ChatGPT", planId: "plus", price: 119.9, cycle: "mensal", nextDate: "2027-01-09", category: "IA", reminder: true },
  { id: "claude", serviceId: "claude", name: "Claude", planId: "pro", price: 110, cycle: "mensal", nextDate: "2027-01-12", category: "IA", reminder: true },
  { id: "disney", serviceId: "disney", name: "Disney+", planId: "padrao", price: 46.9, cycle: "mensal", nextDate: "2026-12-17", category: "Streaming", reminder: true, trial: { start: "2026-12-10", end: "2026-12-17" } },
];

/* ---------- formatação ---------- */

const num = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (v: number) => num.format(v);
export const brl = (v: number) => `R$\u00a0${num.format(v)}`; // espaço fixo: "R$" não quebra do valor

export function parseMoney(s: string): number | null {
  const clean = s.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  if (!clean) return null;
  const v = Number(clean);
  return Number.isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : null;
}

const MONTH_NAMES = {
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
};
const MONTH_SHORT = {
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
};
const WEEKDAY_NAMES = {
  pt: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  es: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
};
const WEEKDAY_LETTERS = { pt: ["D", "S", "T", "Q", "Q", "S", "S"], en: ["S", "M", "T", "W", "T", "F", "S"], es: ["D", "L", "M", "X", "J", "V", "S"] };

export const monthName = (m: number) => MONTH_NAMES[getLang()][m];
export const monthShort = (m: number) => MONTH_SHORT[getLang()][m];
export const weekdayName = (d: number) => WEEKDAY_NAMES[getLang()][d];
export const weekdayLetters = () => WEEKDAY_LETTERS[getLang()];
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const shortDate = (d: Date) =>
  getLang() === "en" ? `${monthShort(d.getMonth())} ${String(d.getDate()).padStart(2, "0")}` : `${String(d.getDate()).padStart(2, "0")} ${monthShort(d.getMonth())}`;
/** Dia e mês por extenso: "18 de dezembro", "December 18". */
export const longDate = (d: Date) => t("{d} de {m}", { d: d.getDate(), m: monthName(d.getMonth()) });

const DAY = 86_400_000;
export const daysUntil = (d: Date) => Math.round((d.getTime() - TODAY.getTime()) / DAY);

export function relative(d: Date) {
  const n = daysUntil(d);
  if (n === 0) return t("hoje");
  if (n === 1) return t("amanhã");
  if (n > 1) return t("em {n} dias", { n });
  return n === -1 ? t("ontem") : t("há {n} dias", { n: -n });
}

/* ---------- regras ---------- */

/** Peso no mês (a sua parte, se dividido). Anual vira 1/12. */
export const monthlyValue = (s: Subscription) => (s.cycle === "anual" ? myPrice(s) / 12 : myPrice(s));

/** Ainda no teste grátis: não paga nada até o dia do fim. */
export const inTrial = (s: Subscription) => !!s.trial && daysUntil(parseDate(s.trial.end)) > 0;

/** Dia atual do teste e duração total, por exemplo 6 de 7. */
export function trialProgress(s: Subscription) {
  if (!s.trial) return null;
  const start = parseDate(s.trial.start);
  const end = parseDate(s.trial.end);
  const total = Math.max(1, Math.round((end.getTime() - start.getTime()) / DAY));
  const day = Math.min(total, Math.max(1, Math.round((TODAY.getTime() - start.getTime()) / DAY) + 1));
  return { day, total, left: daysUntil(end) };
}

/** Etiqueta do teste grátis para as listas. */
export function trialBadge(s: Subscription) {
  if (!inTrial(s)) return undefined;
  const left = daysUntil(parseDate(s.trial!.end));
  return left === 1 ? t("Teste · termina amanhã") : t("Teste · termina em {n} dias", { n: left });
}

/** Total do mês: só o que já é pago. Testes grátis ficam fora até acabarem. */
export const monthlyTotal = (subs: Subscription[]) =>
  Math.round(subs.filter((s) => !inTrial(s)).reduce((t, s) => t + monthlyValue(s), 0) * 100) / 100;

export function planName(s: Subscription) {
  if (s.planId === PLAN_OTHER) return s.planLabel || t("Outro");
  const svc = getService(s.serviceId);
  const n = svc?.plans.find((p) => p.id === s.planId)?.name;
  return n ? t(n) : null;
}

/** "1 dia antes", "3 dias antes", "No dia". */
export const reminderText = (days: number) => (days === 0 ? t("No dia") : plural(days, "1 dia antes", "{n} dias antes"));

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

/* ---------- Novidades e Avisos ---------- */

export type NewsTag = "Preço" | "Plano" | "Novo recurso" | "Catálogo";
/** A fonte aponta para a página oficial do serviço. Os textos passam por t() na tela. */
export type NewsItem = {
  id: string;
  serviceId: string;
  tag: NewsTag;
  when: string;
  title: string;
  body: string;
  content: string[];
  source: { name: string; url: string };
};

/** O feed mostra só as notícias dos serviços que a pessoa cadastrou. */
export const NEWS: NewsItem[] = [
  { id: "n-netflix-preco", serviceId: "netflix", tag: "Preço", when: "Hoje", title: "Netflix anuncia reajuste no plano Padrão", body: "O valor passa de R$ 44,90 para R$ 49,90 a partir de fevereiro. Seu plano está entre os afetados.", content: ["O aumento vale para quem assina o plano Padrão, com cobrança mensal. Os planos Padrão com anúncios e Premium não mudam neste reajuste.", "A nova cobrança aparece a partir da fatura de fevereiro. Até lá, o valor atual continua igual, e dá para trocar de plano ou cancelar quando quiser, sem multa.", "No Scription, o novo valor entra no total do mês assim que o reajuste começar a valer."], source: { name: "Netflix — Central de Ajuda", url: "https://help.netflix.com/pt" } },
  { id: "n-chatgpt", serviceId: "chatgpt", tag: "Novo recurso", when: "Ontem", title: "Plus ganha mais mensagens por dia", body: "Assinantes do Plus passam a ter um limite diário maior, sem custo extra.", content: ["O limite maior vale para todos os assinantes do Plus, em qualquer aparelho. Não é preciso fazer nada para ativar.", "O preço do plano continua o mesmo, e o plano gratuito não muda."], source: { name: "OpenAI — Central de Ajuda", url: "https://help.openai.com" } },
  { id: "n-spotify-duo", serviceId: "spotify", tag: "Plano", when: "12 dez", title: "Plano Duo deixa de ser vendido", body: "Quem já assina continua com o plano. O seu, Individual, não muda.", content: ["O plano Duo sai das opções para novas assinaturas. Quem já tem o Duo continua com ele, no mesmo preço, enquanto mantiver a assinatura ativa.", "Os planos Individual, Família e Universitário continuam disponíveis, sem mudança de preço."], source: { name: "Spotify — Suporte", url: "https://support.spotify.com/br-pt/" } },
  { id: "n-smartfit", serviceId: "smartfit", tag: "Novo recurso", when: "10 dez", title: "Plano Black inclui aulas coletivas novas", body: "As unidades participantes ganham horários extras de aulas, sem mudança de preço.", content: ["As aulas novas entram na grade das unidades participantes ao longo do mês. A lista de horários fica no app da academia.", "O valor do plano Black continua o mesmo, e as aulas já existentes não mudam."], source: { name: "Smart Fit — site oficial", url: "https://www.smartfit.com.br" } },
  { id: "n-claude", serviceId: "claude", tag: "Novo recurso", when: "8 dez", title: "Claude Pro amplia o limite de uso", body: "Assinantes do Pro passam a ter mais uso por sessão, no mesmo valor.", content: ["O limite maior vale para conversas no site, no app e no computador. Não é preciso fazer nada para ativar.", "O plano Pro mantém o mesmo valor, e o plano gratuito não muda."], source: { name: "Anthropic — Central de Ajuda", url: "https://support.anthropic.com" } },
  { id: "n-icloud", serviceId: "icloud", tag: "Plano", when: "5 dez", title: "iCloud+ muda o nome de um plano", body: "O plano de 200 GB continua com o mesmo espaço e o mesmo preço.", content: ["Só o nome do plano muda. O espaço de 200 GB, o compartilhamento com a família e o preço continuam iguais.", "Não é preciso fazer nada: a troca aparece sozinha nos ajustes do aparelho."], source: { name: "Apple — Suporte do iCloud", url: "https://support.apple.com/pt-br/icloud" } },
  { id: "n-disney", serviceId: "disney", tag: "Catálogo", when: "3 dez", title: "Disney+ estreia séries em dezembro", body: "Cinco séries novas entram no catálogo até o fim do mês.", content: ["As estreias entram no catálogo ao longo de dezembro, com episódios novos toda semana.", "Elas estão incluídas em todos os planos, sem custo extra."], source: { name: "Disney+ — Central de Ajuda", url: "https://help.disneyplus.com" } },
  { id: "n-max", serviceId: "max", tag: "Preço", when: "1 dez", title: "HBO Max reajusta o plano Platinum", body: "O valor de referência sobe a partir de janeiro para novos assinantes.", content: ["O novo valor vale para quem assinar a partir de janeiro. Quem já assina o Platinum será avisado antes de qualquer mudança na própria cobrança.", "Os outros planos não mudam neste reajuste."], source: { name: "HBO Max — Central de Ajuda", url: "https://help.hbomax.com" } },
];

export type NoticeKind = "preco" | "plano" | "cobranca" | "teste";
export type Notice = {
  id: string;
  kind: NoticeKind;
  subId?: string;
  serviceId: string;
  title: string;
  body: string;
  when: string;
  read: boolean;
};

/** Avisos fixos de exemplo. Os de cobrança próxima são calculados a partir das inscrições. */
export const STATIC_NOTICES: Notice[] = [
  { id: "a-netflix-preco", kind: "preco", serviceId: "netflix", title: "Netflix vai ficar mais cara", body: "Padrão: de R$\u00a044,90 para R$\u00a049,90 a partir de 18 fev.", when: "Hoje", read: false },
  { id: "a-spotify-duo", kind: "plano", serviceId: "spotify", title: "Spotify encerra vendas do plano Duo", body: "Seu plano Individual não muda.", when: "12 dez", read: true },
  { id: "a-icloud-nov", kind: "cobranca", serviceId: "icloud", title: "iCloud+: cobrança de 22 nov", body: "R$ 14,90, conforme o seu cadastro.", when: "22 nov", read: true },
];

/** Avisos visíveis conforme as inscrições e os ajustes de avisos. */
export function noticesFor(
  subs: Subscription[],
  prefs: { price: boolean; plan: boolean; reminders: boolean },
): Notice[] {
  const has = (serviceId: string) => subs.some((s) => s.serviceId === serviceId);
  const fixed = STATIC_NOTICES.filter((n) => has(n.serviceId) && (n.kind === "preco" ? prefs.price : n.kind === "plano" ? prefs.plan : prefs.reminders));
  // Teste grátis: aviso 2 dias antes do fim.
  const trials: Notice[] = prefs.reminders
    ? subs
        .filter((s) => s.reminder && inTrial(s) && daysUntil(parseDate(s.trial!.end)) <= 2)
        .map((s) => {
          const d = parseDate(s.trial!.end);
          return {
            id: `t-${s.id}-${s.trial!.end}`,
            kind: "teste",
            subId: s.id,
            serviceId: s.serviceId,
            title: t("Teste do {name} termina {when}", { name: s.name, when: relative(d) }),
            body: t("Se não cancelar, a primeira cobrança é de {v} em {d}.", { v: brl(myPrice(s)), d: shortDate(d) }),
            when: t("Hoje"),
            read: false,
          };
        })
    : [];
  const charges: Notice[] = prefs.reminders
    ? upcoming(subs)
        .filter((s) => s.reminder && !inTrial(s) && daysUntil(parseDate(s.nextDate)) >= 0 && daysUntil(parseDate(s.nextDate)) <= Math.max(1, s.reminderDays ?? 1))
        .map((s) => {
          const d = parseDate(s.nextDate);
          return {
            id: `c-${s.id}-${s.nextDate}`,
            kind: "cobranca",
            subId: s.id,
            serviceId: s.serviceId,
            title: t("{name} cobra {when}", { name: s.name, when: relative(d) }),
            body: t("{v} em {d}.", { v: brl(myPrice(s)), d: shortDate(d) }),
            when: t("Hoje"),
            read: false,
          };
        })
    : [];
  const tr = (n: Notice): Notice => ({ ...n, title: t(n.title), body: t(n.body), when: t(n.when) });
  return [...fixed.filter((n) => !n.read).map(tr), ...trials, ...charges, ...fixed.filter((n) => n.read).map(tr)];
}

/* ---------- Insights ---------- */

/** Preços anteriores de cada plano (mais antigo primeiro), para o histórico. A data é quando o valor passou a valer. */
export const PRICE_HISTORY: Record<string, { from: string; price: number }[]> = {
  "netflix:padrao": [{ from: "2025-02-01", price: 39.9 }, { from: "2026-02-01", price: 44.9 }, { from: "2027-02-18", price: 49.9 }],
  "spotify:individual": [{ from: "2025-12-01", price: 19.9 }, { from: "2026-06-01", price: 21.9 }],
  "smartfit:black": [{ from: "2025-12-01", price: 119.9 }, { from: "2026-07-01", price: 129.9 }],
  "chatgpt:plus": [{ from: "2025-01-01", price: 119.9 }],
  "icloud:200gb": [{ from: "2025-01-01", price: 14.9 }],
  "claude:pro": [{ from: "2025-01-01", price: 110 }],
};

/** Inscrições que entraram neste mês (não existiam no mês passado). */
export const NEW_THIS_MONTH = ["claude"];

/** O que muda ao trocar para um plano mais barato. */
export const PLAN_NOTE: Record<string, string> = {
  "netflix:ads": "Mesmo catálogo, com anúncios",
  "smartfit:smart": "Só a sua unidade",
  "spotify:universitario": "Só para estudantes",
  "icloud:50gb": "Menos espaço",
  "disney:ads": "Mesmo catálogo, com anúncios",
  "max:basico": "Com anúncios",
};

/** Valor (a sua parte) de uma inscrição numa data: considera reajustes já anunciados. */
export function priceOn(s: Subscription, date: Date) {
  const hist = PRICE_HISTORY[`${s.serviceId}:${s.planId}`];
  const next = hist?.[hist.length - 1];
  if (!next || s.cycle !== "mensal" || parseDate(next.from) <= TODAY || date < parseDate(next.from)) return myPrice(s);
  return Math.round(myPrice(s) * (next.price / s.price) * 100) / 100;
}

/** Valor mensal (a sua parte) de uma inscrição num mês que já passou, pelo histórico de preços.
 *  `null` quando ela ainda não existia naquele mês. O mês atual usa o valor de hoje. */
export function valueInMonth(s: Subscription, year: number, month: number): number | null {
  const current = year === TODAY.getFullYear() && month === TODAY.getMonth();
  if (current) return monthlyValue(s);
  if (NEW_THIS_MONTH.includes(s.serviceId)) return null;
  const hist = PRICE_HISTORY[`${s.serviceId}:${s.planId}`];
  if (!hist || s.cycle !== "mensal") return monthlyValue(s);
  const at = new Date(year, month, 28);
  const entry = [...hist].reverse().find((h) => parseDate(h.from) <= at);
  if (!entry) return null;
  return Math.round(entry.price * (myPrice(s) / s.price) * 100) / 100;
}

/** Totais dos últimos `months` meses (o atual por último), com o valor de cada inscrição. */
export function monthHistory(subs: Subscription[], months = 6) {
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - (months - 1 - i), 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const values = subs
      .map((s) => ({ s, value: valueInMonth(s, year, month) }))
      .filter((x): x is { s: Subscription; value: number } => x.value !== null);
    const total = Math.round(values.reduce((tot, x) => tot + x.value, 0) * 100) / 100;
    return { year, month, total, values };
  });
}

/** Quanto sai em cada um dos próximos meses (cobranças no mês). Testes grátis entram depois do fim. */
export function projection(subs: Subscription[], months = 12) {
  return Array.from({ length: months }, (_, k) => {
    const y = TODAY.getFullYear();
    const m = TODAY.getMonth() + 1 + k;
    const date = new Date(y, m, 28);
    const month = date.getMonth();
    const value = subs.reduce((tot, s) => {
      if (s.trial && parseDate(s.trial.end) > new Date(y, m + 1, 0)) return tot;
      const day = chargeDayInMonth(s, date.getFullYear(), month);
      if (day === null) return tot;
      return tot + priceOn(s, new Date(date.getFullYear(), month, day));
    }, 0);
    return { month, year: date.getFullYear(), value: Math.round(value * 100) / 100 };
  });
}
