"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  FieldError,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gc/ui";

import { CampaignParticipationType, CONTENT_DUE_BY, ContentDueByType } from "@gc/shared";
import type { PublishInput } from "@gc/shared";

import { pickEnum } from "@/helpers/pickEnum";

import { publishCampaignAction } from "../actions";
import type { SaveFailure } from "../_lib/save-result";
import { ChoiceCards } from "./ChoiceCards";

type LaunchType = PublishInput["launchType"];

const LAUNCH_OPTIONS = [
  { value: "immediate", label: "Launch Immediately" },
  { value: "scheduled", label: "Schedule for Later" },
] as const;

const CONTENT_DUE_BY_LABELS: Record<(typeof CONTENT_DUE_BY)[number], string> = {
  [ContentDueByType.TWENTY_FOUR_HOURS_AFTER_JOINING]: "24 hours after joining",
  [ContentDueByType.FORTY_EIGHT_HOURS_AFTER_JOINING]: "48 hours after joining",
  [ContentDueByType.THREE_DAYS_AFTER_JOINING]: "3 days after joining",
  [ContentDueByType.FOUR_DAYS_AFTER_JOINING]: "4 days after joining",
  [ContentDueByType.FIVE_DAYS_AFTER_JOINING]: "5 days after joining",
  [ContentDueByType.SIX_DAYS_AFTER_JOINING]: "6 days after joining",
  [ContentDueByType.SEVEN_DAYS_AFTER_JOINING]: "7 days after joining",
};

type LaunchCampaignDialogProps = { campaignId: string; canLaunch: boolean };

export function LaunchCampaignDialog({ campaignId, canLaunch }: LaunchCampaignDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [launchType, setLaunchType] = useState<LaunchType>("immediate");
  const [startAt, setStartAt] = useState("");
  const [contentDueBy, setContentDueBy] = useState<(typeof CONTENT_DUE_BY)[number]>(
    ContentDueByType.TWENTY_FOUR_HOURS_AFTER_JOINING,
  );
  const [failure, setFailure] = useState<SaveFailure | null>(null);

  const isScheduled = launchType === "scheduled";

  const handleLaunch = () =>
    startTransition(async () => {
      const result = await publishCampaignAction(campaignId, {
        name,
        launchType,
        startDate: isScheduled && startAt ? new Date(startAt).toISOString() : null,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        contentDueBy,
        participationType: CampaignParticipationType.CLOSED,
      });
      if (!result.ok) {
        setFailure(result);
        return;
      }
      router.push("/campaigns");
    });

  return (
    <Dialog>
      <DialogTrigger asChild dataTestId="launch-campaign-trigger">
        <Button disabled={!canLaunch} dataTestId="launch-campaign-button">
          Launch Campaign
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Launch your campaign</DialogTitle>
          <DialogDescription>
            Name it and pick when it starts. Invites to brands and creators go out when it launches.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <FieldLabel htmlFor="campaign-name" dataTestId="campaign-name-label">
              Campaign Name<span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="campaign-name"
              value={name}
              maxLength={120}
              onChange={(event) => {
                setName(event.target.value);
                if (failure?.fields.name) setFailure(null);
              }}
              placeholder="Enter campaign name"
              aria-invalid={Boolean(failure?.fields.name)}
              dataTestId="campaign-name-input"
            />
            {failure?.fields.name && (
              <FieldError dataTestId="campaign-name-error">{failure.fields.name}</FieldError>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel dataTestId="campaign-start-date-label">Campaign Start Date</FieldLabel>
            <ChoiceCards
              label="Campaign Start Date"
              testId="launch-type"
              value={launchType}
              options={LAUNCH_OPTIONS}
              onChange={setLaunchType}
            />
          </div>

          {isScheduled && (
            <div className="space-y-2">
              <FieldLabel htmlFor="start-datetime" dataTestId="start-datetime-label">
                Start Date & Time <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="start-datetime"
                type="datetime-local"
                value={startAt}
                onChange={(event) => setStartAt(event.target.value)}
                dataTestId="start-datetime-input"
              />
              {failure?.fields.startDate && (
                <FieldError dataTestId="start-datetime-error">
                  {failure.fields.startDate}
                </FieldError>
              )}
            </div>
          )}

          <div className="space-y-2">
            <FieldLabel dataTestId="content-due-by-label">Content due by</FieldLabel>
            <Select
              value={contentDueBy}
              onValueChange={(value) =>
                setContentDueBy(pickEnum(value, CONTENT_DUE_BY) ?? contentDueBy)
              }
              dataTestId="content-due-by-select"
            >
              <SelectTrigger className="w-full" dataTestId="content-due-by-trigger">
                <SelectValue
                  placeholder="Select when content is due"
                  dataTestId="content-due-by-value"
                />
              </SelectTrigger>
              <SelectContent dataTestId="content-due-by-options">
                {CONTENT_DUE_BY.map((option) => (
                  <SelectItem key={option} value={option} dataTestId={`content-due-by-${option}`}>
                    {CONTENT_DUE_BY_LABELS[option]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {failure && !failure.fields.name && !failure.fields.startDate && (
            <p className="text-destructive text-sm" role="alert" data-testid="launch-error">
              {failure.message}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button disabled={isPending} onClick={handleLaunch} dataTestId="confirm-launch-button">
            {isPending ? "Launching…" : "Launch Campaign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
