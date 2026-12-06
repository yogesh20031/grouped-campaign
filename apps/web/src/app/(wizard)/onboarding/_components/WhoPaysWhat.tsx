import { Button } from "@gc/ui";

import { formatCents, SplitMode } from "@gc/shared";

import { ChoiceCards } from "./ChoiceCards";
import { MoneyInput } from "./MoneyInput";
import { StepField } from "./StepField";

type WhoPaysWhatProps = {
  totalCents: number;
  invitedBrandNames: string[];
  splitMode: SplitMode;
  organizerShareCents: number;
  split: { organizerCents: number; invitedBrandCents: number };
  onSplitModeChange: (mode: SplitMode) => void;
  onOrganizerShareChange: (cents: number) => void;
};

const SPLIT_OPTIONS = [
  { value: SplitMode.EQUAL, label: "Split equally" },
  { value: SplitMode.CUSTOM, label: "Set my share" },
] as const;

const QUICK_SHARES = [0.25, 0.5, 0.75];

export function WhoPaysWhat({
  totalCents,
  invitedBrandNames,
  splitMode,
  organizerShareCents,
  split,
  onSplitModeChange,
  onOrganizerShareChange,
}: WhoPaysWhatProps) {
  const brandCount = invitedBrandNames.length;
  const percentOf = (cents: number) =>
    totalCents === 0 ? 0 : Math.round((cents / totalCents) * 100);

  if (brandCount === 0) {
    return (
      <StepField label="Who pays what?" testId="who-pays-what">
        <p className="text-muted-foreground text-sm">
          Invite at least one brand in the Invite Brands step to split the creator fee.
        </p>
      </StepField>
    );
  }

  return (
    <StepField label="Who pays what?" testId="who-pays-what">
      <div className="space-y-4">
        <ChoiceCards
          label="Who pays what?"
          testId="split-mode"
          value={splitMode}
          options={SPLIT_OPTIONS}
          onChange={onSplitModeChange}
        />

        {splitMode === SplitMode.CUSTOM ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <MoneyInput
                id="organizer-share-input"
                label="Your share"
                className="w-40"
                cents={organizerShareCents}
                onChange={(cents) => onOrganizerShareChange(Math.min(cents, totalCents))}
              />
              {QUICK_SHARES.map((fraction) => {
                const cents = Math.round((totalCents * fraction) / 100) * 100;
                return (
                  <Button
                    key={fraction}
                    variant="outline"
                    size="sm"
                    onClick={() => onOrganizerShareChange(cents)}
                    dataTestId={`organizer-share-${fraction * 100}`}
                  >
                    You pay {formatCents(cents)}
                  </Button>
                );
              })}
            </div>
            <p className="text-muted-foreground text-xs">
              The rest is split equally between your{" "}
              {brandCount > 1 ? `${brandCount} partners` : "partner"}. They see their share before
              they accept.
            </p>
          </div>
        ) : (
          <p className="text-muted-foreground text-xs">
            {formatCents(totalCents)} ÷ {brandCount + 1} businesses.
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ShareTile
            title="You pay"
            cents={split.organizerCents}
            detail={`${percentOf(split.organizerCents)}% of the fee`}
            testId="organizer-share"
          />
          <ShareTile
            title={brandCount > 1 ? "Each invited brand pays" : `${invitedBrandNames[0]} pays`}
            cents={split.invitedBrandCents}
            detail={`${percentOf(split.invitedBrandCents)}% of the fee`}
            testId="invited-brand-share"
          />
        </div>

        <p className="text-muted-foreground text-sm">
          Nobody pays now. Each brand pays its share of a video when it approves that video.
        </p>
      </div>
    </StepField>
  );
}

type ShareTileProps = { title: string; cents: number; detail: string; testId: string };

function ShareTile({ title, cents, detail, testId }: ShareTileProps) {
  return (
    <div className="rounded-2xl border p-4">
      <p className="text-muted-foreground text-xs">{title}</p>
      <p className="text-xl font-semibold" data-testid={testId}>
        {formatCents(cents)}
      </p>
      <p className="text-muted-foreground text-xs">{detail}</p>
    </div>
  );
}
