const FUSEAU = "Africa/Casablanca";
const jourISO = new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit" });
const jourLong = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const moment = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: FUSEAU });

/** Les jours sont des textes « 2026-12-31 », à l'heure du Maroc. */
export const jourDe = (date: Date) => jourISO.format(date);
export const decaler = (jour: string, n: number) => new Date(Date.parse(`${jour}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
export const enJourLong = (jour: string) => jourLong.format(new Date(`${jour}T00:00:00Z`));
export const enJourCourt = (jour: string) => jourCourt.format(new Date(`${jour}T00:00:00Z`));
export const enMoment = (iso: string) => moment.format(new Date(iso));
