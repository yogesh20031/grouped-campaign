import { Check, MapPin } from "lucide-react";
import Image from "next/image";

import { CreatorPlanType } from "@gc/shared";
import type { CreatorDirectoryItem } from "@gc/shared";
import { Badge, cn } from "@gc/ui";

import { initialsOf } from "@/helpers";

type CreatorCardProps = {
  creator: CreatorDirectoryItem;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
};

// Two chips fit beside the photo on one line; the rest collapse into a "+N".
const MAX_VISIBLE_NICHES = 2;

export function CreatorCard({ creator, selected, disabled, onToggle }: CreatorCardProps) {
  const visibleNiches = creator.niches.slice(0, MAX_VISIBLE_NICHES);
  const hiddenNicheCount = creator.niches.length - visibleNiches.length;

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled && !selected}
      onClick={onToggle}
      data-testid={`creator-card-${creator.displayName}`}
      className={cn(
        "flex h-full w-full gap-3 rounded-2xl border p-3 text-left transition-colors",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        selected
          ? "border-primary bg-primary/5 ring-primary ring-1"
          : "border-border bg-card hover:border-foreground/20",
      )}
    >
      <CreatorPortrait name={creator.displayName} avatarUrl={creator.avatarUrl} />

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold">{creator.displayName}</span>
              {creator.planType === CreatorPlanType.PRO && (
                <Badge variant="primarySoft" className="px-1.5 py-0 text-[0.625rem]">
                  PRO
                </Badge>
              )}
            </p>
            {creator.location && (
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                <MapPin className="size-3 shrink-0" aria-hidden />
                <span className="truncate">{creator.location}</span>
              </p>
            )}
          </div>
          <SelectionBox selected={selected} />
        </div>

        {visibleNiches.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {visibleNiches.map((niche) => (
              <span
                key={niche}
                className="border-border rounded-md border px-1.5 text-[0.6875rem] leading-5"
              >
                {niche}
              </span>
            ))}
            {hiddenNicheCount > 0 && (
              <span className="bg-primary/10 text-primary rounded-full px-1.5 text-[0.6875rem] leading-5 font-medium">
                +{hiddenNicheCount}
              </span>
            )}
          </div>
        )}

        <dl className="border-border mt-auto grid grid-cols-3 gap-2 border-t pt-2">
          <CreatorStat label="Followers" value={followerCountOf(creator.followerRange)} />
          <CreatorStat label="Rating" value={creator.rating.toFixed(1)} />
          <CreatorStat label="Videos" value={String(creator.videoCount)} />
        </dl>
      </div>
    </button>
  );
}

// A photo as tall as the card's details, or the initial on a brand-coloured tile when the creator has none.
function CreatorPortrait({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  return (
    <span className="bg-primary/80 text-primary-foreground relative flex w-20 shrink-0 items-center justify-center self-stretch overflow-hidden rounded-xl text-2xl font-medium">
      {avatarUrl ? (
        // Avatars can come from any host, so skip the optimiser rather than allow-list every domain.
        <Image src={avatarUrl} alt="" fill sizes="80px" unoptimized className="object-cover" />
      ) : (
        initialsOf(name).charAt(0)
      )}
    </span>
  );
}

// Always rendered so the header doesn't shift when a creator is toggled.
function SelectionBox({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
        selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
      )}
    >
      {selected && <Check className="size-3.5" />}
    </span>
  );
}

function CreatorStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground truncate text-[0.625rem]">{label}</dt>
      <dd className="truncate text-xs font-semibold">{value}</dd>
    </div>
  );
}

// Ranges are stored as "Micro (10k–50k)"; the card only has room for the numbers in brackets.
function followerCountOf(followerRange: string) {
  return followerRange.match(/\(([^)]+)\)/)?.[1] ?? (followerRange || "–");
}
