import React from "react";
import { cn } from "./lib";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "gold" | "outline" | "outline-light" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#0F2C4F] text-white hover:bg-[#0A1E37] focus-visible:ring-2 focus-visible:ring-[#0F2C4F] focus-visible:ring-offset-2",
      gold:
        "bg-[#B8923D] text-[#0F2C4F] font-semibold hover:bg-[#C6A04B] focus-visible:ring-2 focus-visible:ring-[#B8923D] focus-visible:ring-offset-2",
      outline:
        "border border-[#CBD5E0] bg-white text-[#0F2C4F] hover:border-[#0F2C4F] hover:bg-[#F7FAFC] focus-visible:ring-2 focus-visible:ring-[#0F2C4F]",
      "outline-light":
        "border border-white/40 bg-white/5 text-white hover:border-white hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white",
      ghost:
        "bg-transparent text-[#2D3748] hover:bg-[#EDF2F7] focus-visible:ring-2 focus-visible:ring-[#0F2C4F]",
      danger:
        "bg-[#C53030] text-white hover:bg-[#9B2C2C] focus-visible:ring-2 focus-visible:ring-[#C53030]",
    };

    const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "min-h-[36px] px-3.5 py-1.5 text-[13px] tracking-[0.01em]",
      md: "min-h-[44px] px-5 py-2.5 text-sm tracking-[0.01em]",
      lg: "min-h-[50px] px-7 py-3 text-[15px] tracking-[0.01em]",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[4px] font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading && (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[6px] border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,44,79,0.04)]",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border-b border-[#E2E8F0] px-6 py-4", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6", className)} {...props} />;
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?:
    | "navy"
    | "navy-soft"
    | "gold"
    | "gold-soft"
    | "outline-light"
    | "success"
    | "warning"
    | "info"
    | "danger"
    | "neutral";
}

export function Badge({ className, tone = "navy-soft", ...props }: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
    navy: "bg-[#0F2C4F] text-white border-[#0F2C4F]",
    "navy-soft": "bg-[#0F2C4F]/8 text-[#0F2C4F] border-[#0F2C4F]/20",
    gold: "bg-[#B8923D] text-[#0F2C4F] border-[#B8923D]",
    "gold-soft": "bg-[#F7F1E1] text-[#6B4F12] border-[#D8C18B]",
    "outline-light": "bg-white/10 text-white border-white/30",
    success: "bg-[#E6F4EC] text-[#1E5B3A] border-[#2F855A]/30",
    warning: "bg-[#FEF6DC] text-[#744210] border-[#D69E2E]/40",
    info: "bg-[#EBF4FF] text-[#1E4E8C] border-[#2B6CB0]/30",
    danger: "bg-[#FDECEC] text-[#9B2C2C] border-[#C53030]/30",
    neutral: "bg-[#F1F5F9] text-[#2D3748] border-[#CBD5E0]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "min-h-[44px] w-full rounded-[4px] border border-[#CBD5E0] bg-white px-3.5 py-2 text-sm text-[#1A202C] placeholder:text-[#718096] transition-colors focus:border-[#0F2C4F] focus:outline-none focus:ring-2 focus:ring-[#0F2C4F]/15 disabled:bg-[#F7FAFC]",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "min-h-[44px] w-full rounded-[4px] border border-[#CBD5E0] bg-white px-3.5 py-2 text-sm text-[#1A202C] transition-colors focus:border-[#0F2C4F] focus:outline-none focus:ring-2 focus:ring-[#0F2C4F]/15 disabled:bg-[#F7FAFC]",
        className
      )}
      {...props}
    />
  )
);
Select.displayName = "Select";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[96px] w-full rounded-[4px] border border-[#CBD5E0] bg-white px-3.5 py-2.5 text-sm text-[#1A202C] placeholder:text-[#718096] transition-colors focus:border-[#0F2C4F] focus:outline-none focus:ring-2 focus:ring-[#0F2C4F]/15 disabled:bg-[#F7FAFC]",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-xs font-semibold uppercase tracking-[0.04em] text-[#0F2C4F]", className)} {...props} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-[4px] bg-[#E2E8F0]", className)} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-[#CBD5E0] bg-[#F7FAFC] px-6 py-12 text-center">
      {icon && <div className="mb-3 text-[#718096]">{icon}</div>}
      <h3 className="text-base font-semibold text-[#0F2C4F]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#4A5568]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
