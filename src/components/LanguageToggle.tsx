'use client';

import { useLanguage } from '@/lib/i18n';

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex min-h-[40px] shrink-0 items-center rounded-xl border border-[#D4AF37]/35 bg-[#181310] p-0.5 text-xs font-semibold"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`min-h-[34px] rounded-[10px] px-2.5 py-1 transition-colors ${
          lang === 'en'
            ? 'bg-[#D4AF37] text-[#0F0C0A]'
            : 'text-[#CFC4B4] hover:text-[#F7F2E9]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('te')}
        aria-pressed={lang === 'te'}
        className={`min-h-[34px] rounded-[10px] px-2.5 py-1 transition-colors ${
          lang === 'te'
            ? 'bg-[#D4AF37] text-[#0F0C0A]'
            : 'text-[#CFC4B4] hover:text-[#F7F2E9]'
        }`}
      >
        తెలుగు
      </button>
    </div>
  );
}
