/**
 * Frontend domain models mapped from Supabase relational tables.
 */

export type CategorySlug =
  | 'running'
  | 'lifestyle'
  | 'basketball'
  | 'training'
  | 'casual'
  | (string & {});

export type GenderTarget = 'men' | 'women' | 'unisex';

export type ProductBadge = 'New' | 'Best Seller' | 'Limited';

export interface ProductImageItem {
  id: string;
  image_url: string;
  storage_path?: string | null;
  alt_text?: string | null;
  display_order: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size?: number;
  color_name: string;
  color_hex: string;
  sku?: string;
  image_url: string;
  accent_glow: string;
  stock_count: number;
  price_adjustment?: number;
  is_active?: boolean;
}

export interface ProductSize {
  uk_size: number;
  in_stock: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: CategorySlug;
  category_id?: string | null;
  brand?: string;
  sku?: string;
  gender: GenderTarget;
  price: number; // effective display price (sale_price ?? base_price)
  base_price?: number;
  sale_price?: number | null;
  compare_at_price?: number;
  rating: number;
  review_count: number;
  badge?: ProductBadge;
  is_featured?: boolean;
  featured_order?: number | null;
  is_trending?: boolean;
  is_new_arrival?: boolean;
  is_active?: boolean;
  default_image: string;
  images?: ProductImageItem[];
  variants: ProductVariant[];
  sizes: ProductSize[];
  created_at: string;
}

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  image_url: string;
  storage_path?: string | null;
  product_count: number;
}

export interface HeroSlide {
  id: string;
  product_id: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  cta_label: string;
  image_url: string;
  shoe_name: string;
  price: number;
  accent_color: string;
  secondary_glow: string;
  halo_color: string;
}

export interface CartItem {
  id: string; // DB cart_item id or local composite id
  product_id: string;
  variant_id: string;
  product_name: string;
  category: CategorySlug;
  color_name: string;
  color_hex: string;
  size: number;
  price: number;
  quantity: number;
  max_stock?: number;
  image_url: string;
}

export interface WishlistItem {
  product_id: string;
  added_at: string;
}
