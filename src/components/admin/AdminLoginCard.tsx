'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';

interface AdminLoginCardProps {
  isConfigured: boolean;
}

export function AdminLoginCard({ isConfigured }: AdminLoginCardProps) {
  const { t } = useLanguage();
  const a = t.admin;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setErrorMsg(a.supabaseMissingNotice);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrorMsg(error.message);
    }
    setSubmitting(false);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F0C0A] px-4 py-10 text-[#F7F2E9]">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#D4AF37] transition-colors hover:text-[#F3D578]"
          >
            <ArrowLeft className="h-4 w-4" />
            {a.backToStorefront}
          </Link>
          <LanguageToggle />
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#181310] p-6 shadow-[0_18px_48px_rgba(0,0,0,0.55)] sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0F0C0A] text-[#D4AF37]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#F7F2E9]">
                {a.loginTitle}
              </h1>
              <p className="text-xs text-[#B8ADA0]">{a.loginSubtitle}</p>
            </div>
          </div>

          {!isConfigured ? (
            <div className="mt-6 rounded-xl border border-amber-500/35 bg-amber-950/50 p-4 text-sm text-amber-200">
              {a.supabaseMissingNotice}
            </div>
          ) : null}

          {errorMsg ? (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
            >
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
              >
                {a.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@ikshwakpickles.com"
                className="min-h-[46px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] px-3.5 py-2.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CFC4B4]"
              >
                {a.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={a.passwordPlaceholder}
                  className="min-h-[46px] w-full rounded-xl border border-[#D4AF37]/25 bg-[#0F0C0A] py-2.5 pr-12 pl-3.5 text-sm text-[#F7F2E9] placeholder:text-[#7E7469] focus:border-[#D4AF37] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-1 flex w-10 items-center justify-center text-[#B8ADA0] transition-colors hover:text-[#D4AF37]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#0F0C0A] transition-colors hover:bg-[#E2BF4E] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? a.signingIn : a.signIn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
