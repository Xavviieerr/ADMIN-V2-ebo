'use client';

import { useLocale } from '@/contexts/LocaleContext';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Globe2 } from 'lucide-react';
import clsx from 'clsx';

type LocaleSwitcherVariant = 'default' | 'login';

/**
 * Locale Switcher Component
 *
 * Allows users to switch between English and Urhobo translations.
 * `default` matches the topbar pill; `login` is a slightly larger,
 * self-contained control for the sign-in screen.
 */
export function LocaleSwitcher({
  variant = 'default',
}: {
  variant?: LocaleSwitcherVariant;
}) {
  const { locale, setLocale } = useLocale();
  const isLogin = variant === 'login';
  const currentLabel = locale === 'en' ? 'English' : 'Urhobo';
  const compactLabel = locale === 'en' ? 'ENG' : 'URH';
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleLanguageToggle = (lang: 'en' | 'urh') => {
    setLocale(lang);
    setIsDropdownOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        aria-label="Change language"
        aria-haspopup="menu"
        aria-expanded={isDropdownOpen}
        className={clsx(
          'flex items-center gap-1.5 md:gap-2 rounded-full font-medium transition-all',
          isLogin
            ? 'border border-white/15 bg-[#181920]/95 px-3.5 py-2 text-xs text-white shadow-lg backdrop-blur-md hover:border-[#F5DEB3]/40 hover:bg-[#23232a]'
            : 'bg-white/10 px-2 py-1.5 text-[10px] text-[#f5f5f5] hover:bg-white/20 sm:text-xs md:px-3',
        )}
      >
        {isLogin && (
          <Globe2 className="h-3.5 w-3.5 text-[#F5DEB3]" aria-hidden="true" />
        )}
        {isLogin ? currentLabel : compactLabel}
        <svg
          className={`w-2.5 h-2.5 md:w-3 md:h-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>

      {isDropdownOpen && (
        <div
          className={clsx(
            'absolute right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-[#23232a] bg-[#191919] shadow-lg',
            isLogin ? 'min-w-[150px]' : 'min-w-[120px]',
          )}
          role="menu"
        >
          <button
            type="button"
            onClick={() => handleLanguageToggle("urh")}
            role="menuitem"
            className={clsx(
              "flex w-full items-center gap-2 px-3 py-2 text-[10px] font-medium transition-all sm:text-xs",
              locale === "urh"
                ? "bg-[#23232a] text-[#ffe6b0]"
                : "text-[#f5f5f5] hover:bg-[#23232a] hover:text-[#ffe6b0]"
            )}
          >
            <Image
              src="/urhobo.png"
              alt="Urhobo"
              width={14}
              height={14}
              className="object-contain"
            />
            {isLogin ? 'Urhobo' : 'URH'}
          </button>
          <button
            type="button"
            onClick={() => handleLanguageToggle("en")}
            role="menuitem"
            className={clsx(
              "flex w-full items-center gap-2 px-3 py-2 text-[10px] font-medium transition-all sm:text-xs",
              locale === "en"
                ? "bg-[#23232a] text-[#ffe6b0]"
                : "text-[#f5f5f5] hover:bg-[#23232a] hover:text-[#ffe6b0]"
            )}
          >
            <Image
              src="/uk-flag.png"
              alt="UK flag"
              width={14}
              height={14}
              className="object-contain rounded-sm"
            />
            {isLogin ? 'English' : 'ENG'}
          </button>
        </div>
      )}
    </div>
  );
}
