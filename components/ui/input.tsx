import * as React from "react";
import { cn } from "@/lib/utils";

export function Input(props: React.ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={cn(
        "h-11 w-full rounded-2xl border border-border bg-white/[0.04] px-4 text-sm text-white placeholder:text-muted focus:border-primary",
        props.className
      )}
    />
  );
}