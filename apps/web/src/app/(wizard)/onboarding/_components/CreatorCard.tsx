import { Check, Star, Users, Video } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage, Badge, cn } from "@gc/ui";

import type { CreatorDirectoryItem } from "@gc/shared";

import { initialsOf } from "@/helpers";

type CreatorCardProps = {
  creator: CreatorDirectoryItem;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
};

// Past three, niche badges wrap onto extra lines and cards in the same row stop lining up.
const MAX_VISIBLE_NICHES = 3;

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
        "flex h-full w-full flex-col gap-4 rounded-2xl border p-4 text-left transition-colors",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        selected
          ? "border-primary bg-primary/5 ring-primary ring-1"
          : "border-border bg-card hover:border-foreground/20",
      )}
    >
      <div className="flex items-center gap-3">
        <Avatar className="size-11 shrink-0">
          {creator.avatarUrl && <AvatarImage src={creator.avatarUrl} alt="" />}
          <AvatarFallback>{initialsOf(creator.displayName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{creator.displayName}</p>
          <p className="text-muted-foreground truncate text-xs">
            {[creator.location, ...creator.platforms].filter(Boolean).join(" · ")}
          </p>
        </div>
        <SelectionIndicator selected={selected} />
      </div>

      {creator.bio && <p className="text-muted-foreground line-clamp-2 text-sm">{creator.bio}</p>}

      {visibleNiches.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {visibleNiches.map((niche) => (
            <Badge key={niche} variant="secondary">
              {niche}
            </Badge>
          ))}
          {hiddenNicheCount > 0 && <Badge variant="outline">+{hiddenNicheCount}</Badge>}
        </div>
      )}

      <div className="mt-auto flex items-center gap-4 border-t pt-3 text-xs text-muted-foreground">
        <CreatorStat icon={Star} label={creator.rating.toFixed(1)} />
        {creator.followerRange && <CreatorStat icon={Users} label={creator.followerRange} />}
        <CreatorStat icon={Video} label={`${creator.videoCount} videos`} />
      </div>
    </button>
  );
}

// Always rendered so the header doesn't shift when a creator is toggled.
function SelectionIndicator({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
        selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
      )}
    >
      {selected && <Check className="size-3.5" />}
    </span>
  );
}

function CreatorStat({ icon: Icon, label }: { icon: typeof Star; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}
