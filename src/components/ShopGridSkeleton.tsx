export function ShopGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading crochet pieces"
      className="product-grid-shop"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse motion-reduce:animate-none">
          <div className="relative aspect-[4/5] w-full bg-[radial-gradient(circle_at_50%_38%,#F7F1E8_0%,#EADFCF_100%)]">
            <div className="absolute top-3.5 left-3.5 h-7 w-24 bg-ivory/80" />
          </div>

          <div className="pt-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-2.5">
                <div className="h-7 w-3/4 bg-cream" />
                <div className="h-4 w-24 bg-cream" />
                <div className="h-3.5 w-32 bg-ivory" />
              </div>
              <div className="h-11 w-[76px] border border-beige bg-ivory" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-3 w-full bg-ivory" />
              <div className="h-3 w-4/5 bg-ivory" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
