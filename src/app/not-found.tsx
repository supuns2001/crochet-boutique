import { Button } from "@/components/Button";

export default function NotFound() {
  return (
    <section className="flex min-h-[65vh] flex-col items-center justify-center bg-ivory px-6 py-24 text-center md:px-16">
      <p className="mb-5 font-body text-[12px] font-medium leading-[1.2] tracking-[0.24em] uppercase text-terracotta-hover">
        404 · Not found
      </p>
      <h1 className="m-0 font-heading text-[clamp(44px,6vw,84px)] font-normal leading-[1.02] tracking-[-0.01em] text-cocoa">
        This piece has{" "}
        <em className="italic text-terracotta">unravelled.</em>
      </h1>
      <p className="mt-6 mb-9 max-w-[440px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
        The page or garment you were looking for doesn&apos;t exist or may have
        moved.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Button href="/shop" variant="primary" arrow>
          Browse the shop
        </Button>
        <Button href="/" variant="ghost">
          Back to home
        </Button>
      </div>
    </section>
  );
}
