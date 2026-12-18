import type { ReactNode } from "react";

export interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  as?: "h1" | "h2" | "h3";
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
  titleClassName?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  as: Tag = "h2",
  tone = "light",
  align = "left",
  className = "",
  titleClassName = "",
}: SectionHeadingProps) {
  const isDark = tone === "dark";
  const isCenter = align === "center";

  return (
    <div className={`${isCenter ? "text-center" : ""} ${className}`.trim()}>
      {eyebrow && (
        <p
          className={`mb-5 font-body text-[12px] font-medium leading-[1.2] tracking-[0.24em] uppercase ${
            isDark ? "text-beige" : "text-terracotta-hover"
          }`}
        >
          {eyebrow}
        </p>
      )}

      <Tag
        className={`m-0 font-heading text-[clamp(40px,5vw,72px)] font-normal leading-[1.02] tracking-[-0.01em] ${
          isDark ? "text-ivory" : "text-cocoa"
        } ${titleClassName}`.trim()}
      >
        {title}
      </Tag>

      {description && (
        <p
          className={`mt-7 max-w-[480px] font-body text-[17px] font-normal leading-[1.7] ${
            isDark ? "text-cream" : "text-cocoa-soft"
          } ${isCenter ? "mx-auto" : ""}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
