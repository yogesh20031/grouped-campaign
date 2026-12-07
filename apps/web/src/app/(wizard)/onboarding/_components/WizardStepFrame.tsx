"use client";

import type { ReactNode } from "react";

import { Badge, Button } from "@gc/ui";

import { wizardStepsFor } from "@gc/shared";
import type { CampaignDetail, WizardStep } from "@gc/shared";

import { useWizardNavigation } from "@/hooks/useWizardNavigation";
import { CampaignFormCardShell } from "@/merope/onboarding/components/CampaignFormCardShell";
import { OnboardingStepperSidebar } from "@/merope/onboarding/components/OnboardingStepperSidebar";

import type { SaveFailure, SaveResult } from "../_lib/save-result";
import { CampaignPhonePreview } from "./CampaignPhonePreview";
import { stepCopy, stepDefinitions } from "../_lib/steps";

type WizardStepFrameProps = {
  campaign: CampaignDetail;
  /** The campaign with this step's unsaved edits applied, so the phone preview keeps up with the form. */
  draft?: CampaignDetail;
  step: WizardStep;
  isGrouped?: boolean;
  save?: () => Promise<SaveResult>;
  primaryAction?: ReactNode;
  children: ReactNode;
};

export function WizardStepFrame({
  campaign,
  draft = campaign,
  step,
  isGrouped = campaign.basics.isGrouped,
  save,
  primaryAction,
  children,
}: WizardStepFrameProps) {
  const steps = wizardStepsFor(isGrouped);
  const index = Math.max(steps.indexOf(step), 0);
  const previous = steps[index - 1];
  const next = steps[index + 1];
  const copy = stepCopy(step, isGrouped);
  const { goTo, isPending, failure } = useWizardNavigation(campaign.id, save);

  const handleStepClick = (target: number) => {
    const targetStep = steps[target];
    if (targetStep && targetStep !== step) goTo(targetStep);
  };

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
      <aside className="flex justify-center lg:sticky lg:top-24">
        <OnboardingStepperSidebar
          steps={stepDefinitions(campaign.id, isGrouped)}
          value={index + 1}
          onStepClick={handleStepClick}
          stepWarnings={earlierStepWarnings(campaign, steps, index)}
          savingSteps={isPending ? { [index + 1]: true } : undefined}
        />
      </aside>

      <section className="min-w-0 flex-1">
        <header className="space-y-1 px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">{copy.title}</h1>
            <Badge variant="secondary">{isGrouped ? "UGC · Grouped campaign" : "UGC"}</Badge>
          </div>
          <p className="text-muted-foreground text-sm">{copy.description}</p>
        </header>

        <CampaignFormCardShell
          className="mt-4 lg:mx-0"
          footerClassName="sm:items-center"
          footerContent={
            <>
              {failure && <SaveFailureMessage failure={failure} />}
              <Button
                variant="ghost"
                disabled={isPending}
                onClick={() => goTo("exit")}
                dataTestId="wizard-save-exit"
              >
                Save & exit
              </Button>
              {previous && (
                <Button
                  variant="outline"
                  disabled={isPending}
                  onClick={() => goTo(previous)}
                  dataTestId="wizard-back"
                >
                  Back
                </Button>
              )}
              {primaryAction ??
                (next && (
                  <Button
                    disabled={isPending}
                    onClick={() => goTo(next)}
                    dataTestId="wizard-continue"
                  >
                    {isPending ? "Saving…" : "Continue"}
                  </Button>
                ))}
            </>
          }
        >
          {children}
        </CampaignFormCardShell>
      </section>

      <aside className="hidden shrink-0 xl:sticky xl:top-24 xl:block">
        <CampaignPhonePreview campaign={draft} />
      </aside>
    </div>
  );
}

// Only steps already behind the user get a warning; the current step shows its own errors.
function earlierStepWarnings(campaign: CampaignDetail, steps: WizardStep[], currentIndex: number) {
  return Object.fromEntries(
    steps
      .map((step, index) => [
        index + 1,
        index < currentIndex && campaign.missingFields.some((field) => field.step === step),
      ])
      .filter(([, hasWarning]) => hasWarning),
  );
}

function SaveFailureMessage({ failure }: { failure: SaveFailure }) {
  const details = [...new Set(Object.values(failure.fields))].filter(
    (message) => message !== failure.message,
  );
  return (
    <div role="alert" className="text-destructive mr-auto text-sm" data-testid="wizard-save-error">
      <p>{failure.message}</p>
      {details.length > 0 && (
        <ul className="list-disc pl-5">
          {details.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
