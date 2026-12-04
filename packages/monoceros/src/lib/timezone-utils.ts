import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

const WALL_CLOCK_FORMAT = "YYYY-MM-DDTHH:mm:ss";

// In case TimezonePicker is never clicked and browser sends a legacy timezone name normalize it to the modern name
const LEGACY_TIMEZONE_NAMES: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Atlantic/Faeroe": "Atlantic/Faroe",
  "Europe/Kiev": "Europe/Kyiv",
  "Etc/GMT": "UTC",
  "Etc/UCT": "UTC",
  "Etc/Universal": "UTC",
  "Etc/UTC": "UTC",
  "Etc/Zulu": "UTC",
};

export const normalizeTimezone = (timezoneName: string) =>
  LEGACY_TIMEZONE_NAMES[timezoneName] ?? timezoneName;

export const getBrowserTimezone = () =>
  normalizeTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);

const ABBREVIATION_LOCALES = ["en-US", "en-GB", "en-IN", "en-AU"];

const getShortTimezoneName = (timezoneName: string, at: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    timeZone: timezoneName,
    timeZoneName: "short",
  })
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName")?.value;

export const getTimezoneAbbreviation = (
  timezoneName: string,
  at: Date = new Date(),
) => {
  for (const locale of ABBREVIATION_LOCALES) {
    const label = getShortTimezoneName(timezoneName, at, locale);
    if (label && !/^(GMT|UTC)[+-]/.test(label)) return label;
  }
  return null;
};

export const getTimezoneShortLabel = (
  timezoneName: string,
  at: Date = new Date(),
) =>
  getTimezoneAbbreviation(timezoneName, at) ??
  getShortTimezoneName(timezoneName, at, "en-US") ??
  timezoneName;

export const wallClockInTimezoneToIso = (date: Date, timezoneName: string) =>
  dayjs.tz(dayjs(date).format(WALL_CLOCK_FORMAT), timezoneName).toISOString();

export const isoToWallClockInTimezone = (iso: string, timezoneName: string) =>
  dayjs(dayjs(iso).tz(timezoneName).format(WALL_CLOCK_FORMAT)).toDate();
