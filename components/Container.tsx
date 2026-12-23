import type { ComponentPropsWithoutRef, ElementType } from "react";

type ContainerProps<T extends ElementType = "div"> = {
  as?: T;
  grid?: boolean;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

export function Container<T extends ElementType = "div">({
  as,
  grid = false,
  className = "",
  children,
  ...rest
}: ContainerProps<T>) {
  const Tag = as ?? "div";
  const base = "mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-12";
  const gridCls = grid ? "grid grid-cols-4 gap-4 md:grid-cols-8 md:gap-5 lg:grid-cols-12 lg:gap-6" : "";

  return (
    <Tag className={[base, gridCls, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </Tag>
  );
}
