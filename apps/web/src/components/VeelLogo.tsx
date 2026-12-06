import Image from "next/image";

// Height class only, e.g. "h-6"; the width follows the logo's ratio.
type VeelLogoProps = { className?: string };

// Veel's wordmark from veelapp.com, kept in /public so it loads without the network.
// The file is 1052×400, so width and height keep that ratio at 32px tall.
export function VeelLogo({ className = "h-8" }: VeelLogoProps) {
  // Plain strings, not cn(): @gc/ui is client-only and this renders in server layouts.
  return (
    <>
      <Image
        src="/veel-logo.svg"
        alt="Veel"
        width={84}
        height={32}
        className={`${className} w-auto dark:hidden`}
        priority
      />
      <Image
        src="/veel-logo-white.svg"
        alt="Veel"
        width={84}
        height={32}
        className={`${className} hidden w-auto dark:block`}
      />
    </>
  );
}
