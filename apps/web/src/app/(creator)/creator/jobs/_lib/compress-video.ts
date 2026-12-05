// Brands review these clips on screens, not cinema walls, so 720p at low quality is plenty and turns a
// 300 MB phone video into a few dozen MB before it ever leaves the creator's device.
const MAX_SHORT_SIDE = 720;
const MAX_FRAME_RATE = 30;

export type CompressedVideo = { file: File; compressed: boolean };

export async function compressVideo(
  file: File,
  onProgress: (percent: number) => void,
): Promise<CompressedVideo> {
  const original = { file, compressed: false };
  // Loaded on demand so the jobs page doesn't ship the encoder to everyone who just reads it.
  const media = await import("mediabunny");
  if (!(await media.canEncodeVideo("avc"))) return original;

  const input = new media.Input({ source: new media.BlobSource(file), formats: media.ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) return original;

    const output = new media.Output({
      format: new media.Mp4OutputFormat({ fastStart: "in-memory" }),
      target: new media.BufferTarget(),
    });
    const conversion = await media.Conversion.init({
      input,
      output,
      video: {
        ...scaledSize(track.displayWidth, track.displayHeight),
        codec: "avc",
        quality: new media.Quality("low"),
        frameRate: MAX_FRAME_RATE,
        forceTranscode: true,
      },
      audio: { codec: "aac", quality: new media.Quality("low") },
    });
    // A dropped audio track would silently ship a mute video, so anything discarded means "send as is".
    if (!conversion.isValid || conversion.discardedTracks.length > 0) return original;

    conversion.onProgress = (progress) => onProgress(Math.round(progress * 100));
    await conversion.execute();

    const buffer = output.target.buffer;
    if (!buffer || buffer.byteLength >= file.size) return original;
    return {
      file: new File([buffer], `${baseName(file.name)}.mp4`, { type: "video/mp4" }),
      compressed: true,
    };
  } catch {
    return original;
  } finally {
    input.dispose();
  }
}

function scaledSize(width: number, height: number) {
  const shortSide = Math.min(width, height);
  if (shortSide <= MAX_SHORT_SIDE) return {};
  const scale = MAX_SHORT_SIDE / shortSide;
  // H.264 needs even dimensions.
  const even = (value: number) => Math.max(2, Math.round((value * scale) / 2) * 2);
  return { width: even(width), height: even(height), fit: "fill" as const };
}

const baseName = (name: string) => name.replace(/\.[^.]+$/, "") || "video";
