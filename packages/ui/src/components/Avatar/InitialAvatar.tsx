import { cn } from "../../lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "./Avatar";

/** A photo when available, else the initial standing in for one, on a solid colour. */
function InitialAvatar({
  initial,
  color,
  src,
  alt,
  className,
}: {
  initial: string;
  color: string;
  src?: string | null;
  alt?: string;
  className?: string;
}) {
  return (
    // variant="circle": the default fallback applies
    // background-blend-mode: color-dodge, which washes out a solid colour.
    <Avatar variant="circle" className={cn("size-7 shrink-0", className)}>
      {src ? <AvatarImage src={src} alt={alt ?? initial} /> : null}
      <AvatarFallback
        style={{ background: color }}
        className="text-[11px] font-semibold text-white"
      >
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}

export { InitialAvatar };
