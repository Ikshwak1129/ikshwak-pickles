'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ChefHat,
  Flame,
  Lock,
  MapPin,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import type { BagItem, PackSize, Product, SpiceLevel } from '@/types/product';
import {
  DISPLAY_PHONE,
  FALLBACK_PRODUCTS,
  WHATSAPP_NUMBER,
  isSupabaseConfigured,
  supabase,
} from '@/lib/supabase';
import { translateCategory, useLanguage } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ProductCard } from '@/components/ProductCard';
import { InquiryBagDrawer } from '@/components/InquiryBagDrawer';

export default function HomePage() {
  const { lang, t } = useLanguage();
  const [logoSrc, setLogoSrc] = useState<'/logo.png' | '/logo.svg'>('/logo.png');
  const [products, setProducts] = useState<Product[]>(
    isSupabaseConfigured ? [] : FALLBACK_PRODUCTS
  );
  const [loadingMenu, setLoadingMenu] = useState<boolean>(isSupabaseConfigured);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let cancelled = false;

    async function fetchProducts() {
      const client = supabase;
      if (!client) return;

      const { data, error } = await client
        .from('products')
        .select('*')
        .order('created_at', { ascending: true });

      if (cancelled) return;

      if (error || !data) {
        setProducts(FALLBACK_PRODUCTS);
      } else {
        setProducts(data as Product[]);
      }
      setLoadingMenu(false);
    }

    void fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const distinct: string[] = [];
    for (const item of products) {
      const cat = item.category?.trim();
      if (cat && !distinct.includes(cat)) {
        distinct.push(cat);
      }
    }
    return ['All', ...distinct];
  }, [products]);

  const effectiveCategory = categories.includes(activeCategory)
    ? activeCategory
    : 'All';

  const filteredProducts = useMemo(() => {
    if (effectiveCategory === 'All') return products;
    return products.filter(
      (product) => product.category?.trim() === effectiveCategory
    );
  }, [products, effectiveCategory]);

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  function handleAddToBag(
    product: Product,
    size: PackSize,
    spice: SpiceLevel | 'Classic',
    unitPrice: number | null
  ) {
    const key = `${product.id}__${size}__${spice}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, product, size, spice, unitPrice, quantity: 1 }];
    });
    setBagOpen(true);
  }

  function handleUpdateQuantity(key: string, delta: number) {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const directWhatsAppUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello Ikshwak Pickles! I'd like to inquire about ordering fresh homemade pickles."
  )}`;

  const s = t.storefront;
  const pillars = [
    {
      title: s.pillars.madeFreshTitle,
      description: s.pillars.madeFreshDesc,
      icon: ChefHat,
    },
    {
      title: s.pillars.customSpiceTitle,
      description: s.pillars.customSpiceDesc,
      icon: Flame,
    },
    {
      title: s.pillars.zeroPreservativesTitle,
      description: s.pillars.zeroPreservativesDesc,
      icon: ShieldCheck,
    },
    {
      title: s.pillars.hygieneTitle,
      description: s.pillars.hygieneDesc,
      icon: PackageCheck,
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0F0C0A] text-[#F7F2E9] selection:bg-[#D4AF37]/30 selection:text-[#F7F2E9]">
      {/* 1. Sticky Glassmorphism Header */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#0F0C0A]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/40 bg-[#181310] sm:h-10 sm:w-10">
              <Image
                src={logoSrc}
                alt="Ikshwak Pickles logo"
                width={40}
                height={40}
                unoptimized
                onError={() => {
                  if (logoSrc !== '/logo.svg') {
                    setLogoSrc('/logo.svg');
                  }
                }}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <span className="block truncate font-serif text-base font-bold tracking-[0.08em] text-[#F7F2E9] sm:text-xl sm:tracking-[0.12em]">
                {s.brandTitle}
              </span>
              <span className="block truncate text-[10px] font-medium text-[#D4AF37]/90 sm:text-[11px]">
                {s.brandSubtitle}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[#CFC4B4] lg:flex"
          >
            <a href="#menu" className="transition-colors hover:text-[#D4AF37]">
              {s.navMenu}
            </a>
            <a href="#promise" className="transition-colors hover:text-[#D4AF37]">
              {s.navPromise}
            </a>
            <a href="#contact" className="transition-colors hover:text-[#D4AF37]">
              {s.navContact}
            </a>
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageToggle />

            <Link
              href="/admin"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#181310] px-2.5 py-2 text-xs font-medium text-[#CFC4B4] transition-colors hover:border-[#D4AF37]/55 hover:text-[#F7F2E9] sm:px-3"
            >
              <Lock className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="hidden md:inline">{s.admin}</span>
            </Link>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={s.inquiryBag}
              className="relative inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#181310] px-2.5 py-2 text-xs font-semibold text-[#F7F2E9] transition-colors hover:border-[#D4AF37] sm:gap-2 sm:px-3"
            >
              <ShoppingBag className="h-4 w-4 text-[#D4AF37]" />
              <span className="hidden md:inline">{s.inquiryBag}</span>
              <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#D4AF37] px-1.5 py-0.5 text-[11px] font-bold text-[#0F0C0A]">
                {totalBagCount}
              </span>
            </button>

            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.orderOnWhatsapp}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#D4AF37] px-2.5 py-2 text-xs font-semibold text-[#0F0C0A] transition-colors hover:bg-[#E2BF4E] sm:px-3.5"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden xl:inline">{s.whatsappShort}</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Editorial Hero Section */}
        <section className="relative overflow-hidden border-b border-[#D4AF37]/15 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.14),_rgba(15,12,10,1)_68%)]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#181310]/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F3D578]">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                {s.heroPill}
              </div>

              <h1 className="mt-6 font-serif text-[2.5rem] font-bold leading-[1.12] tracking-tight text-[#F7F2E9] sm:text-5xl lg:text-6xl">
                {s.heroHeadlineStart}{' '}
                <span className="text-[#D4AF37] italic">
                  {s.heroHeadlineAccent}
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#CFC4B4] sm:text-lg">
                {s.heroDescription}
              </p>

              {/* Highlight Badges */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/25 bg-[#181310] px-3.5 py-1.5 text-xs font-medium text-[#F7F2E9]">
                  <Flame className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {s.badgeSpice}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/25 bg-[#181310] px-3.5 py-1.5 text-xs font-medium text-[#F7F2E9]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {s.badgePreservatives}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/25 bg-[#181310] px-3.5 py-1.5 text-xs font-medium text-[#F7F2E9]">
                  <PackageCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {s.badgeBulk}
                </span>
              </div>

              {/* Hero CTAs */}
              <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <a
                  href="#menu"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#0F0C0A] shadow-[0_8px_24px_rgba(212,175,55,0.22)] transition-colors hover:bg-[#E2BF4E]"
                >
                  {s.exploreMenuCta}
                  <ArrowDown className="h-4 w-4" />
                </a>

                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#181310] px-6 py-3 text-sm font-semibold text-[#F7F2E9] transition-colors hover:border-[#D4AF37] hover:bg-[#221B16]"
                >
                  <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
                  {s.chatWhatsappCta} ({DISPLAY_PHONE})
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Live Menu & Dynamic Category Filtering */}
        <section id="menu" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                {s.menuEyebrow}
              </p>
              <h2 className="mt-2 font-serif text-[2rem] font-semibold leading-tight tracking-tight text-[#F7F2E9] sm:text-4xl">
                {s.menuHeading}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#CFC4B4] sm:text-base">
                {s.menuSubheading}
              </p>
            </div>

            {/* Dynamic Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Product categories"
              className="flex flex-wrap gap-2"
            >
              {categories.map((category) => {
                const isActive = effectiveCategory === category;
                const label =
                  category === 'All'
                    ? s.categoryAll
                    : translateCategory(category, lang);
                return (
                  <button
                    key={category}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition-all sm:text-sm ${
                      isActive
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0F0C0A]'
                        : 'border-[#D4AF37]/25 bg-[#181310] text-[#CFC4B4] hover:border-[#D4AF37]/55 hover:text-[#F7F2E9]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {loadingMenu ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="h-[460px] animate-pulse rounded-2xl border border-[#D4AF37]/15 bg-[#181310]"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#D4AF37]/20 bg-[#181310] p-10 text-center">
              <p className="font-serif text-xl text-[#F7F2E9]">
                {s.emptyCategoryTitle}
              </p>
              <p className="mt-2 text-sm text-[#B8ADA0]">
                {s.emptyCategoryDesc}
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToBag={handleAddToBag}
                />
              ))}
            </div>
          )}
        </section>

        {/* 4. Quality Pillars */}
        <section
          id="promise"
          className="border-y border-[#D4AF37]/15 bg-[#130F0C]"
        >
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                {s.promiseEyebrow}
              </p>
              <h2 className="mt-2 font-serif text-[2rem] font-semibold leading-tight tracking-tight text-[#F7F2E9] sm:text-4xl">
                {s.promiseHeading}
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-[#D4AF37]/20 bg-[#181310] p-6"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#0F0C0A] text-[#D4AF37]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-lg font-semibold text-[#F7F2E9]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#CFC4B4]">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 5. Footer */}
      <footer id="contact" className="bg-[#0F0C0A]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center">
          <div>
            <p className="font-serif text-2xl font-bold tracking-[0.12em] text-[#F7F2E9]">
              {s.brandTitle}
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-[#CFC4B4]">
              <MapPin className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              {s.footerLocation}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#0F0C0A] transition-colors hover:bg-[#E2BF4E]"
            >
              <MessageCircle className="h-4 w-4" />
              {s.footerWhatsappOrder} ({DISPLAY_PHONE})
            </a>
          </div>
        </div>
        <div className="border-t border-[#D4AF37]/15 py-5 text-center text-xs text-[#9C9184]">
          {s.footerCopyright}
        </div>
      </footer>

      {/* Slide-Over Multi-Item Inquiry Bag Drawer */}
      <InquiryBagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onClearBag={() => setBagItems([])}
      />
    </div>
  );
}
