"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBag } from "@/components/BagProvider";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/our-story", label: "Our Story" },
  { href: "/contact", label: "Contact" },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const { count } = useBag();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const bagActive = isRouteActive(pathname, "/bag");

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-beige/16 bg-cocoa/95 px-5 py-3 backdrop-blur-[14px] lg:px-16 lg:py-4">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center whitespace-nowrap py-2 font-heading text-[20px] font-medium leading-none tracking-[0.2em] text-ivory transition-colors hover:text-beige sm:text-[26px] sm:tracking-[0.22em] lg:text-[28px]"
        >
          YOUR LABEL
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-[30px] lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex min-h-[44px] items-center px-1 font-body text-[13px] font-medium leading-none tracking-[0.14em] uppercase transition-colors ${
                  active
                    ? "text-beige opacity-100 after:absolute after:right-1 after:bottom-[6px] after:left-1 after:h-px after:bg-beige after:content-['']"
                    : "text-ivory opacity-90 hover:text-beige hover:opacity-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/bag"
            aria-label={
              count > 0 ? `Shopping bag (${count} items)` : "Shopping bag"
            }
            aria-current={bagActive ? "page" : undefined}
            className={`relative flex min-h-[44px] items-center gap-2.5 px-1 font-body text-[13px] font-medium leading-none tracking-[0.14em] uppercase transition-colors ${
              bagActive
                ? "text-beige opacity-100 after:absolute after:right-1 after:bottom-[6px] after:left-1 after:h-px after:bg-beige after:content-['']"
                : "text-ivory opacity-90 hover:text-beige hover:opacity-100"
            }`}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 8h14l-1 12H6L5 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span>Bag</span>
            {count > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[10px] bg-terracotta px-1.5 font-body text-[11px] font-semibold leading-none tracking-normal text-white">
                {count}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-ivory transition-colors hover:text-beige lg:hidden"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3 8h18M3 16h18" />
            </svg>
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-nav-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 flex flex-col justify-center gap-1.5 bg-cocoa px-9 py-8 animate-[fadein_0.4s_both] motion-reduce:animate-none"
        >
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="absolute top-5 right-5 flex h-11 w-11 cursor-pointer items-center justify-center text-ivory transition-colors hover:text-beige"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>

          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`py-1 font-heading text-[clamp(40px,11vw,60px)] font-normal leading-[1.15] transition-colors ${
                    active ? "text-beige" : "text-ivory hover:text-beige"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/bag"
              onClick={() => setMenuOpen(false)}
              aria-current={bagActive ? "page" : undefined}
              className={`flex items-center gap-4 py-1 font-heading text-[clamp(40px,11vw,60px)] font-normal leading-[1.15] transition-colors ${
                bagActive ? "text-beige" : "text-ivory hover:text-beige"
              }`}
            >
              <span>Bag</span>
              {count > 0 && (
                <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-full bg-terracotta px-2 font-body text-[13px] font-semibold leading-none tracking-normal text-white">
                  {count}
                </span>
              )}
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
