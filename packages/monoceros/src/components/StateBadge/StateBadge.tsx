import type { Tone } from "./tone";
import { Badge } from "../Badge";
import { TONE_BADGE } from "./tone";

/** A status pill, coloured by semantic `Tone` rather than a raw Badge variant. */
function StateBadge({ label, tone }: { label: string; tone: Tone }) {
  return <Badge variant={TONE_BADGE[tone]}>{label}</Badge>;
}

export { StateBadge };
