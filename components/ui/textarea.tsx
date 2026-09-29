import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-32 w-full rounded-2xl border border-border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-muted focus:border-primary",
        props.className
      )}
    />
  );
}