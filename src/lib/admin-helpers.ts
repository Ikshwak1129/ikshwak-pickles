import { supabase } from '@/lib/supabase';

export const DEFAULT_ADMIN_CATEGORIES = [
  'Chicken Pickles',
  'Mutton Pickle',
  'Seafood Pickles',
  'Veg Pickles',
  'Pastes & Essentials',
  'Others',
] as const;

export const PRODUCT_IMAGES_BUCKET = 'product-images';

export function isSupabaseStorageHost(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co');
  } catch {
    return false;
  }
}

export async function uploadProductImage(
  file: File,
  productName: string
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const safeExt = rawExt.replace(/[^a-z0-9]/g, '') || 'jpg';
  const slug =
    productName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'product';
  const filePath = `${slug}-${Date.now()}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl) {
    throw new Error('Could not resolve public URL for uploaded image.');
  }

  return data.publicUrl;
}
