'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import Image from 'next/image';
import { ImagePlus, Loader2, Save, X } from 'lucide-react';
import type { Product } from '@/types/product';
import {
  DEFAULT_ADMIN_CATEGORIES,
  isSupabaseStorageHost,
} from '@/lib/admin-helpers';
import { translateCategory, useLanguage } from '@/lib/i18n';

export interface ProductFormSubmitData {
  name: string;
  category: string;
  description: string;
  price_250g: number;
  price_500g: number;
  price_1kg: number;
  badge: string | null;
  spice_customizable: boolean;
  imageFile: File | null;
}

interface AdminProductFormProps {
  mode: 'create' | 'edit';
  initialProduct?: Product;
  categorySuggestions: string[];
  submitting: boolean;
  onSubmit: (data: ProductFormSubmitData) => Promise<boolean>;
  onCancel?: () => void;
}

export function AdminProductForm({
  mode,
  initialProduct,
  categorySuggestions,
  submitting,
  onSubmit,
  onCancel,
}: AdminProductFormProps) {
  const { lang, t } = useLanguage();
  const f = t.admin.form;

  const baseId = useId();
  const datalistId = `${baseId}-categories`;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(initialProduct?.name ?? '');
  const [category, setCategory] = useState(initialProduct?.category ?? '');
  const [description, setDescription] = useState(
    initialProduct?.description ?? ''
  );
  const [price250g, setPrice250g] = useState(
    initialProduct ? String(initialProduct.price_250g) : ''
  );
  const [price500g, setPrice500g] = useState(
    initialProduct ? String(initialProduct.price_500g) : ''
  );
  const [price1kg, setPrice1kg] = useState(
    initialProduct ? String(initialProduct.price_1kg) : ''
  );
  const [badge, setBadge] = useState(
    initialProduct ? (initialProduct.badge ?? '') : 'Made Fresh on Order'
  );
  const [spiceCustomizable, setSpiceCustomizable] = useState(
    initialProduct ? initialProduct.spice_customizable : true
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setImageFile(file);
    setLocalPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function clearSelectedFile() {
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setImageFile(null);
    setLocalPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const trimmedName = name.trim();
    const trimmedCategory = category.trim();
    const trimmedDescription = description.trim();
    const p250 = Number(price250g);
    const p500 = Number(price500g);
    const p1kg = Number(price1kg);

    if (!trimmedName || !trimmedCategory || !trimmedDescription) {
      setValidationError(f.validationMissing);
      return;
    }

    if (
      !Number.isFinite(p250) ||
      !Number.isFinite(p500) ||
      !Number.isFinite(p1kg) ||
      p250 < 0 ||
      p500 < 0 ||
      p1kg < 0
    ) {
      setValidationError(f.validationPrices);
      return;
    }

    const ok = await onSubmit({
      name: trimmedName,
      category: trimmedCategory,
      description: trimmedDescription,
      price_250g: p250,
      price_500g: p500,
      price_1kg: p1kg,
      badge: badge.trim() || null,
      spice_customizable: spiceCustomizable,
      imageFile,
    });

    if (ok && mode === 'create') {
      setName('');
      setCategory('');
      setDescription('');
      setPrice250g('');
      setPrice500g('');
      setPrice1kg('');
      setBadge('Made Fresh on Order');
      setSpiceCustomizable(true);
      clearSelectedFile();
    }
  }

  const activePreview = localPreviewUrl ?? initialProduct?.image_url ?? null;

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4">
      {validationError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
        >
          {validationError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${baseId}-name`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
          >
            {f.itemNameLabel}
          </label>
          <input
            id={`${baseId}-name`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={f.itemNamePlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${baseId}-category`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
          >
            {f.categoryLabel}
          </label>
          <input
            id={`${baseId}-category`}
            type="text"
            required
            list={datalistId}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={f.categoryPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
          />
          <datalist id={datalistId}>
            {categorySuggestions.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>
      </div>

      {/* Quick-Tap Canonical Category Pills */}
      <div>
        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-[#B8ADA0]">
          {f.quickTapCategories}
        </span>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_ADMIN_CATEGORIES.map((cat) => {
            const active = category.trim() === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0F0C0A]'
                    : 'border-[#D4AF37]/25 bg-[#0F0C0A] text-[#CFC4B4] hover:border-[#D4AF37]/55 hover:text-[#F7F2E9]'
                }`}
              >
                {translateCategory(cat, lang)}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor={`${baseId}-description`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
        >
          {f.descriptionLabel}
        </label>
        <textarea
          id={`${baseId}-description`}
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={f.descriptionPlaceholder}
          className="w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
        />
      </div>

      {/* Prices Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor={`${baseId}-p250`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
          >
            {f.price250gLabel}
          </label>
          <input
            id={`${baseId}-p250`}
            type="number"
            min="0"
            step="1"
            required
            inputMode="numeric"
            value={price250g}
            onChange={(e) => setPrice250g(e.target.value)}
            placeholder="349"
            className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${baseId}-p500`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
          >
            {f.price500gLabel}
          </label>
          <input
            id={`${baseId}-p500`}
            type="number"
            min="0"
            step="1"
            required
            inputMode="numeric"
            value={price500g}
            onChange={(e) => setPrice500g(e.target.value)}
            placeholder="679"
            className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${baseId}-p1kg`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
          >
            {f.price1kgLabel}
          </label>
          <input
            id={`${baseId}-p1kg`}
            type="number"
            min="0"
            step="1"
            required
            inputMode="numeric"
            value={price1kg}
            onChange={(e) => setPrice1kg(e.target.value)}
            placeholder="1299"
            className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>
      </div>

      {/* Highlight Badge & Spice Toggle */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div>
          <label
            htmlFor={`${baseId}-badge`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
          >
            {f.badgeLabel}
          </label>
          <input
            id={`${baseId}-badge`}
            type="text"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            placeholder={f.badgeDefault}
            className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>

        <label
          htmlFor={`${baseId}-spice`}
          className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9]"
        >
          <input
            id={`${baseId}-spice`}
            type="checkbox"
            checked={spiceCustomizable}
            onChange={(e) => setSpiceCustomizable(e.target.checked)}
            className="h-4 w-4 shrink-0 accent-[#D4AF37]"
          />
          <span>{f.allowSpiceLabel}</span>
        </label>
      </div>

      {/* Photo Upload Picker + Live Thumbnail Preview */}
      <div>
        <label
          htmlFor={`${baseId}-photo`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
        >
          {mode === 'edit' ? f.replacePhotoLabel : f.photoLabel}
        </label>
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[#D4AF37]/30 bg-[#0F0C0A] p-4 sm:flex-row sm:items-center">
          {activePreview ? (
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[#D4AF37]/30 bg-[#181310]">
              <Image
                src={activePreview}
                alt="Product thumbnail preview"
                fill
                sizes="96px"
                unoptimized={
                  activePreview.startsWith('blob:') ||
                  !isSupabaseStorageHost(activePreview)
                }
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/20 bg-[#181310] text-[#D4AF37]/70">
              <ImagePlus className="h-6 w-6" />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <input
              ref={fileInputRef}
              id={`${baseId}-photo`}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-xs text-[#CFC4B4] file:mr-3 file:min-h-[38px] file:cursor-pointer file:rounded-lg file:border file:border-[#D4AF37]/35 file:bg-[#181310] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#F3D578] hover:file:border-[#D4AF37]"
            />
            {imageFile ? (
              <div className="flex items-center justify-between gap-2 text-xs text-[#B8ADA0]">
                <span className="truncate">
                  {f.selectedLabel} {imageFile.name}
                </span>
                <button
                  type="button"
                  onClick={clearSelectedFile}
                  className="inline-flex shrink-0 items-center gap-1 text-red-300 hover:text-red-200"
                >
                  <X className="h-3.5 w-3.5" />
                  {f.removePhoto}
                </button>
              </div>
            ) : (
              <p className="text-xs text-[#9C9184]">{f.photoHelper}</p>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-5 py-2.5 text-sm font-semibold text-[#CFC4B4] transition-colors hover:border-[#D4AF37]/55 hover:text-[#F7F2E9] disabled:opacity-60"
          >
            {f.cancel}
          </button>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-2.5 text-sm font-semibold text-[#0F0C0A] transition-colors hover:bg-[#E2BF4E] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {submitting ? f.saving : f.save}
        </button>
      </div>
    </form>
  );
}
