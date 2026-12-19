import { ShopGridSkeleton } from "@/components/ShopGridSkeleton";

export default function ShopLoading() {
  return (
    <div>
      <section className="relative overflow-hidden bg-ivory px-6 pt-14 pb-10 md:px-16 md:pt-[88px] md:pb-14">
        <div className="mb-4 h-11 w-36 animate-pulse bg-cream motion-reduce:animate-none" />
        <div className="space-y-3">
          <div className="h-14 w-72 max-w-full animate-pulse bg-cream md:h-20 md:w-96 motion-reduce:animate-none" />
          <div className="h-14 w-80 max-w-full animate-pulse bg-cream md:h-20 md:w-[460px] motion-reduce:animate-none" />
        </div>
        <div className="mt-7 h-5 w-96 max-w-full animate-pulse bg-cream motion-reduce:animate-none" />
      </section>

      <div className="h-[84px] bg-cocoa" aria-hidden="true" />

      <div className="border-y border-sand-light bg-ivory px-5 py-3.5 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <div className="h-11 w-20 rounded-full bg-cream" />
            <div className="h-11 w-24 rounded-full bg-cream" />
            <div className="h-11 w-28 rounded-full bg-cream" />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="h-11 w-28 rounded-full bg-cream" />
            <div className="h-11 w-44 rounded-full bg-cream" />
          </div>
        </div>
      </div>

      <section className="bg-white px-6 pt-16 pb-[104px] md:px-16">
        <ShopGridSkeleton count={6} />
      </section>
    </div>
  );
}
