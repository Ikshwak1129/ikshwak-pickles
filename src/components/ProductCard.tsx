'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Flame,
  MessageCircle,
  Plus,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type { PackSize, Product, SpiceLevel } from '@/types/product';
import { WHATSAPP_NUMBER } from '@/lib/supabase';
import {
  translateCategory,
  translatePackSize,
  translateSpiceLevel,
  useLanguage,
} from '@/lib/i18n';

const PACK_SIZES: PackSize[] = ['250g', '500g', '1kg', 'Bulk'];
const SPICE_LEVELS: SpiceLevel[] = ['Mild', 'Medium', 'Spicy'];

export function getUnitPrice(product: Product, size: PackSize): number | null {
  switch (size) {
    case '250g':
      return product.price_250g;
    case '500g':
      return product.price_500g;
    case '1kg':
      return product.price_1kg;
    case 'Bulk':
      return null;
  }
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function isSupabaseHost(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co');
  } catch {
    return false;
  }
}

interface ProductCardProps {
  product: Product;
  onAddToBag: (
    product: Product,
    size: PackSize,
    spice: SpiceLevel | 'Classic',
    unitPrice: number | null
  ) => void;
}

export function ProductCard({ product, onAddToBag }: ProductCardProps) {
  const { lang, t } = useLanguage();
  const [selectedSize, setSelectedSize] = useState<PackSize>('500g');
  const [selectedSpice, setSelectedSpice] = useState<SpiceLevel>('Medium');
  const [imgFailed, setImgFailed] = useState(false);

  const unitPrice = getUnitPrice(product, selectedSize);
  const spiceChoice: SpiceLevel | 'Classic' = product.spice_customizable
    ? selectedSpice
    : 'Classic';

  const priceDisplay =
    unitPrice !== null ? formatInr(unitPrice) : t.storefront.customBulkQuote;

  const whatsappText = [
    `Hello Ikshwak Pickles! I'd like to order:`,
    `• Product: ${product.name}`,
    `• Pack Size: ${selectedSize}`,
    ...(product.spice_customizable ? [`• Spice Level: ${selectedSpice}`] : []),
    `• Price: ${unitPrice !== null ? formatInr(unitPrice) : 'Custom Bulk Quote'}`,
  ].join('\n');

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappText
  )}`;

  const showImage = Boolean(product.image_url) && !imgFailed;
  const displayCategory = translateCategory(product.category, lang);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[#181310] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:border-[#D4AF37]/45">
      {/* Visual / Culinary Placeholder */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D4AF37]/15 bg-[#120E0B]">
        {showImage && product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={!isSupabaseHost(product.image_url)}
            onError={() => setImgFailed(true)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.16),_rgba(18,14,11,0.96)_70%)] p-6 text-center">
            <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#D4AF37]/20" />
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#0F0C0A]/80 text-[#D4AF37]">
              <UtensilsCrossed className="h-6 w-6" />
            </div>
            <p className="font-serif text-xs uppercase tracking-[0.22em] text-[#D4AF37]/85">
              {displayCategory}
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-[#F7F2E9]/90">
              {t.storefront.placeholderSub}
            </p>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
          {product.badge ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#0F0C0A]/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F3D578] backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#D4AF37]" />
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm ${
              product.in_stock
                ? 'border-emerald-500/35 bg-emerald-950/80 text-emerald-300'
                : 'border-red-500/35 bg-red-950/80 text-red-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                product.in_stock ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            {product.in_stock
              ? t.storefront.availableFresh
              : t.storefront.batchFull}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF37]/80">
              {displayCategory}
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold leading-snug tracking-tight text-[#F7F2E9]">
              {product.name}
            </h3>
          </div>
          <div className="shrink-0 text-right">
            <span className="block text-[10px] uppercase tracking-wider text-[#B8ADA0]">
              {selectedSize === 'Bulk'
                ? t.storefront.quoteLabel
                : `${selectedSize} ${t.storefront.jarSuffix}`}
            </span>
            <span className="font-serif text-xl font-bold tabular-nums text-[#D4AF37]">
              {priceDisplay}
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#CFC4B4]">
          {product.description}
        </p>

        {/* Pack Size Selector */}
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#B8ADA0]">
              {t.storefront.packSizeLabel}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {PACK_SIZES.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-h-[40px] rounded-lg border px-2 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D578] shadow-[0_0_0_1px_rgba(212,175,55,0.3)]'
                      : 'border-[#D4AF37]/20 bg-[#120E0B] text-[#CFC4B4] hover:border-[#D4AF37]/45 hover:text-[#F7F2E9]'
                  }`}
                >
                  {translatePackSize(size, lang)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Spice Level Selector (when customizable) */}
        {product.spice_customizable ? (
          <div className="mt-4">
            <div className="mb-2 flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="text-xs font-medium uppercase tracking-wider text-[#B8ADA0]">
                {t.storefront.spiceLevelLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SPICE_LEVELS.map((spice) => {
                const active = selectedSpice === spice;
                return (
                  <button
                    key={spice}
                    type="button"
                    onClick={() => setSelectedSpice(spice)}
                    className={`min-h-[40px] rounded-lg border px-2 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D578] shadow-[0_0_0_1px_rgba(212,175,55,0.3)]'
                        : 'border-[#D4AF37]/20 bg-[#120E0B] text-[#CFC4B4] hover:border-[#D4AF37]/45 hover:text-[#F7F2E9]'
                    }`}
                  >
                    {translateSpiceLevel(spice, lang)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Action Buttons */}
        <div className="mt-auto pt-6">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                onAddToBag(product, selectedSize, spiceChoice, unitPrice)
              }
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#231B15] px-4 py-2.5 text-sm font-semibold text-[#F7F2E9] transition-colors hover:border-[#D4AF37] hover:bg-[#2D221A] active:scale-[0.99]"
            >
              <Plus className="h-4 w-4 text-[#D4AF37]" />
              {t.storefront.addToBag}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#0F0C0A] transition-colors hover:bg-[#E2BF4E] active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" />
              {t.storefront.orderOnWhatsapp}
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
