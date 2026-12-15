import { describe, expect, it } from "vitest";
import { platformOf } from "../../../shared/platform";
import { isHexColor, lighten } from "../../../shared/color";
import { colomboDate, daysBetween, isYmd, newYearStatus, resolveActiveSeason } from "../../../shared/siteTime";

describe("platformOf", () => {
  it("matches the panel's own compatibility text", () => {
    expect(platformOf({ compatibility: "iOS 17" })).toBe("ios");
    expect(platformOf({ compatibility: "Android 12+" })).toBe("android");
    expect(platformOf({ compatibility: "iOS • Android" })).toBe("both");
    expect(platformOf({ compatibility: "", tag: "EXTERNAL IPA" })).toBe("ios");
    expect(platformOf({ compatibility: "PC" })).toBe("external");
  });
});

describe("colour", () => {
  it("accepts only 6-digit hex and lightens toward white", () => {
    expect(isHexColor("#ff1a1a")).toBe(true);
    expect(isHexColor("red")).toBe(false);
    expect(lighten("#000000", 0.5)).toBe("#808080");
    expect(lighten("bogus", 0)).toBe("#ff1a1a");
  });
});

const base = { seasonMode: "off" as const, seasonSchedule: { enabled: false, season: "winter" as const, startDate: "", endDate: "" } };

describe("Sri Lanka date-only scheduling", () => {
  // 2026-12-31 18:00 UTC is 2027-01-01 in Colombo (UTC+5:30 → 23:30 on 31 Dec is still Dec 31; 2027-01-01 00:30 Colombo = 2026-12-31 19:00 UTC)
  it("uses the Colombo calendar day, not UTC", () => {
    expect(colomboDate(Date.parse("2026-12-31T18:29:00Z"))).toBe("2026-12-31");
    expect(colomboDate(Date.parse("2026-12-31T18:31:00Z"))).toBe("2027-01-01");
  });
  it("validates YYYY-MM-DD strictly", () => {
    expect(isYmd("2026-02-28")).toBe(true);
    expect(isYmd("2026-02-30")).toBe(false);
    expect(isYmd("2026-1-1")).toBe(false);
    expect(isYmd("")).toBe(false);
  });
  it("counts whole days", () => {
    expect(daysBetween("2026-12-14", "2027-01-01")).toBe(18);
  });
  it("New Year: pre-announce countdown, inclusive start and end, auto-off after end", () => {
    const s = { newYearModeEnabled: true, newYearStartDate: "2027-01-01", newYearEndDate: "2027-01-03", newYearPreDays: 19 };
    const at = (ymd: string) => Date.parse(`${ymd}T06:00:00+05:30`);
    expect(newYearStatus(s, at("2026-12-12"))).toEqual({ state: "off", daysLeft: 0, active: false });
    expect(newYearStatus(s, at("2026-12-13"))).toEqual({ state: "pre", daysLeft: 19, active: false });
    expect(newYearStatus(s, at("2026-12-14"))).toEqual({ state: "pre", daysLeft: 18, active: false });
    expect(newYearStatus(s, at("2027-01-01"))).toEqual({ state: "live", daysLeft: 0, active: true });
    expect(newYearStatus(s, at("2027-01-03"))).toEqual({ state: "live", daysLeft: 0, active: true });
    expect(newYearStatus(s, at("2027-01-04"))).toEqual({ state: "ended", daysLeft: 0, active: false });
  });
  it("New Year is off when disabled or dates are missing", () => {
    expect(newYearStatus({ newYearModeEnabled: false, newYearStartDate: "2027-01-01", newYearEndDate: "2027-01-03", newYearPreDays: 19 }).active).toBe(false);
    expect(newYearStatus({ newYearModeEnabled: true, newYearStartDate: "", newYearEndDate: "", newYearPreDays: 19 }).state).toBe("off");
  });
  it("season schedule overrides manual mode inside its window only", () => {
    const schedule = { enabled: true, season: "summer" as const, startDate: "2026-12-20", endDate: "2026-12-25" };
    const at = (ymd: string) => Date.parse(`${ymd}T06:00:00+05:30`);
    expect(resolveActiveSeason({ ...base, seasonMode: "winter", seasonSchedule: schedule }, at("2026-12-19"))).toBe("winter");
    expect(resolveActiveSeason({ ...base, seasonMode: "winter", seasonSchedule: schedule }, at("2026-12-22"))).toBe("summer");
    expect(resolveActiveSeason({ ...base, seasonMode: "winter", seasonSchedule: schedule }, at("2026-12-26"))).toBe("winter");
  });
  it("empty schedule end date means open-ended from start", () => {
    const schedule = { enabled: true, season: "rain" as const, startDate: "2026-12-20", endDate: "" };
    expect(resolveActiveSeason({ ...base, seasonMode: "auto", seasonSchedule: schedule }, Date.parse("2027-03-01T06:00:00+05:30"))).toBe("rain");
  });
});
