"use client";

import { Check, Radar, Store } from "lucide-react";
import { useState } from "react";

import type { BrandSuggestion } from "@gc/shared";
import { Button, cn } from "@gc/ui";

type RadarState = "idle" | "scanning" | "found";

type BrandRadarProps = {
  suggestions: BrandSuggestion[];
  pickedIds: string[];
  canPickMore: boolean;
  onToggle: (suggestion: BrandSuggestion) => void;
};

const SCAN_MS = 2_200;

// Where the found brands appear on the radar, clockwise from the top. Fixed spots keep the dots
// apart; brands past the last spot are still listed below.
const DOT_POSITIONS = [
  "top-[14%] left-[58%]",
  "top-[36%] left-[80%]",
  "top-[68%] left-[70%]",
  "top-[76%] left-[34%]",
  "top-[46%] left-[12%]",
  "top-[18%] left-[26%]",
];

export function BrandRadar({ suggestions, pickedIds, canPickMore, onToggle }: BrandRadarProps) {
  const [state, setState] = useState<RadarState>("idle");

  const startScan = () => {
    setState("scanning");
    setTimeout(() => setState("found"), SCAN_MS);
  };

  return (
    <section
      className="border-primary/30 bg-primary/5 space-y-4 rounded-2xl border p-4 sm:p-6"
      data-testid="brand-radar"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-semibold">Nearby on Veel</h3>
          <p className="text-muted-foreground text-sm">
            Brands already on Veel, one per category, so nobody competes in the same video.
          </p>
        </div>
        {state === "idle" && (
          <Button onClick={startScan} dataTestId="brand-radar-scan">
            <Radar className="size-4" aria-hidden />
            Find brands
          </Button>
        )}
      </div>

      {state !== "idle" && (
        <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
          <RadarScreen
            suggestions={suggestions}
            isScanning={state === "scanning"}
            pickedIds={pickedIds}
          />
          <div className="w-full min-w-0 flex-1 space-y-2" aria-live="polite">
            {state === "scanning" ? (
              <p className="text-muted-foreground py-6 text-sm">Looking for brands near you…</p>
            ) : (
              <SuggestionList
                suggestions={suggestions}
                pickedIds={pickedIds}
                canPickMore={canPickMore}
                onToggle={onToggle}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}

type RadarScreenProps = {
  suggestions: BrandSuggestion[];
  isScanning: boolean;
  pickedIds: string[];
};

function RadarScreen({ suggestions, isScanning, pickedIds }: RadarScreenProps) {
  return (
    <div
      className="border-primary/30 bg-card relative size-56 shrink-0 overflow-hidden rounded-full border"
      aria-hidden
    >
      <div className="border-primary/20 absolute inset-[16%] rounded-full border" />
      <div className="border-primary/20 absolute inset-[33%] rounded-full border" />
      <div className="bg-primary/20 absolute inset-x-0 top-1/2 h-px" />
      <div className="bg-primary/20 absolute inset-y-0 left-1/2 w-px" />
      {isScanning && (
        <div className="absolute inset-0 animate-spin rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_290deg,var(--color-primary)_360deg)] opacity-40 [animation-duration:1.4s]" />
      )}
      <span className="bg-primary ring-primary/30 absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full ring-4" />
      {!isScanning &&
        suggestions.slice(0, DOT_POSITIONS.length).map((suggestion, index) => (
          <span
            key={suggestion.id}
            className={cn(
              "animate-in zoom-in absolute flex size-7 -translate-1/2 items-center justify-center rounded-full text-xs font-semibold shadow-sm",
              DOT_POSITIONS[index],
              pickedIds.includes(suggestion.id)
                ? "bg-primary text-primary-foreground"
                : "bg-card text-primary border-primary/40 border",
            )}
          >
            {suggestion.name[0]}
          </span>
        ))}
    </div>
  );
}

function SuggestionList({ suggestions, pickedIds, canPickMore, onToggle }: BrandRadarProps) {
  if (suggestions.length === 0) {
    return (
      <p className="text-muted-foreground py-6 text-sm">
        No other brands nearby yet. Invite one by email below.
      </p>
    );
  }
  // One brand per category: once a bookshop is in, other bookshops can't be added.
  const takenCategories = new Set(
    suggestions
      .filter((suggestion) => pickedIds.includes(suggestion.id))
      .map((suggestion) => suggestion.category),
  );
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {suggestions.map((suggestion) => {
        const isPicked = pickedIds.includes(suggestion.id);
        const isCategoryTaken = !isPicked && takenCategories.has(suggestion.category);
        return (
          <li key={suggestion.id} className="bg-card flex items-center gap-3 rounded-xl border p-3">
            <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
              <Store className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{suggestion.name}</p>
              <p className="text-muted-foreground truncate text-xs">
                {[suggestion.category, suggestion.location].filter(Boolean).join(" · ")}
              </p>
            </div>
            {isPicked ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onToggle(suggestion)}
                dataTestId={`radar-remove-${suggestion.name}`}
              >
                <Check className="size-4" aria-hidden />
                Invited
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                disabled={!canPickMore || isCategoryTaken}
                title={
                  isCategoryTaken
                    ? `You already invited a ${suggestion.category.toLowerCase()}`
                    : undefined
                }
                onClick={() => onToggle(suggestion)}
                dataTestId={`radar-invite-${suggestion.name}`}
              >
                Invite
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
