/** Formata um número com vírgula decimal pt-BR (ex.: 4.6 -> "4,6"). */
export function formatDecimal(value: number, digits = 1): string {
  return value.toFixed(digits).replace(".", ",");
}

/** Formata um inteiro com separador de milhar pt-BR (ex.: 12840 -> "12.840"). */
export function formatCount(value: number): string {
  return value.toLocaleString("pt-BR");
}

/** Percentual de progresso de leitura, 0–100. */
export function readingPercent(currentPage: number, pages: number): number {
  if (pages <= 0) return 0;
  return Math.min(100, Math.round((currentPage / pages) * 100));
}

const SHORT_MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/** Data curta pt-BR a partir de ISO ("2026-07-12" -> "12 jul"). */
export function formatShortDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`;
}

/** "Leu de 12 jul a 20 jul" / "Terminou em 20 jul" / "Começou em 12 jul". */
export function readingDates(startedAt?: string, finishedAt?: string): string | null {
  if (startedAt && finishedAt)
    return `Leu de ${formatShortDate(startedAt)} a ${formatShortDate(finishedAt)}`;
  if (finishedAt) return `Terminou em ${formatShortDate(finishedAt)}`;
  if (startedAt) return `Começou em ${formatShortDate(startedAt)}`;
  return null;
}

/** Data/hora de um post do feed: relativo até 7 dias ("há 20 min", "há 3 h",
 * "há 3 dias"), absoluto depois ("12 de ago"). `now` é injetável pra teste. */
export function formatFeedDate(date: Date, now: Date = new Date()): string {
  const diffMs = Math.max(now.getTime() - date.getTime(), 0);
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return `há ${Math.max(diffMin, 1)} min`;
  if (diffHours < 24) return `há ${diffHours} h`;
  if (diffDays < 7) return diffDays === 1 ? "há 1 dia" : `há ${diffDays} dias`;

  return `${date.getDate()} de ${SHORT_MONTHS[date.getMonth()]}`;
}

/** Data e hora curtas pt-BR para notificações ("20 jul, 18:10"). */
export function formatNotificationTime(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${formatShortDate(iso)}, ${time}`;
}

/** Data de hoje em ISO (YYYY-MM-DD). */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Hora "HH:mm" de um ISO, pro mural do clube. */
export function formatClockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

