import { BRAND_CONFIG, formatPrice } from '../config/brand';
import { formatDualSize } from './sizing';

export function openWhatsAppEnquiry(message: string): void {
  const url = `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function buildSneakerEnquiryMessage(params: {
  name: string;
  category: string;
  color: string;
  size: number;
  quantity?: number;
  price: number;
}): string {
  const qty = params.quantity ?? 1;
  return [
    `Hi ${BRAND_CONFIG.name}! I'd like to enquire about this sneaker:`,
    '',
    `• Product: ${params.name}`,
    `• Category: ${params.category}`,
    `• Color: ${params.color}`,
    `• Size: ${formatDualSize(params.size).label}`,
    qty > 1 ? `• Quantity: ${qty}` : '',
    `• Price: ${formatPrice(params.price * qty)}`,
    '',
    'Please share availability and delivery details.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildJerseyEnquiryMessage(params: {
  team: string;
  name: string;
  season: string;
  size: string;
  quantity: number;
  price: number;
  customerName?: string;
  notes?: string;
}): string {
  return [
    `Hi KITS.DEX (${BRAND_CONFIG.name})! I'd like to enquire about this jersey:`,
    '',
    `• Team: ${params.team}`,
    `• Jersey: ${params.name} (${params.season})`,
    `• Size: ${params.size}`,
    `• Quantity: ${params.quantity}`,
    `• Price: ${formatPrice(params.price * params.quantity)}`,
    params.customerName ? `• Name: ${params.customerName}` : '',
    params.notes ? `• Notes: ${params.notes}` : '',
    '',
    'Please confirm availability and order details.',
  ]
    .filter(Boolean)
    .join('\n');
}
