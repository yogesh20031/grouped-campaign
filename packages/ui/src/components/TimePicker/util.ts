import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

export const makeWheel = (
  base: string[],
  current: string,
  repeat = 1,
): string[] => {
  const repeated = Array.from({ length: repeat }, () => base).flat();
  if (!repeated.length) return repeated;
  const baseIndex = base.indexOf(current);
  const len = repeated.length;
  const middle = Math.floor(len / 2);
  if (baseIndex === -1) return repeated;
  const startIndex = (baseIndex - middle + len) % len;
  return repeated.slice(startIndex).concat(repeated.slice(0, startIndex));
};

export const formatTime = (
  hour: string,
  minute: string,
  second: string,
  period: string,
  is12Hour = false,
): string => {
  if (is12Hour) {
    return `${hour}:${minute}:${second} ${period}`;
  }
  return `${hour}:${minute}:${second}`;
};

export const periods = ["AM", "PM"];

export const getCurrentTimeValues = (is12Hour: boolean) => {
  const now = new Date();
  let hour = now.getHours();
  const minute = now.getMinutes().toString().padStart(2, "0");
  const second = now.getSeconds().toString().padStart(2, "0");
  const period = hour >= 12 ? "PM" : "AM";

  if (is12Hour) {
    hour = hour % 12 || 12;
  }

  const hourStr = hour.toString().padStart(2, "0");
  return { hourStr, minute, second, period };
};

export const getBaseHours = (is12Hour: boolean) => {
  return is12Hour
    ? Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0"))
    : Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"));
};

export const baseMinutes = Array.from({ length: 60 }, (_, i) =>
  i.toString().padStart(2, "0"),
);

export const baseSeconds = Array.from({ length: 60 }, (_, i) =>
  i.toString().padStart(2, "0"),
);

export const parseTimeValue = (
  timeStr: string | null,
  is12Hour: boolean = true,
) => {
  if (!timeStr) return null;
  const formats = ["HH:mm:ss", "H:mm:ss", "hh:mm:ss A", "h:mm:ss A"];
  let parsed = dayjs(timeStr, formats, true);

  if (!parsed.isValid()) {
    parsed = dayjs(timeStr);
  }

  if (!parsed.isValid()) return null;

  const hourToken = is12Hour ? "hh" : "HH";

  return {
    hour: parsed.format(hourToken),
    minute: parsed.format("mm"),
    second: parsed.format("ss"),
    period: is12Hour ? parsed.format("A") : "",
  };
};
