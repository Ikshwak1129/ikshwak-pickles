'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Session } from '@supabase/supabase-js';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LogOut,
  PlusCircle,
  Search,
  X,
} from 'lucide-react';
import type { Product } from '@/types/product';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  DEFAULT_ADMIN_CATEGORIES,
  uploadProductImage,
} from '@/lib/admin-helpers';
import { translateCategory, useLanguage } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { AdminLoginCard } from '@/components/admin/AdminLoginCard';
import {
  AdminProductForm,
  type ProductFormSubmitData,
} from '@/components/admin/AdminProductForm';
import { AdminProductCard } from '@/components/admin/AdminProductCard';

interface FeedbackBanner {
  type: 'success' | 'error';
  message: string;
}

export default function AdminPage() {
  const { lang, t } = useLanguage();
  const a = t.admin;

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(
    Boolean(isSupabaseConfigured && supabase)
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  const [createOpenMobile, setCreateOpenMobile] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let mounted = true;
    const client = supabase;

    async function initAuth() {
      const { data, error } = await client.auth.getSession();
      if (!mounted) return;
      if (error) {
        setFeedback({ type: 'error', message: error.message });
      }
      setSession(data.session);
      setAuthLoading(false);
    }

    void initAuth();

    const { data: authListener } = client.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession);
        setAuthLoading(false);
        if (!nextSession) {
          setProducts([]);
          setProductsLoading(true);
          setEditingId(null);
        }
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session || !supabase) {
      return;
    }

    let cancelled = false;
    const client = supabase;

    async function fetchProducts() {
      const { data, error } = await client
        .from('products')
        .select('*')
        .order('created_at', { ascending: true });

      if (cancelled) return;

      if (error) {
        setFeedback({ type: 'error', message: error.message });
      } else {
        setProducts((data as Product[]) ?? []);
      }
      setProductsLoading(false);
    }

    void fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [session]);

  const categorySuggestions = useMemo(() => {
    const merged: string[] = [...DEFAULT_ADMIN_CATEGORIES];
    for (const product of products) {
      const cat = product.category?.trim();
      if (cat && !merged.includes(cat)) {
        merged.push(cat);
      }
    }
    return merged;
  }, [products]);

  const filterCategories = useMemo(() => {
    const distinct: string[] = [];
    for (const product of products) {
      const cat = product.category?.trim();
      if (cat && !distinct.includes(cat)) {
        distinct.push(cat);
      }
    }
    return ['All', ...distinct];
  }, [products]);

  const effectiveCategory = filterCategories.includes(activeCategory)
    ? activeCategory
    : 'All';

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        effectiveCategory === 'All' ||
        product.category?.trim() === effectiveCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        (product.badge?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [products, effectiveCategory, searchQuery]);

  async function handleSignOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setFeedback({ type: 'error', message: error.message });
    } else {
      setFeedback(null);
    }
  }

  async function handleCreateProduct(
    formData: ProductFormSubmitData
  ): Promise<boolean> {
    if (!supabase) return false;

    setCreating(true);
    setFeedback(null);

    try {
      let imageUrl: string | null = null;
      if (formData.imageFile) {
        imageUrl = await uploadProductImage(formData.imageFile, formData.name);
      }

      const { data, error } = await supabase
        .from('products')
        .insert({
          name: formData.name,
          category: formData.category,
          description: formData.description,
          price_250g: formData.price_250g,
          price_500g: formData.price_500g,
          price_1kg: formData.price_1kg,
          badge: formData.badge,
          spice_customizable: formData.spice_customizable,
          in_stock: true,
          image_url: imageUrl,
        })
        .select('*')
        .single();

      if (error) {
        setFeedback({ type: 'error', message: error.message });
        return false;
      }

      if (data) {
        setProducts((prev) => [...prev, data as Product]);
      }

      setFeedback({
        type: 'success',
        message: `${a.feedbackAdded} "${formData.name}"`,
      });
      setCreateOpenMobile(false);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to create product.';
      setFeedback({ type: 'error', message });
      return false;
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStock(product: Product) {
    if (!supabase) return;

    const previousInStock = product.in_stock;
    const nextInStock = !previousInStock;

    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, in_stock: nextInStock } : item
      )
    );

    const { error } = await supabase
      .from('products')
      .update({ in_stock: nextInStock })
      .eq('id', product.id);

    if (error) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, in_stock: previousInStock } : item
        )
      );
      setFeedback({
        type: 'error',
        message: `${product.name}: ${error.message}`,
      });
      return;
    }

    setFeedback({
      type: 'success',
      message: `${a.feedbackStockPrefix} "${product.name}" — ${
        nextInStock ? a.availableFresh : a.soldOut
      }`,
    });
  }

  async function handleSaveEdit(
    product: Product,
    formData: ProductFormSubmitData
  ): Promise<boolean> {
    if (!supabase) return false;

    setSavingEdit(true);
    setFeedback(null);

    try {
      let nextImageUrl = product.image_url;
      if (formData.imageFile) {
        nextImageUrl = await uploadProductImage(
          formData.imageFile,
          formData.name
        );
      }

      const { data, error } = await supabase
        .from('products')
        .update({
          name: formData.name,
          category: formData.category,
          description: formData.description,
          price_250g: formData.price_250g,
          price_500g: formData.price_500g,
          price_1kg: formData.price_1kg,
          badge: formData.badge,
          spice_customizable: formData.spice_customizable,
          image_url: nextImageUrl,
        })
        .eq('id', product.id)
        .select('*')
        .single();

      if (error) {
        setFeedback({ type: 'error', message: error.message });
        return false;
      }

      if (data) {
        const updated = data as Product;
        setProducts((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      }

      setEditingId(null);
      setFeedback({
        type: 'success',
        message: `${a.feedbackUpdated} "${formData.name}"`,
      });
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update product.';
      setFeedback({ type: 'error', message });
      return false;
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteProduct(product: Product) {
    if (!supabase) return;

    setDeletingId(product.id);
    setFeedback(null);

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id);

    if (error) {
      setFeedback({
        type: 'error',
        message: `${product.name}: ${error.message}`,
      });
      setDeletingId(null);
      return;
    }

    setProducts((prev) => prev.filter((item) => item.id !== product.id));
    if (editingId === product.id) {
      setEditingId(null);
    }
    setDeletingId(null);
    setFeedback({
      type: 'success',
      message: `${a.feedbackDeleted} "${product.name}"`,
    });
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F0C0A] px-4 text-[#F7F2E9]">
        <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#181310] px-6 py-5 text-sm text-[#CFC4B4]">
          {a.checkingSession}
        </div>
      </div>
    );
  }

  if (!session) {
    return <AdminLoginCard isConfigured={isSupabaseConfigured} />;
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0F0C0A] text-[#F7F2E9]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#0F0C0A]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3 py-3 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#181310] px-2.5 py-2 text-xs font-semibold text-[#D4AF37] transition-colors hover:border-[#D4AF37] hover:text-[#F3D578] sm:px-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{a.storefrontLink}</span>
            </Link>
            <div className="min-w-0">
              <h1 className="truncate font-serif text-base font-bold text-[#F7F2E9] sm:text-xl">
                {a.portalTitle}
              </h1>
              <p className="truncate text-[11px] text-[#B8ADA0] sm:text-xs">
                {session.user.email ?? a.authenticatedOwner}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <LanguageToggle />
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#181310] px-3 py-2 text-xs font-semibold text-[#F7F2E9] transition-colors hover:border-red-500/50 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">{a.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Feedback Banner */}
        {feedback ? (
          <div
            role="status"
            className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                : 'border-red-500/40 bg-red-950/60 text-red-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss message"
              className="shrink-0 rounded-lg p-1 text-current/80 hover:text-current"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* 2. Create — Add New Variety & Category Form */}
        <section className="rounded-2xl border border-[#D4AF37]/25 bg-[#181310] p-4 sm:p-6">
          {/* Mobile Collapsible Trigger */}
          <button
            type="button"
            onClick={() => setCreateOpenMobile((prev) => !prev)}
            aria-expanded={createOpenMobile}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left lg:hidden"
          >
            <span className="flex items-center gap-2.5 font-serif text-lg font-semibold text-[#F7F2E9]">
              <PlusCircle className="h-5 w-5 text-[#D4AF37]" />
              {a.addNewVariety}
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/25 bg-[#0F0C0A] text-[#D4AF37]">
              {createOpenMobile ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </button>

          {/* Desktop Heading */}
          <div className="hidden items-center justify-between lg:flex">
            <div className="flex items-center gap-2.5">
              <PlusCircle className="h-5 w-5 text-[#D4AF37]" />
              <h2 className="font-serif text-xl font-semibold text-[#F7F2E9] sm:text-2xl">
                {a.addNewVariety}
              </h2>
            </div>
            <span className="text-xs text-[#B8ADA0]">{a.newCategoryHint}</span>
          </div>

          <div
            className={`${
              createOpenMobile ? 'mt-5 block' : 'hidden'
            } lg:mt-5 lg:block`}
          >
            <AdminProductForm
              mode="create"
              categorySuggestions={categorySuggestions}
              submitting={creating}
              onSubmit={handleCreateProduct}
            />
          </div>
        </section>

        {/* 3. Read — Live Menu List with Search & Category Filter */}
        <section className="space-y-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#181310] p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#F7F2E9] sm:text-2xl">
                  {a.liveMenuHeading} ({filteredProducts.length})
                </h2>
                <p className="text-xs text-[#B8ADA0]">{a.liveMenuSubheading}</p>
              </div>

              {/* Search Input */}
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D4AF37]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={a.searchPlaceholder}
                  aria-label={a.searchPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] py-2 pr-9 pl-10 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#B8ADA0] hover:text-[#F7F2E9]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter menu by category"
              className="flex flex-wrap gap-2"
            >
              {filterCategories.map((category) => {
                const isActive = effectiveCategory === category;
                const label =
                  category === 'All'
                    ? t.storefront.categoryAll
                    : translateCategory(category, lang);
                return (
                  <button
                    key={category}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isActive
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0F0C0A]'
                        : 'border-[#D4AF37]/25 bg-[#0F0C0A] text-[#CFC4B4] hover:border-[#D4AF37]/55 hover:text-[#F7F2E9]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product List */}
          {productsLoading ? (
            <div className="space-y-4">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="h-44 animate-pulse rounded-2xl border border-[#D4AF37]/15 bg-[#181310]"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#181310] p-10 text-center">
              <p className="font-serif text-lg text-[#F7F2E9]">
                {products.length === 0 ? a.noProductsDb : a.noProductsMatch}
              </p>
              <p className="mt-1.5 text-sm text-[#B8ADA0]">
                {products.length === 0
                  ? a.noProductsDbHint
                  : a.noProductsMatchHint}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <AdminProductCard
                  key={product.id}
                  product={product}
                  categorySuggestions={categorySuggestions}
                  isEditing={editingId === product.id}
                  isSavingEdit={savingEdit}
                  isDeleting={deletingId === product.id}
                  onStartEdit={() => setEditingId(product.id)}
                  onCancelEdit={() => setEditingId(null)}
                  onSaveEdit={handleSaveEdit}
                  onToggleStock={handleToggleStock}
                  onDelete={handleDeleteProduct}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
