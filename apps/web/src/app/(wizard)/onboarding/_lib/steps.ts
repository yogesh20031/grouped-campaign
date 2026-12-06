import { BookText, CircleDollarSign, Clapperboard, Eye, Handshake, UserStar } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { WIZARD_STEP_LABELS, wizardStepsFor } from "@gc/shared";
import type { CampaignDetail, WizardStep } from "@gc/shared";

import type { StepDefinition } from "@/merope/onboarding/flows/types";

type StepCopy = { icon: LucideIcon; title: string; description: string };

const STEP_COPY: Record<WizardStep, StepCopy> = {
  basics: {
    icon: BookText,
    title: "Campaign Basics Guide",
    description: "Define what you're promoting and what creators should make.",
  },
  videoPreferences: {
    icon: Clapperboard,
    title: "Video Preferences Guide",
    description: "Set how videos are formatted and shared.",
  },
  creatorPreferences: {
    icon: UserStar,
    title: "Creator Preferences Guide",
    description: "Choose the right creator type for your campaign.",
  },
  inviteBrands: {
    icon: Handshake,
    title: "Invite Brands Guide",
    description: "Pick the brands to share the video with. Invites go out when you publish.",
  },
  rewards: {
    icon: CircleDollarSign,
    title: "Creator Rewards Guide",
    description: "Set what each creator earns.",
  },
  preview: {
    icon: Eye,
    title: "Campaign Preview",
    description: "Check everything, then publish.",
  },
};

const GROUPED_DESCRIPTIONS: Partial<Record<WizardStep, string>> = {
  creatorPreferences:
    "Choose the right creator type for your campaign. Invited brands see these rules before they join.",
  rewards: "Set the creator fee and who pays what.",
};

export const stepHref = (campaignId: string, step: WizardStep) =>
  `/onboarding/${campaignId}/${step}`;

export const stepCopy = (step: WizardStep, isGrouped: boolean): StepCopy => ({
  ...STEP_COPY[step],
  description: (isGrouped && GROUPED_DESCRIPTIONS[step]) || STEP_COPY[step].description,
});

export const stepDefinitions = (campaignId: string, isGrouped: boolean): StepDefinition[] =>
  wizardStepsFor(isGrouped).map((step) => ({
    id: step,
    path: stepHref(campaignId, step),
    label: WIZARD_STEP_LABELS[step],
    icon: STEP_COPY[step].icon,
  }));

export const firstIncompleteStep = (campaign: CampaignDetail): WizardStep => {
  const steps = wizardStepsFor(campaign.basics.isGrouped);
  return steps.find((step) => step === campaign.lastSavedStep) ?? steps[0] ?? "basics";
};
