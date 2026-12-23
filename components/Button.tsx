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
    "bg-accent text-on-accent border border-transparent hover:bg-accent-hover",
  secondary:
    "bg-transparent text-ink border border-line-strong hover:bg-sunken",
  text:
    "bg-transparent text-accent border border-transparent underline underline-offset-4 hover:text-accent-hover !px-0",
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
    "relative inline-flex items-center justify-center rounded-sm font-body font-medium leading-[1.4]",
    "transition-colors duration-[160ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
    "active:translate-y-px",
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
