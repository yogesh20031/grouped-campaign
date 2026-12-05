"use client";

import { useState } from "react";
import type { SyntheticEvent } from "react";

import { formatBytes, MIME_LABELS } from "../_lib/review-display";

type Metadata = { width: number; height: number; duration: number };

type VideoSpecificationsProps = { src: string | null; mimeType: string; sizeBytes: number };

// Resolution and length aren't stored, so the browser reads them from the file's header.
export function VideoSpecifications({ src, mimeType, sizeBytes }: VideoSpecificationsProps) {
  const [metadata, setMetadata] = useState<Metadata | null>(null);

  const onLoaded = (event: SyntheticEvent<HTMLVideoElement>) => {
    const { videoWidth, videoHeight, duration } = event.currentTarget;
    setMetadata({ width: videoWidth, height: videoHeight, duration });
  };

  const bitrate =
    metadata && metadata.duration > 0
      ? `${((sizeBytes * 8) / metadata.duration / 1_000_000).toFixed(1)} Mbps`
      : "N/A";
  const rows = [
    { label: "Format", value: MIME_LABELS[mimeType] ?? "N/A" },
    { label: "Resolution", value: metadata ? `${metadata.width}x${metadata.height}` : "N/A" },
    { label: "Bitrate", value: bitrate },
    { label: "File Size", value: sizeBytes > 0 ? formatBytes(sizeBytes) : "N/A" },
    { label: "Duration", value: metadata ? `${metadata.duration.toFixed(1)} sec` : "N/A" },
  ];

  return (
    <section className="space-y-3" aria-label="Video specifications">
      <h3 className="font-semibold">Video Specifications</h3>
      {src && (
        <video src={src} preload="metadata" muted className="hidden" onLoadedMetadata={onLoaded} />
      )}
      <dl className="divide-border divide-y text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-2 py-2">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
