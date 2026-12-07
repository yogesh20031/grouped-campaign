"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { MAX_VIDEO_BYTES, startVideoUploadSchema, VIDEO_MIME_TYPES } from "@gc/shared";
import { Button, Progress } from "@gc/ui";

import { finishVideoUploadAction, startVideoUploadAction } from "../actions";
import { compressVideo } from "../_lib/compress-video";
import { uploadFile } from "../_lib/upload-file";

type UploadState =
  | { step: "idle"; message: string }
  | { step: "compressing"; percent: number }
  | { step: "uploading"; percent: number }
  | { step: "finishing" };

const ACCEPT = VIDEO_MIME_TYPES.join(",");
const MAX_MB = MAX_VIDEO_BYTES / (1024 * 1024);
// Bigger originals are fine because they shrink on the device; only the compressed file must fit MAX_MB.
const MAX_SOURCE_BYTES = 4 * 1024 * 1024 * 1024;
const IDLE: UploadState = { step: "idle", message: "" };
const isVideoType = (type: string): boolean => VIDEO_MIME_TYPES.some((allowed) => allowed === type);

export function VideoUploader({ jobId, isNewVersion }: { jobId: string; isNewVersion: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploadState>(IDLE);
  const fail = (message: string) => setState({ step: "idle", message });

  const upload = async (original: File) => {
    if (!isVideoType(original.type)) return fail("Upload an MP4, MOV or WebM video");
    if (original.size > MAX_SOURCE_BYTES)
      return fail("This video is too long. Trim it and try again.");

    setState({ step: "compressing", percent: 0 });
    const { file } = await compressVideo(original, (percent) =>
      setState({ step: "compressing", percent }),
    );

    const input = { fileName: file.name, mimeType: file.type, sizeBytes: file.size };
    const checked = startVideoUploadSchema.safeParse(input);
    if (!checked.success) return fail(checked.error.issues[0]?.message ?? "Choose a video.");

    setState({ step: "uploading", percent: 0 });
    const started = await startVideoUploadAction(jobId, checked.data);
    if (!started.ok) return fail(started.message);

    try {
      await uploadFile(started.ticket.uploadUrl, file, (percent) =>
        setState({ step: "uploading", percent }),
      );
    } catch {
      return fail("The upload didn't finish. Check your connection and try again.");
    }

    setState({ step: "finishing" });
    const finished = await finishVideoUploadAction(jobId, started.ticket.versionId);
    setState(finished.ok ? IDLE : { step: "idle", message: finished.message });
  };

  const onChoose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void upload(file);
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={onChoose}
        aria-label="Choose a video to upload"
        data-testid="video-file-input"
      />
      {state.step === "idle" && (
        <>
          <Button
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => inputRef.current?.click()}
            dataTestId="upload-video"
          >
            {isNewVersion ? "Upload new version" : "Upload video"}
          </Button>
          <p className="text-muted-foreground text-xs">
            MP4, MOV or WebM. We shrink it to 720p before uploading; it must end up under {MAX_MB}{" "}
            MB.
          </p>
          {state.message && (
            <p className="text-destructive text-xs" role="alert" data-testid="upload-error">
              {state.message}
            </p>
          )}
        </>
      )}
      {state.step === "compressing" && (
        <StepProgress
          percent={state.percent}
          label="Making your video smaller…"
          testId="compress-progress"
        />
      )}
      {state.step === "uploading" && (
        <StepProgress percent={state.percent} label="Uploading…" testId="upload-progress" />
      )}
      {state.step === "finishing" && (
        <p className="text-muted-foreground text-xs">Checking your video…</p>
      )}
    </div>
  );
}

function StepProgress({
  percent,
  label,
  testId,
}: {
  percent: number;
  label: string;
  testId: string;
}) {
  return (
    <div className="space-y-1" data-testid={testId}>
      <Progress value={percent} aria-label={label} />
      <p className="text-muted-foreground text-xs">
        {label} {percent}%
      </p>
    </div>
  );
}
