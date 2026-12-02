import { cn } from "cn";

import type { ComponentProps } from "react";

type LogoProps = ComponentProps<"img">;

export const Logo = ({
  alt = "Logo",
  className,
  src = "/logo.webp",
  ...props
}: LogoProps) => {
  return (
    <img
      alt={alt}
      className={cn("h-8 w-8 rounded-full", className)}
      src={src}
      {...props}
    />
  );
};
