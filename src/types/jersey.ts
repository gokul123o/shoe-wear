export type JerseySizeLabel = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface JerseyItem {
  id: string;
  slug: string;
  team: string;
  season: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  sizes: JerseySizeLabel[];
  accent_blue: string;
}

export interface JerseyEnquiryPayload {
  user_id?: string | null;
  product_id?: string | null;
  jersey_name: string;
  team_name: string;
  selected_size: JerseySizeLabel;
  quantity: number;
  unit_price: number;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  notes?: string;
}
