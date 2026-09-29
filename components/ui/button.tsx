import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "default" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
};

export function Button({
  className,
  asChild,
  variant = "default",
  size = "md",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold transition active:scale-[0.98] disabled:opacity-50",
        variant === "default" && "bg-primary text-white hover:bg-primary/90",
        variant === "secondary" && "bg-white text-black hover:bg-white/90",
        variant === "outline" && "border border-border bg-white/[0.03] text-white hover:bg-white/[0.07]",
        variant === "ghost" && "text-white hover:bg-white/[0.06]",
        size === "sm" && "h-9 px-4 text-sm",
        size === "md" && "h-11 px-5 text-sm",
        size === "lg" && "h-13 px-7 text-base",
        className
      )}
      {...props}
    />
  );
}