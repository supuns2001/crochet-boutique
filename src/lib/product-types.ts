export type ProductCategory = "Tops" | "Sweaters";

export type ProductSize = "XS" | "S" | "M" | "L" | "XL";

export type ProductStatus = "available" | "sold-out";

export type ProductImageRole = "cutout" | "model";

export interface ProductImage {
  role: ProductImageRole;
  src: string;
  alt: string;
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
  images: ProductImage[];
  status: ProductStatus;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface ProductMediaRef {
  src: string;
  alt: string;
}

/** Minimal fields passed to Home's ProductCard (no description/sizes/metadata). */
export interface HomeProductCardItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  status: ProductStatus;
  cutout: ProductMediaRef;
  model?: ProductMediaRef;
}

/** Fields passed to Shop/Bag interactive components (strips featured/sortOrder/createdAt). */
export interface InteractiveProductItem extends HomeProductCardItem {
  category: ProductCategory;
  color: string;
  description: string;
  sizes: ProductSize[];
}
