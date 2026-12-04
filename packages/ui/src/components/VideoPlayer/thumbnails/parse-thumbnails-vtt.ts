export type ThumbnailCue = {
  start: number;
  end: number;
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

const TIMING_PATTERN =
  /^((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})\s+-->\s+((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})/;
const REGION_PATTERN = /^(.*)#xywh=(\d+),(\d+),(\d+),(\d+)$/;
const ABSOLUTE_URL_PATTERN = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const ORIGIN_PATTERN = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]+/i;

const parseTimestamp = (value: string) => {
  const parts = value.replace(",", ".").split(":").map(Number);
  return parts.reduce((total, part) => total * 60 + part, 0);
};

const withSignature = (imagePath: string, vttUrl: string) => {
  const query = /\?([^#]*)/.exec(vttUrl)?.[1];
  if (!query || imagePath.includes("?")) return imagePath;
  return `${imagePath}?${query}`;
};

export const resolveThumbnailUrl = (imagePath: string, vttUrl: string) => {
  if (ABSOLUTE_URL_PATTERN.test(imagePath)) return imagePath;
  const vttPath = vttUrl.split(/[?#]/)[0];
  const signedPath = withSignature(imagePath, vttUrl);
  if (imagePath.startsWith("/")) {
    const origin = ORIGIN_PATTERN.exec(vttPath)?.[0] ?? "";
    return `${origin}${signedPath}`;
  }
  return `${vttPath.slice(0, vttPath.lastIndexOf("/") + 1)}${signedPath}`;
};

export const parseThumbnailsVtt = (
  text: string,
  vttUrl: string,
): ThumbnailCue[] => {
  const lines = text.split(/\r?\n/);
  const cues: ThumbnailCue[] = [];

  lines.forEach((line, index) => {
    const timing = TIMING_PATTERN.exec(line.trim());
    if (!timing) return;
    const region = REGION_PATTERN.exec((lines[index + 1] ?? "").trim());
    if (!region) return;
    const start = parseTimestamp(timing[1]);
    const end = parseTimestamp(timing[2]);
    const width = Number(region[4]);
    const height = Number(region[5]);
    if (end <= start || width <= 0 || height <= 0) return;
    cues.push({
      start,
      end,
      imageUrl: resolveThumbnailUrl(region[1], vttUrl),
      x: Number(region[2]),
      y: Number(region[3]),
      width,
      height,
    });
  });

  return cues.sort((a, b) => a.start - b.start);
};

export const findThumbnailIndex = (cues: ThumbnailCue[], seconds: number) => {
  if (cues.length === 0) return -1;
  let low = 0;
  let high = cues.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (cues[middle].start <= seconds) low = middle;
    else high = middle - 1;
  }
  return low;
};
