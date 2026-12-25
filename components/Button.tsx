import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "text";
export type ButtonSize = "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingLabel?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-on-accent shadow-[0_8px_20px_-8px_rgba(47,75,57,0.5)] hover:bg-accent-hover",
  secondary:
    "bg-surface/85 text-ink ring-1 ring-ink/12 hover:bg-surface hover:ring-ink/25",
  text:
    "bg-transparent text-accent underline underline-offset-4 hover:text-accent-hover !px-0",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-[52px] px-7 text-[0.9375rem]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return [
    "relative inline-flex items-center justify-center rounded-full font-body font-medium leading-[1.4]",
    "transition-all duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
    "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]",
    "disabled:opacity-45 disabled:pointer-events-none",
    variantClasses[variant],
    sizeClasses[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel = "Đang gửi…",
  disabled,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...rest}
    >
      <span className={loading ? "invisible" : undefined}>{children}</span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          {loadingLabel}
        </span>
      )}
    </button>
  );
}
