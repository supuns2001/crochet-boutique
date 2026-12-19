"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F8F4ED",
          color: "#392820",
          fontFamily: "Inter, system-ui, -apple-system, sans-serif",
          padding: "48px 24px",
          boxSizing: "border-box",
          textAlign: "center",
        }}
      >
        <main style={{ maxWidth: "560px" }}>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "12px",
              fontWeight: 500,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#8F4733",
            }}
          >
            Unexpected error
          </p>
          <h1
            style={{
              margin: 0,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 400,
              fontSize: "clamp(42px, 6vw, 72px)",
              lineHeight: 1.04,
              letterSpacing: "-0.01em",
            }}
          >
            Something came{" "}
            <em style={{ fontStyle: "italic", color: "#A95740" }}>undone.</em>
          </h1>
          <p
            style={{
              margin: "24px auto 36px",
              maxWidth: "440px",
              fontSize: "17px",
              lineHeight: 1.7,
              color: "#5B463B",
            }}
          >
            We hit an unexpected problem rendering the boutique. Try reloading
            this view or head back to the home page.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "16px",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                minHeight: "52px",
                padding: "0 34px",
                backgroundColor: "#A95740",
                color: "#FFFFFF",
                border: "1px solid #A95740",
                fontSize: "13px",
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "52px",
                padding: "0 34px",
                backgroundColor: "transparent",
                color: "#392820",
                border: "1px solid #392820",
                fontSize: "13px",
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              Back to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
