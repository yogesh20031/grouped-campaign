import { Check, Star } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage, Badge, cn } from "@gc/ui";

import type { CreatorDirectoryItem } from "@gc/shared";

type CreatorCardProps = {
  creator: CreatorDirectoryItem;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
};

export function CreatorCard({ creator, selected, disabled, onToggle }: CreatorCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled && !selected}
      onClick={onToggle}
      data-testid={`creator-card-${creator.displayName}`}
      className={cn(
        "relative flex w-full flex-col gap-3 rounded-2xl border p-4 text-left shadow-sm transition-all",
        "hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50",
        selected ? "border-primary bg-primary/5" : "border-border bg-card",
      )}
    >
      {selected && (
        <span className="bg-primary text-primary-foreground absolute top-3 right-3 flex size-6 items-center justify-center rounded-full">
          <Check className="size-4" aria-hidden />
        </span>
      )}
      <div className="flex items-center gap-3">
        <Avatar className="size-11">
          {creator.avatarUrl && <AvatarImage src={creator.avatarUrl} alt="" />}
          <AvatarFallback>{initials(creator.displayName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-medium">{creator.displayName}</p>
          <p className="text-muted-foreground truncate text-xs">
            {creator.location} · {creator.followerRange} followers
          </p>
        </div>
      </div>
      {creator.bio && <p className="text-muted-foreground line-clamp-2 text-sm">{creator.bio}</p>}
      <div className="flex flex-wrap gap-1">
        {creator.niches.map((niche) => (
          <Badge key={niche} variant="secondary">
            {niche}
          </Badge>
        ))}
      </div>
      <div className="text-muted-foreground flex items-center gap-3 text-xs">
        <span className="flex items-center gap-1">
          <Star className="size-3.5" aria-hidden />
          {creator.rating.toFixed(1)}
        </span>
        <span>{creator.videoCount} videos</span>
        <span className="truncate">{creator.platforms.join(", ")}</span>
      </div>
    </button>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
