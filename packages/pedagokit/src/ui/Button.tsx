import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "ok"
  | "ko";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  block?: boolean;
  children: ReactNode;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "pk-btn",
  secondary: "pk-btn pk-btn--secondary",
  ghost: "pk-btn pk-btn--ghost",
  ok: "pk-btn pk-btn--ok",
  ko: "pk-btn pk-btn--ko",
};

export function Button({
  variant = "primary",
  block = false,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${VARIANT_CLASS[variant]}${block ? " pk-btn--block" : ""}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {children}
    </button>
  );
}
