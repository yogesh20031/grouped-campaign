import { notFound } from "next/navigation";

import { CampaignBrandRole, formatCents } from "@gc/shared";
import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@gc/ui";

import { SimulateResponseButtons } from "@/components/demo/SimulateResponseButtons";
import { demoBrandNamed, isDemoMode } from "@/lib/demo";

import { BrandName } from "../_components/BrandName";
import { StatRow } from "../_components/StatRow";
import { StatusPill } from "../_components/StatusPill";
import { loadOverviewCampaign } from "../_lib/load-overview";
import { brandStatusMeta } from "../_lib/status-meta";

type BrandsPageProps = { params: Promise<{ campaignId: string }> };

const COLUMNS = [
  { label: "Brand", className: "w-72" },
  { label: "Status", className: "w-48" },
  { label: "Share of creator fee", className: "w-48" },
  { label: "Video script", className: "w-80" },
];

export default async function BrandsPage({ params }: BrandsPageProps) {
  const { campaignId } = await params;
  const campaign = await loadOverviewCampaign(campaignId);
  if (!campaign.basics.isGrouped) notFound();

  const partners = campaign.brands.filter((brand) => brand.role === CampaignBrandRole.PARTNER);
  const stats = [
    { label: "Brands Invited", count: partners.length },
    {
      label: "Brands Joined",
      count: partners.filter((brand) => brand.status === "ACCEPTED").length,
    },
    {
      label: "Awaiting Responses",
      count: partners.filter((brand) => brand.status === "INVITED").length,
    },
    {
      label: "Declined Brands",
      count: partners.filter((brand) => brand.status === "DECLINED").length,
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <StatRow stats={stats} />
      <div className="border-border overflow-x-auto rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/10 hover:bg-primary/10">
              {COLUMNS.map((column) => (
                <TableHead key={column.label} className={column.className}>
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaign.brands.map((brand) => (
              <TableRow key={brand.id} data-testid={`brand-row-${brand.name}`}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <BrandName name={brand.name} planType={brand.planType} />
                    {brand.role === CampaignBrandRole.ORGANIZER && (
                      <Badge variant="secondary">Organizer</Badge>
                    )}
                  </div>
                  {brand.email && <p className="text-muted-foreground text-xs">{brand.email}</p>}
                </TableCell>
                <TableCell>
                  {brand.role === CampaignBrandRole.ORGANIZER ? (
                    "–"
                  ) : (
                    <>
                      <StatusPill meta={brandStatusMeta(brand.status)} />
                      {isDemoMode && brand.status === "INVITED" && demoBrandNamed(brand.name) && (
                        <SimulateResponseButtons campaignId={campaign.id} brandName={brand.name} />
                      )}
                    </>
                  )}
                </TableCell>
                <TableCell className="font-medium">{formatCents(brand.shareCents)}</TableCell>
                <TableCell className="text-muted-foreground text-sm whitespace-normal">
                  {videoScriptOf(brand, campaign.videoPreferences.script) || "–"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// The organizer writes the campaign's video script in the wizard; partners write theirs when accepting.
function videoScriptOf(brand: { role: string; brief: string }, campaignScript: string) {
  return brand.role === CampaignBrandRole.ORGANIZER ? campaignScript : brand.brief;
}
