import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailView } from "@/components/ProductDetailView";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { buildAbsoluteUrl, SITE_CONFIG } from "@/data/site";
import {
  getAllProducts,
  getProductBySlug,
  getProductImages,
  toInteractiveProduct,
} from "@/lib/products";
import { buildPageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return getAllProducts().map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return buildPageMetadata({
      title: "Product not found",
      description: "The requested crochet piece could not be found.",
      path: `/shop/${slug}`,
      image: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
      imageAlt: "Handmade crochet fashion from Sri Lanka",
      noIndex: true,
    });
  }

  const { cutout, model } = getProductImages(product);
  const ogMedia = model ?? cutout;

  return buildPageMetadata({
    title: product.name,
    description: product.description,
    path: `/shop/${product.slug}`,
    image: ogMedia.src,
    imageAlt: ogMedia.alt,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const productView = toInteractiveProduct(product);
  const productUrl = buildAbsoluteUrl(`/shop/${product.slug}`);

  const relatedProducts = getAllProducts()
    .filter((candidate) => candidate.slug !== product.slug)
    .sort((a, b) => {
      const aSameCategory = a.category === product.category ? 0 : 1;
      const bSameCategory = b.category === product.category ? 0 : 1;
      if (aSameCategory !== bSameCategory) {
        return aSameCategory - bSameCategory;
      }
      return a.sortOrder - b.sortOrder;
    })
    .slice(0, 3)
    .map(toInteractiveProduct);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    category: product.category,
    color: product.color,
    image: product.images.map((img) => buildAbsoluteUrl(img.src)),
    url: productUrl,
    brand: {
      "@type": "Brand",
      name: SITE_CONFIG.brandName,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "LKR",
      price: product.price,
      availability:
        product.status === "sold-out"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      url: productUrl,
    },
  };

  return (
    <div className="animate-[pgin_0.9s_cubic-bezier(0.2,0.8,0.2,1)_both] motion-reduce:animate-none">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Breadcrumb & Product Detail */}
      <section className="bg-ivory px-6 pt-12 pb-20 md:px-16 md:pt-16 md:pb-[104px]">
        <nav
          aria-label="Breadcrumb"
          className="mb-10 flex flex-wrap items-center gap-2.5 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-terracotta-hover"
        >
          <Link
            href="/"
            className="opacity-70 transition-opacity hover:opacity-100"
          >
            Home
          </Link>
          <span aria-hidden="true" className="block h-px w-7 bg-sand" />
          <Link
            href="/shop"
            className="opacity-70 transition-opacity hover:opacity-100"
          >
            Shop
          </Link>
          <span aria-hidden="true" className="block h-px w-7 bg-sand" />
          <span aria-current="page">{product.name}</span>
        </nav>

        <ProductDetailView product={productView} />
      </section>

      {/* You may also like */}
      <section className="bg-white px-6 py-[72px] md:px-16 md:py-[120px]">
        <Reveal>
          <SectionHeading
            eyebrow="You may also like"
            title="Stitched for you."
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {relatedProducts.map((related) => (
            <ProductCard
              key={related.id}
              product={related}
              variant="shop"
              href={`/shop/${related.slug}`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
