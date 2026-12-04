import { formatCents } from "@gc/shared";
import { Card, CircularProgress, Separator } from "@gc/ui";

type CampaignBudgetCardProps = { totalCents: number; spentCents: number };

// Merope's PaymentSummaryCard. Paying happens per video on approval, so there is no "Pay" button here yet.
export function CampaignBudgetCard({ totalCents, spentCents }: CampaignBudgetCardProps) {
  const remainingCents = Math.max(totalCents - spentCents, 0);
  const percentage = totalCents > 0 ? Math.round((spentCents / totalCents) * 100) : 0;
  const rows = [
    { label: "Spent", value: spentCents, dotClass: "bg-primary" },
    { label: "Remaining", value: remainingCents, dotClass: "bg-primary/50" },
  ];

  return (
    <Card className="flex h-full w-full flex-col p-6" data-testid="campaign-budget">
      <div className="flex h-8 items-center justify-center">
        <span className="text-sm font-medium">Campaign Budget</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center py-4">
        <CircularProgress percentage={percentage} sizeClass="h-40 w-40" />
      </div>
      <div className="flex w-full flex-col">
        <div className="flex items-center justify-between py-4">
          <span className="text-sm font-medium">Total Budget</span>
          <span className="truncate text-sm font-medium" data-testid="campaign-budget-total">
            {formatCents(totalCents)}
          </span>
        </div>
        {rows.map((row) => (
          <div key={row.label}>
            <Separator />
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <div className={`${row.dotClass} size-2.5 shrink-0 rounded-full`} />
                <span className="text-sm font-medium">{row.label}</span>
              </div>
              <span className="truncate text-sm font-medium">{formatCents(row.value)}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
