import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "verified" | "featured" | "muted";
};

export function Badge({
  className,
  children,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        variant === "default" && "bg-white/10 text-white",
        variant === "verified" && "bg-emerald-500/15 text-emerald-300",
        variant === "featured" && "bg-gold/15 text-gold",
        variant === "muted" && "bg-white/[0.06] text-muted",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
