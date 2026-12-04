import { type SVGProps } from "react";

interface AiIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

export function AiIcon({ size = 20, ...props }: AiIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M8.22222 5.55556L7.76356 6.79467C7.16267 8.41956 6.86222 9.232 6.26933 9.82489C5.67644 10.4178 4.864 10.7182 3.23911 11.3191L2 11.7778L3.23911 12.2364C4.864 12.8373 5.67644 13.1387 6.26933 13.7307C6.86222 14.3227 7.16267 15.136 7.76356 16.7609L8.22222 18L8.68089 16.7609C9.28178 15.136 9.58311 14.3236 10.1751 13.7307C10.7671 13.1378 11.5804 12.8373 13.2053 12.2364L14.4444 11.7778L13.2053 11.3191C11.5804 10.7182 10.768 10.4178 10.1751 9.82489C9.58222 9.232 9.28178 8.41956 8.68089 6.79467L8.22222 5.55556ZM15.3333 2L15.1369 2.53067C14.8791 3.22756 14.7502 3.576 14.4969 3.82933C14.2427 4.08356 13.8942 4.21244 13.1973 4.46933L12.6667 4.66667L13.1982 4.86311C13.8942 5.12089 14.2427 5.24978 14.496 5.50311C14.7502 5.75733 14.8791 6.10578 15.136 6.80267L15.3333 7.33333L15.5298 6.80267C15.7876 6.10578 15.9164 5.75733 16.1698 5.504C16.424 5.24978 16.7724 5.12089 17.4693 4.864L18 4.66667L17.4684 4.47022C16.7724 4.21244 16.424 4.08356 16.1707 3.83022C15.9164 3.576 15.7876 3.22756 15.5307 2.53067L15.3333 2Z"
        stroke="url(#paint0_radial_ai_icon)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <radialGradient
          id="paint0_radial_ai_icon"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(19.0667 2.53333) rotate(143.393) scale(23.2536)"
        >
          <stop offset="0.19" stopColor="#E900B6" />
          <stop offset="1" stopColor="#4119F4" />
        </radialGradient>
      </defs>
    </svg>
  );
}
