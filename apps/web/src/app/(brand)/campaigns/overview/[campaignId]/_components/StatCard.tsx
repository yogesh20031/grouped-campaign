import { Card } from "@gc/ui";

type StatCardProps = { label: string; count: number };

export function StatCard({ label, count }: StatCardProps) {
  return (
    <Card className="flex flex-col items-center gap-2 px-4 py-6 text-center">
      <span className="text-sm">{label}</span>
      <span className="text-3xl font-medium">{count > 0 ? count : "–"}</span>
    </Card>
  );
}
