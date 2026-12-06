import { StatCard } from "./StatCard";

export function StatRow({ stats }: { stats: { label: string; count: number }[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 @lg:grid-cols-3 @4xl:grid-cols-5">
      {stats.map((stat) => (
        <StatCard key={stat.label} label={stat.label} count={stat.count} />
      ))}
    </div>
  );
}
