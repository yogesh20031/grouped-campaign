import type { SVGProps } from "react";
import { useId } from "react";

export function AiSparkleIcon(props: SVGProps<SVGSVGElement>) {
  const id = useId();
  const gradientOne = `ai-sparkle-1-${id}`;
  const gradientTwo = `ai-sparkle-2-${id}`;

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M18 12.75C14.28 12.75 11.25 9.72 11.25 6C11.25 5.5875 10.9125 5.25 10.5 5.25C10.0875 5.25 9.75 5.5875 9.75 6C9.75 9.72 6.72 12.75 3 12.75C2.5875 12.75 2.25 13.0875 2.25 13.5C2.25 13.9125 2.5875 14.25 3 14.25C6.72 14.25 9.75 17.28 9.75 21C9.75 21.4125 10.0875 21.75 10.5 21.75C10.9125 21.75 11.25 21.4125 11.25 21C11.25 17.28 14.28 14.25 18 14.25C18.4125 14.25 18.75 13.9125 18.75 13.5C18.75 13.0875 18.4125 12.75 18 12.75Z"
        fill={`url(#${gradientOne})`}
      />
      <path
        d="M21 5.625C19.5525 5.625 18.375 4.4475 18.375 3C18.375 2.5875 18.0375 2.25 17.625 2.25C17.2125 2.25 16.875 2.5875 16.875 3C16.875 4.4475 15.6975 5.625 14.25 5.625C13.8375 5.625 13.5 5.9625 13.5 6.375C13.5 6.7875 13.8375 7.125 14.25 7.125C15.6975 7.125 16.875 8.3025 16.875 9.75C16.875 10.1625 17.2125 10.5 17.625 10.5C18.0375 10.5 18.375 10.1625 18.375 9.75C18.375 8.3025 19.5525 7.125 21 7.125C21.4125 7.125 21.75 6.7875 21.75 6.375C21.75 5.9625 21.4125 5.625 21 5.625Z"
        fill={`url(#${gradientTwo})`}
      />
      <defs>
        <linearGradient
          id={gradientOne}
          x1="10.5"
          y1="5.25"
          x2="10.5"
          y2="21.75"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#6B42FF" />
          <stop offset="1" stopColor="#402899" />
        </linearGradient>
        <linearGradient
          id={gradientTwo}
          x1="17.625"
          y1="2.25"
          x2="17.625"
          y2="10.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FF42E9" />
          <stop offset="1" stopColor="#99288C" />
        </linearGradient>
      </defs>
    </svg>
  );
}
