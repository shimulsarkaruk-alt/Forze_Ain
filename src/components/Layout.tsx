import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Home,
  Layers,
  Maximize2,
  Minimize2,
  Search,
} from 'lucide-react';
import { AppRoute } from '../types/curriculum';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';
import { TouchFeatherTrail } from './TouchFeatherTrail';
import { useLearning } from '../context/LearningContext';
import { ALL_CLASSES } from '../data/classes';

interface LayoutProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppRoute['page'];
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'হোম', mobileLabel: 'হোম', icon: Home },
  { id: 'classes', label: 'সকল ক্লাস', mobileLabel: 'ক্লাসসমূহ', icon: BookOpen },
  { id: 'revision', label: 'রিভিশন ও নোটস', mobileLabel: 'রিভিশন', icon: Layers },
  { id: 'search', label: 'অনুসন্ধান', mobileLabel: 'খুঁজুন', icon: Search },
];

export function Layout({ route, onNavigate, children }: LayoutProps) {
  const { state } = useLearning();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  useEffect(() => {
    setCanFullscreen(
      typeof document !== 'undefined' &&
        Boolean(
          document.fullscreenEnabled ||
            (document as unknown as { webkitFullscreenEnabled?: boolean })
              .webkitFullscreenEnabled
        )
    );

    const handleChange = () => {
      const doc = document as unknown as {
        webkitFullscreenElement?: Element | null;
      };
      setIsFullscreen(Boolean(document.fullscreenElement || doc.webkitFullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      const doc = document as unknown as {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      const el = document.documentElement as unknown as {
        requestFullscreen?: () => Promise<void>;
        webkitRequestFullscreen?: () => Promise<void> | void;
      };

      if (document.fullscreenElement || doc.webkitFullscreenElement) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Browser/iframe may restrict programmatic fullscreen
    }
  };

  const handleContinueLearning = () => {
    const recentPublishedId = state.recentlyStudiedIds.find((id) => {
      const cls = ALL_CLASSES.find((c) => c.id === id);
      return cls?.isPublished;
    });

    if (recentPublishedId) {
      onNavigate({
        page: 'class-detail',
        classId: recentPublishedId,
        section: 'overview',
      });
      return;
    }

    const firstPublished = ALL_CLASSES.find((c) => c.isPublished);
    if (firstPublished) {
      onNavigate({
        page: 'class-detail',
        classId: firstPublished.id,
        section: 'overview',
      });
      return;
    }

    onNavigate({ page: 'classes', category: 'all' });
  };

  const isNavActive = (pageId: AppRoute['page']) => {
    if (pageId === 'classes' && route.page === 'class-detail') return true;
    return route.page === pageId;
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#1A232D]">
      {/* Top Navigation Bar — Strict 3-Zone Contract + iOS Safe Area */}
      <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] bg-[#F5F8FB]/82 backdrop-blur-xl border-b border-white/80 shadow-[0_6px_20px_-10px_rgba(32,48,68,0.14)]">
        <div className="w-full h-14 md:h-16 px-4 sm:px-6 lg:px-10 xl:px-12 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Mark (single-line, no subtitle badges) */}
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group cursor-pointer"
          >
            <span className="w-9 h-9 rounded-2xl clay-tile-mint flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
              <BrandMark className="w-5 h-5" />
            </span>
            <span className="font-editorial text-lg font-bold tracking-wide text-[#1A232D]">
              ফরজে আইন
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Text Nav Links (Desktop) */}
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'classes') {
                      onNavigate({ page: 'classes', category: 'all' });
                    } else if (item.id === 'revision') {
                      onNavigate({ page: 'revision', tab: 'quick-sheets' });
                    } else if (item.id === 'search') {
                      onNavigate({ page: 'search' });
                    } else {
                      onNavigate({ page: 'home' });
                    }
                  }}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'text-[#1D5B49] font-semibold'
                      : 'text-[#4E5B69] hover:text-[#1A232D]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[21px] h-[3px] rounded-t-full bg-[#1D5B49]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Fullscreen + Install + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {canFullscreen && (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'ফুল স্ক্রিন বন্ধ করুন' : 'ফুল স্ক্রিন চালু করুন'}
                title={isFullscreen ? 'ফুল স্ক্রিন বন্ধ করুন' : 'ফুল স্ক্রিন চালু করুন'}
                className="clay-pill inline-flex items-center justify-center w-9 h-9 rounded-full text-[#1D5B49] shrink-0 cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={handleContinueLearning}
              className="clay-btn-dark px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
            >
              পড়া চালিয়ে যান
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Viewport */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-5 pb-24 md:pt-7 md:pb-16">
        {children}
      </main>

      {/* Quiet Editorial Footer (Desktop & above bottom bar on mobile) */}
      <footer className="border-t border-white/75 bg-[#E6ECF2]/70 backdrop-blur-sm pb-20 md:pb-8 pt-7">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#4E5B69]">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-sm font-bold text-[#1D5B49]">ফরজে আইন</span>
            <span aria-hidden="true">·</span>
            <span className="font-latin-display tracking-widest uppercase text-[#543B94] font-semibold">
              FORZE AIN
            </span>
          </div>
          <p className="text-[#4E5B69]">
            ২৭টি কাঠামোবদ্ধ অধ্যায় ভিত্তিক ইসলামিক শিক্ষা ও মূল্যায়ন প্ল্যাটফর্ম
          </p>
        </div>
      </footer>

      {/* Offline Status Toast */}
      <OfflineIndicator />

      {/* Three-color translucent touch & scroll plume animation */}
      <TouchFeatherTrail />

      {/* Mobile Bottom Navigation Bar — Soft Frosted Floating Dock */}
      <nav
        aria-label="মোবাইল নেভিগেশন"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#F7FAFC]/90 backdrop-blur-xl border-t border-white/90 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-10px_rgba(32,48,68,0.16)]"
      >
        <div className="h-15 max-w-md mx-auto grid grid-cols-4 items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'classes') {
                    onNavigate({ page: 'classes', category: 'all' });
                  } else if (item.id === 'revision') {
                    onNavigate({ page: 'revision', tab: 'quick-sheets' });
                  } else if (item.id === 'search') {
                    onNavigate({ page: 'search' });
                  } else {
                    onNavigate({ page: 'home' });
                  }
                }}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 min-h-[44px] rounded-2xl transition-all cursor-pointer ${
                  active
                    ? 'clay-tile-sky text-[#1D5B49]'
                    : 'text-[#697685] hover:text-[#1A232D]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[11px] font-semibold whitespace-nowrap leading-none">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
