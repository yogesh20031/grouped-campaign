import { Label, Switch, cn } from "@gc/ui";

type GroupedCampaignOptionProps = {
  checked: boolean;
  invitedBrandCount: number;
  onCheckedChange: (checked: boolean) => void;
};

export function GroupedCampaignOption({
  checked,
  invitedBrandCount,
  onCheckedChange,
}: GroupedCampaignOptionProps) {
  return (
    <div
      className={cn(
        "space-y-2 rounded-2xl border p-4 transition-colors",
        checked ? "border-primary bg-primary/5" : "border-border",
      )}
      data-testid="grouped-campaign-option"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <Label htmlFor="grouped-campaign-switch" className="cursor-pointer text-sm font-semibold">
            Make this a grouped campaign
          </Label>
          <p className="text-muted-foreground text-sm">
            Invite other brands to this campaign. You share the creators, split the creator fee, and
            every brand gets the videos.
          </p>
        </div>
        <Switch
          id="grouped-campaign-switch"
          checked={checked}
          onCheckedChange={onCheckedChange}
          dataTestId="grouped-campaign-switch"
        />
      </div>
      {checked && (
        <p className="text-muted-foreground text-xs">
          Added to your campaign: an <b>Invite Brands</b> step, and <b>Who pays what?</b> in
          Rewards.
        </p>
      )}
      {!checked && invitedBrandCount > 0 && (
        <p className="text-destructive text-xs" role="status">
          Saving with this off removes the{" "}
          {invitedBrandCount === 1 ? "brand" : `${invitedBrandCount} brands`} you invited.
        </p>
      )}
    </div>
  );
}
