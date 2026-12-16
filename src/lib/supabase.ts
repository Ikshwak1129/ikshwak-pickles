import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Product } from '@/types/product';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl && supabaseAnonKey
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const WHATSAPP_NUMBER = '919030482772';
export const DISPLAY_PHONE = '+91 9030482772';

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'chicken-bone-pickle',
    name: 'Chicken Bone Pickle',
    category: 'Non-Veg Pickles',
    description:
      'Traditional Telangana-style bone-in chicken pickle slow-cooked with stone-ground spices, cold-pressed oil, and roasted garlic.',
    spice_customizable: true,
    price_250g: 349,
    price_500g: 679,
    price_1kg: 1299,
    in_stock: true,
    badge: 'Bestseller',
    image_url: null,
  },
  {
    id: 'chicken-boneless-pickle',
    name: 'Chicken Boneless Pickle',
    category: 'Non-Veg Pickles',
    description:
      'Tender boneless chicken cubes marinated and simmered in aromatic homemade masala for effortless every-meal indulgence.',
    spice_customizable: true,
    price_250g: 399,
    price_500g: 779,
    price_1kg: 1499,
    in_stock: true,
    badge: 'Signature',
    image_url: null,
  },
  {
    id: 'chicken-gongura-pickle',
    name: 'Chicken Gongura Pickle',
    category: 'Non-Veg Pickles',
    description:
      'Succulent chicken paired with tangy fresh red sorrel (gongura) leaves and fiery Guntur chilli tempering.',
    spice_customizable: true,
    price_250g: 419,
    price_500g: 819,
    price_1kg: 1569,
    in_stock: true,
    badge: 'Chef Special',
    image_url: null,
  },
  {
    id: 'mutton-pickle',
    name: 'Mutton Pickle',
    category: 'Non-Veg Pickles',
    description:
      'Rich, tender boneless mutton slow-braised in hand-roasted whole spices and pure groundnut oil for deep heirloom flavour.',
    spice_customizable: true,
    price_250g: 549,
    price_500g: 1069,
    price_1kg: 2049,
    in_stock: true,
    badge: 'Royal Reserve',
    image_url: null,
  },
  {
    id: 'pure-ginger-garlic-paste',
    name: 'Pure Ginger Garlic Paste',
    category: 'Kitchen Pastes',
    description:
      '100% pure freshly peeled ginger and garlic ground to a coarse kitchen-fresh paste with zero preservatives, starch, or water.',
    spice_customizable: false,
    price_250g: 149,
    price_500g: 279,
    price_1kg: 529,
    in_stock: true,
    badge: '100% Pure',
    image_url: null,
  },
];
