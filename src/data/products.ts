export type ProductCategory = "Tops" | "Sweaters";

export type ProductSize = "XS" | "S" | "M" | "L" | "XL";

export type ProductStatus = "available" | "sold-out";

export interface ProductImages {
  cutout: string;
  model?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: ProductCategory;
  color: string;
  description: string;
  sizes: ProductSize[];
  images: ProductImages;
  status: ProductStatus;
}

export const PRODUCT_SIZES: ProductSize[] = ["XS", "S", "M", "L", "XL"];

export const PRODUCTS: Product[] = [
  {
    id: "berry",
    slug: "berry-stripe-pullover",
    name: "Berry Stripe Pullover",
    price: 18500,
    category: "Sweaters",
    color: "Berry, rose & sand",
    description:
      "A generous, balloon-sleeved pullover worked in warm bands of berry, rose and sand. Soft, open and made to be lived in.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: {
      cutout: "/images/Multicolour Vintage Crochet Sweater Cutout.png",
    },
    status: "available",
  },
  {
    id: "harvest",
    slug: "harvest-mesh-sweater",
    name: "Harvest Mesh Sweater",
    price: 16500,
    category: "Sweaters",
    color: "Mustard, rust & spice",
    description:
      "An airy mesh sweater in mustard, rust and spice stripes. Light enough for warm evenings, striking enough to be the whole outfit.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: {
      cutout: "/images/Striped Crochet Sweater Cutout.png",
      model: "/images/b78afa66bf632d5c4b3f463ffe5aeff4.jpg",
    },
    status: "available",
  },
  {
    id: "seafoam",
    slug: "seafoam-wave-top",
    name: "Seafoam Wave Top",
    price: 15800,
    category: "Tops",
    color: "Seafoam ombre",
    description:
      "A scalloped wave-stitch top with long bell sleeves, dyed in a soft seafoam ombre that shifts as you move.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: {
      cutout: "/images/Mint Aqua Crocheted Lace Sweater.png",
      model: "/images/c059ea876b6f69af307302069f675f6d.jpg",
    },
    status: "available",
  },
  {
    id: "marigold",
    slug: "marigold-ruffle-top",
    name: "Marigold Ruffle Top",
    price: 6500,
    category: "Tops",
    color: "Marigold",
    description:
      "A fitted crop top with hand-shaped ruffle straps, stitched in a sunny marigold. Made to order in your size.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: {
      cutout: "/images/Mustard Yellow Crochet Ruffle Crop Top.png",
      model: "/images/4a4e5e02aeeb4c9d8b12b16d5f07d650.jpg",
    },
    status: "available",
  },
  {
    id: "terracotta",
    slug: "terracotta-ruffle-top",
    name: "Terracotta Ruffle Top",
    price: 6500,
    category: "Tops",
    color: "Terracotta",
    description:
      "Our signature ruffle strap top in warm terracotta. Dense, textural stitching and a flattering square neckline.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: {
      cutout: "/images/Deep Reddish-Brown Crochet Crop Tank Top.png",
      model: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
    },
    status: "available",
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}
