"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Alert, AlertDescription, Button } from "@gc/ui";

import { CampaignBrandRole, invitedBrandsStepSchema, MAX_INVITED_BRANDS } from "@gc/shared";
import type { CampaignDetail } from "@gc/shared";

import { saveInvitedBrandsAction } from "../actions";
import type { SaveResult } from "../_lib/save-result";
import { InvitedBrandRow } from "./InvitedBrandRow";
import type { InvitedBrandDraft } from "./InvitedBrandRow";
import { WizardStepFrame } from "./WizardStepFrame";

let nextRowId = 0;
const emptyRow = (): InvitedBrandDraft => ({ id: `new-${nextRowId++}`, name: "", email: "" });

export function InviteBrandsStep({ campaign }: { campaign: CampaignDetail }) {
  const [rows, setRows] = useState<InvitedBrandDraft[]>(() => {
    const invited = campaign.brands
      .filter((brand) => brand.role === CampaignBrandRole.PARTNER)
      .map((brand) => ({ id: brand.id, name: brand.name, email: brand.email ?? "" }));
    return invited.length > 0 ? invited : [emptyRow()];
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filled = rows.filter((row) => row.name.trim() || row.email.trim());
  const canAdd = rows.length < MAX_INVITED_BRANDS;

  const updateRow = (id: string, patch: Partial<InvitedBrandDraft>) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const removeRow = (id: string) =>
    setRows((current) => {
      const remaining = current.filter((row) => row.id !== id);
      return remaining.length > 0 ? remaining : [emptyRow()];
    });

  const save = async (): Promise<SaveResult> => {
    const input = { brands: filled.map(({ name, email }) => ({ name, email })) };
    const parsed = invitedBrandsStepSchema.safeParse(input);
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join("."), issue.message]));
      setErrors(fields);
      // The rows show each error themselves, so the footer only gets the summary.
      return { ok: false, message: "Please check the brands you invited.", fields: {} };
    }
    const result = await saveInvitedBrandsAction(campaign.id, parsed.data);
    setErrors(result.ok ? {} : result.fields);
    return result;
  };

  return (
    <WizardStepFrame campaign={campaign} step="inviteBrands" save={save}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Invite Brands</h2>
          <p className="text-muted-foreground text-sm">
            Pick 1 to {MAX_INVITED_BRANDS} brands to share the campaign with. They get the invite as soon as you
            publish. You set the fee and who pays what on the next step.
          </p>
        </div>

        <Alert variant={filled.length > 0 ? "primary" : "warning"} data-testid="invite-brands-summary">
          <AlertDescription>
            {filled.length > 0
              ? `${filled.length + 1} businesses in the video: you + ${filled.map((row) => row.name.trim() || row.email.trim()).join(" + ")}.`
              : "Invite at least 1 brand to publish a grouped campaign."}
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          {rows.map((row, index) => (
            <InvitedBrandRow
              key={row.id}
              index={index}
              row={row}
              nameError={errors[`brands.${filled.indexOf(row)}.name`]}
              emailError={errors[`brands.${filled.indexOf(row)}.email`]}
              onChange={(patch) => updateRow(row.id, patch)}
              onRemove={() => removeRow(row.id)}
            />
          ))}
          {errors.brands && (
            <p className="text-destructive text-sm" role="alert">
              {errors.brands}
            </p>
          )}
        </div>

        {canAdd && (
          <Button
            variant="outline"
            onClick={() => setRows((current) => [...current, emptyRow()])}
            dataTestId="add-invited-brand"
          >
            <Plus className="size-4" aria-hidden />
            Add another brand
          </Button>
        )}

        <div className="text-muted-foreground space-y-1 text-sm">
          <p>What invited brands can do:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>See the campaign, add their own video script, and accept or decline.</li>
            <li>Approve each video and pay their share when they approve it. Nobody pays upfront.</li>
            <li>Download approved videos. Sharing them to Instagram or Facebook needs a Veel plan.</li>
          </ul>
        </div>
      </div>
    </WizardStepFrame>
  );
}
