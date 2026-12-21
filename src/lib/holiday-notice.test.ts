import { describe, expect, it } from "vitest";
import { isHolidayNoticeOpen } from "./holiday-notice";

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
