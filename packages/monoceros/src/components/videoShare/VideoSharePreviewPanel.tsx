import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

import type { PlatformConfig } from "../PlatformSelector";
import type { VideoShareVideo } from "./types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../Select";

const PREVIEW_PANEL_EXPANDED_WIDTH = 360;
const PREVIEW_PANEL_COLLAPSED_WIDTH = 52;

export interface VideoSharePreviewPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  platformIds: string[];
  selectedPlatformId: string | null;
  onSelectedPlatformChange: (id: string) => void;
  availablePlatforms: PlatformConfig[];
  renderPreview: (platformId: string) => ReactNode;
  previewVideos?: VideoShareVideo[];
  previewVideoId?: string | null;
  onPreviewVideoChange?: (videoId: string) => void;
}

export const VideoSharePreviewPanel = ({
  open,
  onOpenChange,
  platformIds,
  selectedPlatformId,
  onSelectedPlatformChange,
  availablePlatforms,
  renderPreview,
  previewVideos,
  previewVideoId,
  onPreviewVideoChange,
}: VideoSharePreviewPanelProps) => {
  if (platformIds.length === 0 || !selectedPlatformId) return null;

  const getPlatform = (id: string) =>
    availablePlatforms.find((platform) => platform.id === id);
  const showPlatformSwitcher = platformIds.length > 1;
  const showVideoPager =
    !!previewVideos && previewVideos.length > 1 && !!onPreviewVideoChange;

  return (
    <motion.aside
      initial={{ opacity: 0 }}
      animate={{
        width: open
          ? PREVIEW_PANEL_EXPANDED_WIDTH
          : PREVIEW_PANEL_COLLAPSED_WIDTH,
        opacity: 1,
      }}
      transition={{
        width: { type: "spring", stiffness: 320, damping: 32 },
        opacity: { duration: 0.3, delay: 0.15 },
      }}
      className="hidden shrink-0 overflow-hidden rounded-2xl border md:flex"
    >
      {open ? (
        <div className="flex h-full w-full flex-col gap-3 p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Live Preview</p>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Collapse preview"
              className="rounded-md p-1 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          {showPlatformSwitcher && (
            <Select
              value={selectedPlatformId}
              onValueChange={onSelectedPlatformChange}
              dataTestId="preview-platform-select"
            >
              <SelectTrigger
                className="w-full"
                dataTestId="preview-platform-select-trigger"
              >
                <SelectValue dataTestId="preview-platform-select-value" />
              </SelectTrigger>
              <SelectContent dataTestId="preview-platform-select-content">
                {platformIds.map((id) => {
                  const platform = getPlatform(id);
                  const Icon = platform?.icon;
                  return (
                    <SelectItem
                      key={id}
                      value={id}
                      dataTestId={`preview-platform-select-item-${id}`}
                    >
                      <div className="flex items-center gap-2">
                        {Icon && <Icon aria-hidden className="size-4" />}
                        <span>{platform?.name ?? id}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          )}
          {showVideoPager && previewVideos && (
            <div className="flex gap-2 pb-1">
              {previewVideos.map((video, index) => {
                const selected = video.videoId === previewVideoId;
                return (
                  <button
                    key={video.videoId}
                    type="button"
                    aria-label={`Preview video ${index + 1}`}
                    aria-pressed={selected}
                    onClick={() => onPreviewVideoChange?.(video.videoId)}
                    className={[
                      "relative h-12 w-9 shrink-0 overflow-hidden rounded-md border bg-neutral-100 transition",
                      selected ? "border-primary ring-primary/25 ring-2" : "",
                    ].join(" ")}
                  >
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-neutral-500">
                        {index + 1}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {renderPreview(selectedPlatformId)}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Show preview"
          className="flex h-full w-full items-center justify-center transition"
        >
          <ChevronLeft className="size-4" />
        </button>
      )}
    </motion.aside>
  );
};
