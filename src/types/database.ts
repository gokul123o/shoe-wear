export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'cod_pending' | 'paid' | 'failed' | 'refunded';

export interface ShippingAddress {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface ProfileRow {
  id: string;
  full_name: string | null;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  storage_path: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface ProductRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  category_id: string | null;
  brand: string;
  base_price: number;
  sale_price: number | null;
  sku: string;
  gender: 'men' | 'women' | 'unisex';
  is_featured: boolean;
  featured_order: number | null;
  hero_eyebrow: string | null;
  hero_headline: string | null;
  accent_color: string | null;
  secondary_glow: string | null;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  rating: number;
  review_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductImageRow {
  id: string;
  product_id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string | null;
  display_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface ProductVariantRow {
  id: string;
  product_id: string;
  size: number;
  color_name: string;
  color_code: string;
  sku: string;
  stock_quantity: number;
  price_adjustment: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WishlistRow {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

export interface CartRow {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CartItemRow {
  id: string;
  cart_id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface OrderRow {
  id: string;
  user_id: string;
  order_number: string;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total_amount: number;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  shipping_address: ShippingAddress;
  billing_address: ShippingAddress;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  product_image: string | null;
  selected_size: number;
  selected_color: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface ProductWithRelations extends ProductRow {
  categories?: CategoryRow | null;
  product_images: ProductImageRow[];
  product_variants: ProductVariantRow[];
}

export interface OrderWithItems extends OrderRow {
  order_items: OrderItemRow[];
}
