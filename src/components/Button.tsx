import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

export type ButtonVariant =
  | "primary"
  | "ghost"
  | "light"
  | "link"
  | "link-light";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "min-h-[52px] px-[34px] border border-terracotta bg-terracotta text-white hover:border-terracotta-hover hover:bg-terracotta-hover",
  ghost:
    "min-h-[52px] px-[34px] border border-cocoa bg-transparent text-cocoa hover:bg-cocoa hover:text-ivory",
  light:
    "min-h-[52px] px-[34px] border border-ivory bg-transparent text-ivory hover:bg-ivory hover:text-cocoa",
  link: "min-h-[44px] px-0 py-3 border-0 border-b border-cocoa bg-transparent text-cocoa hover:border-terracotta hover:text-terracotta",
  "link-light":
    "min-h-[44px] px-0 py-3 border-0 border-b border-blush bg-transparent text-ivory hover:border-ivory hover:text-blush",
};

const BASE_CLASSES =
  "group inline-flex cursor-pointer items-center justify-center gap-3 font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50";

interface CommonProps {
  variant?: ButtonVariant;
  arrow?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: undefined;
    external?: undefined;
  };

type ButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & {
    href: string;
    external?: boolean;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    arrow = false,
    fullWidth = false,
    className = "",
    children,
  } = props;

  const classes = [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {children}
      {arrow && (
        <span
          aria-hidden="true"
          className="inline-block transition-transform duration-300 group-hover:translate-x-[5px]"
        >
          →
        </span>
      )}
    </>
  );

  if (typeof props.href === "string") {
    const {
      href,
      external,
      variant: _variant,
      arrow: _arrow,
      fullWidth: _fullWidth,
      className: _className,
      children: _children,
      ...anchorProps
    } = props;

    void _variant;
    void _arrow;
    void _fullWidth;
    void _className;
    void _children;

    const isExternal =
      external ?? (href.startsWith("http://") || href.startsWith("https://"));

    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          {...anchorProps}
        >
          {content}
        </a>
      );
    }

    return (
      <Link href={href} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  const {
    type = "button",
    variant: _variant,
    arrow: _arrow,
    fullWidth: _fullWidth,
    className: _className,
    children: _children,
    ...buttonProps
  } = props;

  void _variant;
  void _arrow;
  void _fullWidth;
  void _className;
  void _children;

  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
