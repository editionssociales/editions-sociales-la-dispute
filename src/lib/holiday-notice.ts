import { isoDayParis } from "./format";

/**
 * Bandeau des vacances de fin d'année (client 2026-12-21). Jours de
 * PARIS, bornes incluses. Le bandeau est visible dès la veille (21/12, demande
 * du client) ; l'annonce, elle, porte sur les commandes passées du 22/12 au
 * 4/01, qui partent le 5/01. Hors fenêtre, rien ne s'affiche : aucun
 * geste ni déploiement n'est nécessaire le 5 janvier.
 */
const FIRST_DAY = "2026-12-21";
const LAST_DAY = "2027-01-04";

export const HOLIDAY_NOTICE_TEXT =
  "Les Éditions sociales et La Dispute sont en vacances\u00a0: les commandes passées entre le 22\u00a0décembre et le 4\u00a0janvier inclus seront expédiées le 5\u00a0janvier.";

export function isHolidayNoticeOpen(now: Date): boolean {
  const day = isoDayParis(now);
  return day !== null && day >= FIRST_DAY && day <= LAST_DAY;
}
