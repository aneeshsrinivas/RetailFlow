import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover active:bg-primary-active border-transparent",
  secondary: "bg-primary-container text-primary-active hover:bg-indigo-100 border-transparent",
  outline: "bg-surface text-ink border-outline hover:bg-surface-hover",
  ghost: "bg-transparent text-ink-secondary border-transparent hover:bg-surface-hover hover:text-ink",
  danger: "bg-error text-white hover:bg-red-700 border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-sm",
  md: "h-9 px-4 text-sm rounded",
  lg: "h-11 px-5 text-sm rounded-md",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 border font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-outline-focus/30 disabled:pointer-events-none disabled:opacity-50",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  );
}
