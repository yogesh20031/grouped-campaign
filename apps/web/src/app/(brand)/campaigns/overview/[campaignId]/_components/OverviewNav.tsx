"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Tabs, TabsList, TabsTrigger } from "@gc/ui";

type OverviewNavProps = { campaignId: string; isGrouped: boolean };

const TABS = [
  { value: "overview", label: "Overview", segment: "" },
  { value: "content", label: "Content", segment: "/content" },
  { value: "creators", label: "Creators", segment: "/creators" },
  { value: "brands", label: "Brands", segment: "/brands" },
];

export function OverviewNav({ campaignId, isGrouped }: OverviewNavProps) {
  const pathname = usePathname();
  const base = `/campaigns/overview/${campaignId}`;
  const tabs = TABS.filter((tab) => isGrouped || tab.value !== "brands");
  const active =
    tabs.find((tab) => tab.segment && pathname.startsWith(`${base}${tab.segment}`)) ?? tabs[0];

  return (
    <div className="space-y-4">
      <nav
        aria-label="Breadcrumb"
        className="text-muted-foreground flex items-center gap-2 text-sm"
      >
        <Link href="/campaigns" className="hover:text-foreground">
          Campaigns
        </Link>
        <span aria-hidden>/</span>
        <Link href={base} className="hover:text-foreground">
          Campaign
        </Link>
        <span aria-hidden>/</span>
        <span className="text-foreground" aria-current="page">
          {active?.label}
        </span>
      </nav>
      <Tabs value={active?.value} variant="line">
        <TabsList className="h-11">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              asChild
              className="px-4 text-xs sm:px-6 sm:text-sm"
              dataTestId={`overview-tab-${tab.value}`}
            >
              <Link href={`${base}${tab.segment}`}>{tab.label}</Link>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
