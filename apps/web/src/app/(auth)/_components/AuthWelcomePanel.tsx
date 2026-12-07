import { Separator } from "@gc/ui";

// Atlas's numbers and gradient, with copy about grouped campaigns in place of its image carousel.
const STATS = [
  { value: "550K+", label: "Verified Creators" },
  { value: "450+", label: "Brands Worldwide" },
  { value: "121+", label: "Supported Countries" },
  { value: "★★★★★ 4.9/5", label: "User/Customer Rating" },
];

export function AuthWelcomePanel() {
  return (
    <div className="my-8 ml-12 flex h-[calc(100dvh-4rem)] flex-col justify-center rounded-l-3xl bg-[linear-gradient(136deg,#4119F4_-9.39%,#F1777F_47.67%,#DE9EB4_104.74%,#C0B1FF_188.44%)] p-10">
      <div className="text-primary-foreground space-y-4">
        <p className="text-sm font-medium opacity-80">Grouped Campaigns</p>
        <h2 className="text-4xl leading-tight font-semibold">
          Share creators and costs with other brands
        </h2>
        <p className="max-w-md text-base opacity-80">
          Run a UGC campaign on your own, or make it a grouped campaign: invite other brands, split
          the creator fee, and every brand gets the videos.
        </p>
      </div>

      <Separator className="bg-primary-foreground/15 mt-10" orientation="horizontal" />

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        {STATS.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-primary-foreground text-base font-semibold">{stat.value}</p>
            <p className="text-primary-foreground/70 text-xs">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
