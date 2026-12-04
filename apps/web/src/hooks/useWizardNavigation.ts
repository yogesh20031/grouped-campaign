"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { WizardStep } from "@gc/shared";

import type { SaveFailure, SaveResult } from "@/app/(wizard)/onboarding/_lib/save-result";
import { stepHref } from "@/app/(wizard)/onboarding/_lib/steps";

// Every move between steps saves the current one first, like merope's saveAllDirty on step change.
export function useWizardNavigation(campaignId: string, save?: () => Promise<SaveResult>) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [failure, setFailure] = useState<SaveFailure | null>(null);

  const goTo = (target: WizardStep | "exit") =>
    startTransition(async () => {
      if (save) {
        const result = await save();
        if (!result.ok) {
          setFailure(result);
          return;
        }
      }
      setFailure(null);
      router.push(target === "exit" ? "/campaigns" : stepHref(campaignId, target));
    });

  return { goTo, isPending, failure };
}
