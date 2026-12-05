import type { VideoReviewStatus } from "@gc/shared";
type BadgeVariant = "available" | "secondary" | "destructive" | "warning";

export const REVIEW_STATUS: Record<VideoReviewStatus, { label: string; variant: BadgeVariant }> = {
  PENDING: { label: "Pending Review", variant: "warning" },
  APPROVED: { label: "Approved", variant: "available" },
  PAID: { label: "Paid", variant: "available" },
  REVISION: { label: "Revision Requested", variant: "secondary" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

const ORDINALS = ["First", "Second", "Final"];

// Merope's labels: the third request is the last one a brand can make.
export const revisionLabel = (index: number) => `${ORDINALS[index] ?? `${index + 1}th`} Revision`;

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const MIME_LABELS: Record<string, string> = {
  "video/mp4": "MP4",
  "video/quicktime": "MOV",
  "video/webm": "WebM",
};
