import type { CSSProperties, SVGProps } from "react";
import { cn } from "../../lib/utils";

const YOUTUBE_RED = "#FF0000";
const VIEWBOX_HEIGHT = 179.285;
const ASPECT_RATIO = 256 / VIEWBOX_HEIGHT; // ≈ 1.428

interface YouTubeProps extends Omit<
  SVGProps<SVGSVGElement>,
  "height" | "width"
> {
  size?: number;
}

const YouTube = ({ className, style, size = 20, ...props }: YouTubeProps) => {
  const height = Math.max(size, 20);
  const width = height * ASPECT_RATIO;

  const computedStyle: CSSProperties = {
    ...style,
    height,
    width,
    flexShrink: 0,
  };

  return (
    <svg
      {...props}
      className={cn("shrink-0", className)}
      style={computedStyle}
      viewBox={`0 0 256 ${VIEWBOX_HEIGHT}`}
      role="img"
      aria-label="YouTube"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill={YOUTUBE_RED}
        d="M250.346 28.075A32.18 32.18 0 0 0 227.69 5.418C207.824 0 127.87 0 127.87 0S47.912.164 28.046 5.582A32.18 32.18 0 0 0 5.39 28.24c-6.009 35.298-8.34 89.084.165 122.97a32.18 32.18 0 0 0 22.656 22.657c19.866 5.418 99.822 5.418 99.822 5.418s79.955 0 99.82-5.418a32.18 32.18 0 0 0 22.657-22.657c6.338-35.348 8.291-89.1-.164-123.134Z"
      />
      <path fill="#FFFFFF" d="m102.421 128.06 66.328-38.418-66.328-38.418z" />
    </svg>
  );
};

export { YouTube };
