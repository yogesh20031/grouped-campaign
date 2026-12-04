import type { ReactNode } from "react";
import { Pie, PieChart, ResponsiveContainer } from "recharts";

type CircularProgressSegment = {
  value: number;
  color: string;
};

type CircularProgressProps = { sizeClass?: string } & (
  | { percentage: number; segments?: never; children?: never }
  | {
      segments: readonly CircularProgressSegment[];
      children?: ReactNode;
      percentage?: never;
    }
);

export const CircularProgress = ({
  percentage = 0,
  sizeClass = "h-42 w-42",
  segments,
  children,
}: CircularProgressProps) => {
  const data = segments
    ? segments.map((segment, index) => ({
        name: `segment-${index}`,
        value: segment.value,
        fill: segment.color,
      }))
    : [
        {
          name: "score",
          value: percentage,
          fill: "var(--primary)",
        },
        {
          name: "remaining",
          value: Math.max(100 - percentage, 0),
          fill: "color-mix(in srgb, var(--primary) 10%, transparent)",
        },
      ];

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${sizeClass}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius="78%"
            outerRadius="90%"
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            isAnimationActive={true}
            animationDuration={500}
            stroke="none"
            cornerRadius={100}
            paddingAngle={segments && segments.length > 1 ? 6 : 0}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
        {children ?? (
          <>
            <span className="text-lg leading-tight font-medium">
              {percentage}%
            </span>
            <span className="text-[10px] font-normal">Completed</span>
          </>
        )}
      </div>
    </div>
  );
};
