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
        "inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold",
        variant === "default" && "bg-[#2b292e] text-white",
        variant === "verified" && "bg-[#173527] text-emerald-200",
        variant === "featured" && "bg-[#3b2a0d] text-amber-200",
        variant === "muted" && "bg-white/[0.06] text-muted",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
