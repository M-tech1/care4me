import Image from "next/image";

type LogoVariant = "primary" | "compact" | "stacked" | "mark";

const ASSETS: Record<LogoVariant, { file: string; width: number; height: number }> = {
  primary: { file: "logo-primary", width: 640, height: 162 },
  compact: { file: "logo-compact", width: 640, height: 162 },
  stacked: { file: "logo-stacked", width: 640, height: 628 },
  mark:    { file: "mark",         width: 256, height: 215 },
};

interface LogoProps {
  variant?: LogoVariant;
  /** Height utility, e.g. "h-8". Width follows the artwork's aspect ratio. */
  className?: string;
  priority?: boolean;
}

// Both theme versions are rendered; globals.css shows the one matching [data-theme] so there is no flash before hydration.
export default function Logo({ variant = "compact", className = "h-8", priority = false }: LogoProps) {
  const { file, width, height } = ASSETS[variant];
  const alt = variant === "mark" ? "" : "Care4Me";
  return (
    <span className={`inline-flex flex-shrink-0 ${className}`}>
      <Image src={`/brand/${file}-on-dark.png`} alt={alt} width={width} height={height} priority={priority} className="logo-on-dark h-full w-auto" />
      <Image src={`/brand/${file}-on-light.png`} alt={alt} width={width} height={height} priority={priority} className="logo-on-light h-full w-auto" />
    </span>
  );
}
