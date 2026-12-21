"use client";

import { useSyncExternalStore } from "react";
import { HOLIDAY_NOTICE_TEXT, isHolidayNoticeOpen } from "@/lib/holiday-notice";

const subscribe = () => () => {};

/**
 * Bandeau des vacances, au-dessus de la navbar sur toutes les pages publiques.
 *
 * Client malgré son contenu statique : les pages sont en ISR (jusqu'à 24 h),
 * un rendu serveur seul le laisserait affiché après la date, ou absent le
 * premier jour. `renderedOpen` (état au moment du rendu serveur) sert le HTML
 * et l'hydratation à l'identique, l'horloge du visiteur tranche juste après.
 */
export function HolidayBanner({ renderedOpen }: { renderedOpen: boolean }) {
  const open = useSyncExternalStore(
    subscribe,
    () => isHolidayNoticeOpen(new Date()),
    () => renderedOpen,
  );
  if (!open) return null;
  return (
    <aside
      aria-label="Vacances et expéditions"
      className="bg-pop-yellow px-4 py-2.5 text-center font-sans text-sm font-bold leading-snug text-ink sm:text-[15px]"
    >
      {HOLIDAY_NOTICE_TEXT}
    </aside>
  );
}
