"use client";

import { Plus, Store, X } from "lucide-react";
import { useState } from "react";

import { Alert, AlertDescription, Badge, Button } from "@gc/ui";

import {
  BusinessPlanType,
  CampaignBrandRole,
  CampaignBrandStatus,
  invitedBrandsStepSchema,
  MAX_INVITED_BRANDS,
} from "@gc/shared";
import type { BrandSuggestion, CampaignBrandView, CampaignDetail } from "@gc/shared";

import { saveInvitedBrandsAction } from "../actions";
import type { SaveResult } from "../_lib/save-result";
import { BrandRadar } from "./BrandRadar";
import { InvitedBrandRow } from "./InvitedBrandRow";
import type { InvitedBrandDraft } from "./InvitedBrandRow";
import { WizardStepFrame } from "./WizardStepFrame";

let nextRowId = 0;
const emptyRow = (): InvitedBrandDraft => ({ id: `new-${nextRowId++}`, name: "", email: "" });

type InviteBrandsStepProps = { campaign: CampaignDetail; suggestions: BrandSuggestion[] };

export function InviteBrandsStep({ campaign, suggestions }: InviteBrandsStepProps) {
  const partners = campaign.brands.filter((brand) => brand.role === CampaignBrandRole.PARTNER);
  const [rows, setRows] = useState<InvitedBrandDraft[]>(() => {
    const invited = partners
      .filter((brand) => !brand.suggestedBusinessId)
      .map((brand) => ({ id: brand.id, name: brand.name, email: brand.email ?? "" }));
    return invited.length > 0 ? invited : [emptyRow()];
  });
  // Brands picked from the radar. Saved ones may have dropped out of the suggestions, so fall back to the saved name.
  const [veelPicks, setVeelPicks] = useState<BrandSuggestion[]>(() =>
    partners.flatMap((brand) =>
      brand.suggestedBusinessId
        ? [
            suggestions.find((suggestion) => suggestion.id === brand.suggestedBusinessId) ?? {
              id: brand.suggestedBusinessId,
              name: brand.name,
              category: "",
              location: "",
            },
          ]
        : [],
    ),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filled = rows.filter((row) => row.name.trim() || row.email.trim());
  const canAdd = rows.length + veelPicks.length < MAX_INVITED_BRANDS;
  const invitedNames = [
    ...veelPicks.map((pick) => pick.name),
    ...filled.map((row) => row.name.trim() || row.email.trim()),
  ];

  const toggleVeelPick = (suggestion: BrandSuggestion) =>
    setVeelPicks((current) =>
      current.some((pick) => pick.id === suggestion.id)
        ? current.filter((pick) => pick.id !== suggestion.id)
        : [...current, suggestion],
    );

  const updateRow = (id: string, patch: Partial<InvitedBrandDraft>) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const removeRow = (id: string) =>
    setRows((current) => {
      const remaining = current.filter((row) => row.id !== id);
      return remaining.length > 0 ? remaining : [emptyRow()];
    });

  const save = async (): Promise<SaveResult> => {
    const input = {
      brands: filled.map(({ name, email }) => ({ name, email })),
      veelBrandIds: veelPicks.map((pick) => pick.id),
    };
    const parsed = invitedBrandsStepSchema.safeParse(input);
    if (!parsed.success) {
      const fields = Object.fromEntries(
        parsed.error.issues.map((issue) => [issue.path.join("."), issue.message]),
      );
      setErrors(fields);
      // The rows show each error themselves, so the footer only gets the summary.
      return { ok: false, message: "Please check the brands you invited.", fields: {} };
    }
    const result = await saveInvitedBrandsAction(campaign.id, parsed.data);
    setErrors(result.ok ? {} : result.fields);
    return result;
  };

  const draft = {
    ...campaign,
    brands: [
      ...campaign.brands.filter((brand) => brand.role === CampaignBrandRole.ORGANIZER),
      ...invitedNames.map(toDraftPartner),
    ],
  };

  return (
    <WizardStepFrame campaign={campaign} draft={draft} step="inviteBrands" save={save}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Invite Brands</h2>
          <p className="text-muted-foreground text-sm">
            Pick 1 to {MAX_INVITED_BRANDS} brands to share the campaign with. They get the invite as
            soon as you publish. You set the fee and who pays what on the next step.
          </p>
        </div>

        <Alert
          variant={invitedNames.length > 0 ? "primary" : "warning"}
          data-testid="invite-brands-summary"
        >
          <AlertDescription>
            {invitedNames.length > 0
              ? `${invitedNames.length + 1} businesses in the video: you + ${invitedNames.join(" + ")}.`
              : "Invite at least 1 brand to publish a grouped campaign."}
          </AlertDescription>
        </Alert>

        <BrandRadar
          suggestions={suggestions}
          pickedIds={veelPicks.map((pick) => pick.id)}
          canPickMore={canAdd}
          onToggle={toggleVeelPick}
        />

        {veelPicks.length > 0 && (
          <ul className="space-y-2" data-testid="veel-brand-picks">
            {veelPicks.map((pick) => (
              <VeelPickRow key={pick.id} pick={pick} onRemove={() => toggleVeelPick(pick)} />
            ))}
          </ul>
        )}

        <p className="text-muted-foreground text-sm font-medium">Or invite a brand by email</p>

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
            <li>
              Approve each video and pay their share when they approve it. Nobody pays upfront.
            </li>
            <li>
              Download approved videos. Sharing them to Instagram or Facebook needs a Veel plan.
            </li>
          </ul>
        </div>
      </div>
    </WizardStepFrame>
  );
}

// Only the name shows in the phone preview; the rest is filled in so it reads as an active invite.
const toDraftPartner = (name: string, index: number): CampaignBrandView => ({
  id: `draft-${index}`,
  role: CampaignBrandRole.PARTNER,
  status: CampaignBrandStatus.INVITED,
  name,
  email: null,
  shareCents: 0,
  brief: "",
  suggestedBusinessId: null,
  planType: BusinessPlanType.FREE,
});

function VeelPickRow({ pick, onRemove }: { pick: BrandSuggestion; onRemove: () => void }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border p-3">
      <Store className="text-primary size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{pick.name}</span>
      <Badge variant="secondary">On Veel</Badge>
      <Button
        variant="ghost"
        size="icon"
        onClick={onRemove}
        aria-label={`Remove ${pick.name}`}
        dataTestId={`remove-veel-${pick.name}`}
      >
        <X className="size-4" aria-hidden />
      </Button>
    </li>
  );
}
