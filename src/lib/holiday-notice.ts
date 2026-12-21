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

/** Premier jour dont les commandes attendent le 5 janvier — un jour après l'apparition du bandeau. */
const FIRST_HELD_DAY = "2026-12-22";

function isBetween(date: Date, first: string, last: string): boolean {
  const day = isoDayParis(date);
  return day !== null && day >= first && day <= last;
}

export function isHolidayNoticeOpen(now: Date): boolean {
  return isBetween(now, FIRST_DAY, LAST_DAY);
}

/**
 * Délai annoncé pour une commande passée à `orderedAt` : le délai habituel
 * (`PagesLegales.livraisonDelai`), compté à partir du 5 janvier si la commande
 * tombe pendant les vacances. Se lit après « Livraison … » comme dans
 * « comptez … pour la recevoir ».
 */
export function deliveryDelayFor(delai: string, orderedAt: Date): string {
  return isBetween(orderedAt, FIRST_HELD_DAY, LAST_DAY)
    ? `${delai} à compter du 5\u00a0janvier`
    : delai;
}
