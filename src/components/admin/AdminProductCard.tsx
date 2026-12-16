'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Flame,
  Pencil,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import type { Product } from '@/types/product';
import { isSupabaseStorageHost } from '@/lib/admin-helpers';
import { translateCategory, useLanguage } from '@/lib/i18n';
import {
  AdminProductForm,
  type ProductFormSubmitData,
} from '@/components/admin/AdminProductForm';

interface AdminProductCardProps {
  product: Product;
  categorySuggestions: string[];
  isEditing: boolean;
  isSavingEdit: boolean;
  isDeleting: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: (product: Product, data: ProductFormSubmitData) => Promise<boolean>;
  onToggleStock: (product: Product) => Promise<void>;
  onDelete: (product: Product) => Promise<void>;
}

function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function AdminProductCard({
  product,
  categorySuggestions,
  isEditing,
  isSavingEdit,
  isDeleting,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onToggleStock,
  onDelete,
}: AdminProductCardProps) {
  const { lang, t } = useLanguage();
  const a = t.admin;

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(product.image_url) && !imgFailed;

  return (
    <article className="rounded-2xl border border-[#D4AF37]/20 bg-[#181310] p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {/* Thumbnail / Fallback */}
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-[#D4AF37]/20 bg-[#120E0B] sm:h-28 sm:w-32">
          {showImage && product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 128px"
              unoptimized={!isSupabaseStorageHost(product.image_url)}
              onError={() => setImgFailed(true)}
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.16),_rgba(18,14,11,0.96)_70%)] p-3 text-center">
              <UtensilsCrossed className="h-5 w-5 text-[#D4AF37]" />
              <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-[#D4AF37]/80">
                {a.noPhoto}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#D4AF37]/30 bg-[#0F0C0A] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
              {translateCategory(product.category, lang)}
            </span>
            {product.badge ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/25 bg-[#231B15] px-2.5 py-0.5 text-[11px] font-medium text-[#F3D578]">
                <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                {product.badge}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/15 bg-[#0F0C0A] px-2.5 py-0.5 text-[11px] text-[#CFC4B4]">
              <Flame className="h-3 w-3 text-[#D4AF37]" />
              {product.spice_customizable
                ? a.spiceCustomizableTag
                : a.fixedRecipeTag}
            </span>
          </div>

          <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#F7F2E9]">
            {product.name}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[#CFC4B4]">
            {product.description}
          </p>

          {/* Prices */}
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-lg border border-[#D4AF37]/20 bg-[#0F0C0A] px-3 py-1 text-xs font-medium text-[#F7F2E9]">
              250g:{' '}
              <strong className="tabular-nums text-[#D4AF37]">
                {formatPrice(product.price_250g)}
              </strong>
            </span>
            <span className="rounded-lg border border-[#D4AF37]/20 bg-[#0F0C0A] px-3 py-1 text-xs font-medium text-[#F7F2E9]">
              500g:{' '}
              <strong className="tabular-nums text-[#D4AF37]">
                {formatPrice(product.price_500g)}
              </strong>
            </span>
            <span className="rounded-lg border border-[#D4AF37]/20 bg-[#0F0C0A] px-3 py-1 text-xs font-medium text-[#F7F2E9]">
              1kg:{' '}
              <strong className="tabular-nums text-[#D4AF37]">
                {formatPrice(product.price_1kg)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D4AF37]/15 pt-4">
        {/* One-tap Optimistic Stock Toggle */}
        <button
          type="button"
          onClick={() => void onToggleStock(product)}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            product.in_stock
              ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300 hover:bg-emerald-950/90'
              : 'border-red-500/40 bg-red-950/60 text-red-300 hover:bg-red-950/90'
          }`}
        >
          {product.in_stock ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {a.availableFresh}
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-red-400" />
              {a.soldOut}
            </>
          )}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={isEditing ? onCancelEdit : onStartEdit}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#0F0C0A] px-4 py-2 text-xs font-semibold text-[#F7F2E9] transition-colors hover:border-[#D4AF37] hover:text-[#F3D578]"
          >
            <Pencil className="h-3.5 w-3.5 text-[#D4AF37]" />
            {isEditing ? a.closeEditor : a.edit}
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void onDelete(product)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {isDeleting ? a.deleting : a.confirmDelete}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(false)}
                className="inline-flex min-h-[42px] items-center rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2 text-xs font-semibold text-[#CFC4B4] hover:text-[#F7F2E9]"
              >
                {a.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-950/30 px-3.5 py-2 text-xs font-semibold text-red-300 transition-colors hover:border-red-500/60 hover:bg-red-950/60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {a.deleteBtn}
            </button>
          )}
        </div>
      </div>

      {/* Inline Full Edit Mode */}
      {isEditing ? (
        <div className="mt-5 rounded-xl border border-[#D4AF37]/30 bg-[#120E0B] p-4 sm:p-5">
          <h4 className="mb-4 font-serif text-xl font-semibold text-[#F3D578]">
            {a.editVarietyPrefix} {product.name}
          </h4>
          <AdminProductForm
            mode="edit"
            initialProduct={product}
            categorySuggestions={categorySuggestions}
            submitting={isSavingEdit}
            onSubmit={(data) => onSaveEdit(product, data)}
            onCancel={onCancelEdit}
          />
        </div>
      ) : null}
    </article>
  );
}
