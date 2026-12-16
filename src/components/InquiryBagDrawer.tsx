'use client';

import { useEffect } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { BagItem } from '@/types/product';
import { WHATSAPP_NUMBER } from '@/lib/supabase';
import { formatInr } from '@/components/ProductCard';
import {
  translatePackSize,
  translateSpiceLevel,
  useLanguage,
} from '@/lib/i18n';

interface InquiryBagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onClearBag: () => void;
}

export function InquiryBagDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onClearBag,
}: InquiryBagDrawerProps) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const pricedTotal = items.reduce((sum, item) => {
    if (item.unitPrice === null) return sum;
    return sum + item.unitPrice * item.quantity;
  }, 0);
  const hasBulkItems = items.some((item) => item.unitPrice === null);

  const formattedLines = items.map((item, idx) => {
    const spiceSuffix =
      item.product.spice_customizable && item.spice !== 'Classic'
        ? ` | Spice: ${item.spice}`
        : '';
    const linePrice =
      item.unitPrice !== null
        ? formatInr(item.unitPrice * item.quantity)
        : 'Custom Bulk Quote';
    return `${idx + 1}. ${item.product.name} (${item.size}${spiceSuffix}) x ${item.quantity} — ${linePrice}`;
  });

  const summaryFooter =
    pricedTotal > 0
      ? `\nEstimated Total (priced items): ${formatInr(pricedTotal)}${
          hasBulkItems ? ' + Bulk quote' : ''
        }`
      : hasBulkItems
        ? '\nPlease share a custom bulk quote for the items above.'
        : '';

  const whatsappMessage = [
    'Hello Ikshwak Pickles! I would like to place a fresh order:',
    '',
    ...formattedLines,
    summaryFooter,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappOrderUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const bag = t.storefront.bag;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={bag.title}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label={bag.title}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#D4AF37]/25 bg-[#14100D] text-[#F7F2E9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#D4AF37]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#F7F2E9]">
                {bag.title}
              </h2>
              <p className="text-xs text-[#B8ADA0]">
                {totalUnits === 0
                  ? bag.emptyShort
                  : `${totalUnits} ${
                      totalUnits === 1
                        ? bag.itemsReadySingular
                        : bag.itemsReadyPlural
                    }`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 ? (
              <button
                type="button"
                onClick={onClearBag}
                title={bag.clear}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D4AF37]/20 px-2.5 py-1.5 text-xs text-[#CFC4B4] transition-colors hover:border-red-500/40 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {bag.clear}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag drawer"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4AF37]/20 bg-[#181310] text-[#F7F2E9] transition-colors hover:border-[#D4AF37]/50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/25 bg-[#181310] text-[#D4AF37]/75">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-serif text-lg font-medium text-[#F7F2E9]">
                {bag.emptyTitle}
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#B8ADA0]">
                {bag.emptyDesc}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const linePrice =
                  item.unitPrice !== null
                    ? formatInr(item.unitPrice * item.quantity)
                    : t.storefront.customBulkQuote;

                return (
                  <li
                    key={item.key}
                    className="rounded-xl border border-[#D4AF37]/20 bg-[#181310] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-serif text-base font-semibold text-[#F7F2E9]">
                          {item.product.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#CFC4B4]">
                          <span className="rounded-md border border-[#D4AF37]/25 bg-[#120E0B] px-2 py-0.5 text-[#F3D578]">
                            {translatePackSize(item.size, lang)}
                          </span>
                          {item.product.spice_customizable ? (
                            <span className="rounded-md border border-[#D4AF37]/20 bg-[#120E0B] px-2 py-0.5">
                              {bag.spicePrefix}:{' '}
                              {translateSpiceLevel(item.spice, lang)}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <span className="shrink-0 font-serif text-base font-bold tabular-nums text-[#D4AF37]">
                        {linePrice}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#D4AF37]/10 pt-3">
                      <span className="text-xs tabular-nums text-[#B8ADA0]">
                        {item.unitPrice !== null
                          ? `${formatInr(item.unitPrice)} ${bag.eachLabel}`
                          : bag.bulkNoteShort}
                      </span>

                      <div className="inline-flex items-center rounded-lg border border-[#D4AF37]/25 bg-[#120E0B]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          className="flex h-9 w-9 items-center justify-center text-[#F7F2E9] transition-colors hover:text-[#D4AF37]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[2rem] text-center text-sm font-semibold text-[#F7F2E9]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Increase quantity of ${item.product.name}`}
                          className="flex h-9 w-9 items-center justify-center text-[#F7F2E9] transition-colors hover:text-[#D4AF37]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 ? (
          <div className="border-t border-[#D4AF37]/20 bg-[#120E0B] p-5">
            <div className="mb-4 space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#CFC4B4]">{bag.estimatedTotal}</span>
                <span className="font-serif text-2xl font-bold tabular-nums text-[#D4AF37]">
                  {pricedTotal > 0 ? formatInr(pricedTotal) : bag.customQuote}
                </span>
              </div>
              <p className="text-xs text-[#B8ADA0]">
                {hasBulkItems ? bag.bulkFooterNote : bag.standardFooterNote}
              </p>
            </div>

            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#0F0C0A] shadow-lg transition-colors hover:bg-[#E2BF4E]"
            >
              <MessageCircle className="h-4 w-4" />
              {bag.sendFullOrder}
            </a>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
