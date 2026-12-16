export type PackSize = '250g' | '500g' | '1kg' | 'Bulk';

export type SpiceLevel = 'Mild' | 'Medium' | 'Spicy';

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  spice_customizable: boolean;
  price_250g: number;
  price_500g: number;
  price_1kg: number;
  in_stock: boolean;
  badge: string | null;
  image_url: string | null;
  created_at?: string;
}

export interface BagItem {
  key: string;
  product: Product;
  size: PackSize;
  spice: SpiceLevel | 'Classic';
  unitPrice: number | null;
  quantity: number;
}
