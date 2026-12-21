"use client";

import { useSyncExternalStore } from "react";
import { deliveryDelayFor } from "@/lib/holiday-notice";

const subscribe = () => () => {};

/**
 * Délai de livraison affiché, reporté pendant les vacances. Les pages sont en
 * ISR (jusqu'à 24 h) : le HTML porte le délai habituel, l'horloge du visiteur
 * tranche après l'hydratation (même raison que `HolidayBanner`).
 */
export function DeliveryDelay({ delai }: { delai: string }) {
  return useSyncExternalStore(
    subscribe,
    () => deliveryDelayFor(delai, new Date()),
    () => delai,
  );
}
