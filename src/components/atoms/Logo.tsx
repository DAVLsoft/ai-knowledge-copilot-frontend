import type { ComponentProps } from "react";
import { cn } from "cn";

type LogoProps = ComponentProps<"img">;

export function Logo({
  alt = "Logo",
  className,
  src = "/logo.webp",
  ...props
}: LogoProps) {
  return (
    <img
      alt={alt}
      className={cn("h-8 w-8 rounded-full", className)}
      src={src}
      {...props}
    />
  );
}
