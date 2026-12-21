import { describe, expect, it } from "vitest";
import { deliveryDelayFor, isHolidayNoticeOpen } from "./holiday-notice";

describe("isHolidayNoticeOpen — du 21/12 au 4/01 inclus, heure de Paris", () => {
  it.each([
    ["2026-12-20T22:59:59Z", false], // 20/12 23:59:59 à Paris
    ["2026-12-20T23:00:00Z", true], // 21/12 00:00
    ["2027-01-01T12:00:00Z", true],
    ["2027-01-04T22:59:59Z", true], // 4/01 23:59:59
    ["2027-01-04T23:00:00Z", false], // 5/01 00:00
    ["2027-12-25T12:00:00Z", false], // pas de retour l'année suivante
  ])("%s → %s", (iso, open) => {
    expect(isHolidayNoticeOpen(new Date(iso))).toBe(open);
  });
});

describe("deliveryDelayFor — commandes du 22/12 au 4/01 inclus, heure de Paris", () => {
  const usual = "entre 48 h et 10 jours";
  const held = "entre 48 h et 10 jours à compter du 5\u00a0janvier";
  it.each([
    ["2026-12-21T22:59:59Z", usual], // 21/12 23:59:59 : bandeau visible, délai habituel
    ["2026-12-21T23:00:00Z", held], // 22/12 00:00
    ["2027-01-04T22:59:59Z", held], // 4/01 23:59:59
    ["2027-01-04T23:00:00Z", usual], // 5/01 00:00
  ])("%s → %s", (iso, expected) => {
    expect(deliveryDelayFor(usual, new Date(iso))).toBe(expected);
  });
});
