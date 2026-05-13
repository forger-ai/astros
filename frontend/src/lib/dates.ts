import { es } from "date-fns/locale";
import { format, parseISO } from "date-fns";

export function formatLongDate(isoDate: string): string {
  try {
    const date = parseISO(isoDate);
    const raw = format(date, "EEEE d 'de' MMMM", { locale: es });
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  } catch {
    return isoDate;
  }
}

export function todayLocalIsoDate(): string {
  return format(new Date(), "yyyy-MM-dd");
}
