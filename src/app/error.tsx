"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <section className="flex min-h-[65vh] flex-col items-center justify-center bg-ivory px-6 py-24 text-center md:px-16">
      <p className="mb-5 font-body text-[12px] font-medium leading-[1.2] tracking-[0.24em] uppercase text-terracotta-hover">
        Something went wrong
      </p>
      <h1 className="m-0 font-heading text-[clamp(44px,6vw,84px)] font-normal leading-[1.02] tracking-[-0.01em] text-cocoa">
        A dropped <em className="italic text-terracotta">stitch.</em>
      </h1>
      <p className="mt-6 mb-9 max-w-[460px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
        Something unexpected happened while loading this page. Try again, or
        return to the storefront.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-[52px] cursor-pointer items-center justify-center border border-terracotta bg-terracotta px-[34px] font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-white transition-colors duration-300 hover:border-terracotta-hover hover:bg-terracotta-hover"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[52px] items-center justify-center border border-cocoa bg-transparent px-[34px] font-body text-[13px] font-semibold leading-none tracking-[0.14em] uppercase text-cocoa transition-colors duration-300 hover:bg-cocoa hover:text-ivory"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
