import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const variants = {
      primary: "bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary/30",
      secondary: "bg-primary-soft text-primary-deep hover:bg-primary-soft/80 focus-visible:ring-primary/20",
      outline: "border border-border-base bg-surface text-ink hover:bg-elevated focus-visible:ring-primary/20",
      ghost: "text-ink-secondary hover:bg-elevated hover:text-ink",
      danger: "bg-error text-white hover:bg-error/90 focus-visible:ring-error/30",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs rounded-[6px]",
      md: "h-10 px-4 text-sm rounded-[6px]",
      lg: "h-11 px-5 text-base rounded-[6px]",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          "active:scale-[0.98] transition-transform",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
