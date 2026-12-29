import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  FileDown,
  Loader2,
  PlusSquare,
  Share,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner';
}

async function copyTextReliable(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for iframe/Safari restrictions
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function PWAInstallButton({
  variant = 'header',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isIOSSafari, install } =
    usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [copiedAppLink, setCopiedAppLink] = useState(false);
  const [inIframe, setInIframe] = useState(false);
  const [isAIStudioPreview, setIsAIStudioPreview] = useState(false);
  const [fileBusy, setFileBusy] = useState(false);
  const [fileFeedback, setFileFeedback] = useState<string | null>(null);

  useEffect(() => {
    try {
      setInIframe(window.self !== window.top);
    } catch {
      setInIframe(true);
    }
    const host = window.location.hostname;
    setIsAIStudioPreview(
      host.startsWith('ais-dev-') || host.startsWith('ais-pre-')
    );
  }, []);

  useEffect(() => {
    if (!showModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showModal]);

  // Hide automatically once running as an installed standalone iOS/PWA app
  if (isInstalled) {
    return null;
  }

  const currentAppUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/` : '/';

  const handleNativeInstall = async () => {
    const accepted = await install();
    if (accepted) {
      setShowModal(false);
    }
  };

  const handleCopyAppUrl = async () => {
    const ok = await copyTextReliable(currentAppUrl);
    if (ok) {
      setCopiedAppLink(true);
      setTimeout(() => setCopiedAppLink(false), 2400);
    }
  };

  const handleGetOfflineFile = async (preferShare: boolean) => {
    setFileBusy(true);
    setFileFeedback(null);
    try {
      const res = await fetch('/forze-ain-offline.html');
      if (!res.ok) throw new Error('File fetch failed');
      const blob = await res.blob();
      const file = new File([blob], 'forze-ain-offline.html', {
        type: 'text/html;charset=utf-8',
      });

      if (
        preferShare &&
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            title: 'ফরজে আইন (FORZE AIN) — অফলাইন অ্যাপ',
            text: 'ফরজে আইন কোর্সের ২৭টি ক্লাস ও ২৭০টি MCQ-সহ সম্পূর্ণ অফলাইন ফাইল।',
            files: [file],
          });
          setFileFeedback('ফাইল শেয়ার / সেভ প্যানেল খোলা হয়েছে।');
          return;
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === 'AbortError') {
            return;
          }
          // Fall through to Blob download below
        }
      }

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'forze-ain-offline.html';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);

      setFileFeedback(
        'ডাউনলোড শুরু হয়েছে। iPhone প্রিভিউতে ফাইল সেভ না হলে কম্পিউটারে Google AI Studio খুলে প্রজেক্ট ডাউনলোড বা Deploy করুন।'
      );
    } catch {
      setFileFeedback(
        'এই প্রিভিউ উইন্ডো থেকে ব্রাউজার ডাউনলোড আটকে দিয়েছে। অনুগ্রহ করে কম্পিউটারে Google AI Studio খুলে ডাউনলোড বা Deploy করুন।'
      );
    } finally {
      setFileBusy(false);
    }
  };

  const modalContent =
    showModal && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F1B15]/45 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowModal(false)}
          >
            <div
              className="w-full max-w-lg max-h-[85vh] overflow-y-auto clay-white p-5 sm:p-6 space-y-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#1A232D]/[0.08] pb-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#543B94]">
                    অফলাইন ফাইল ও iOS / Android অ্যাপ
                  </p>
                  <h3
                    id="ios-install-title"
                    className="font-editorial text-lg font-bold text-[#1A232D]"
                  >
                    ‘ফরজে আইন’ — ডাউনলোড ও ইনস্টল
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="বন্ধ করুন"
                  className="clay-pill p-2 rounded-full text-[#4E5B69] hover:text-[#1A232D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Offline Single File Download / Save to Files */}
              <div className="clay-peach rounded-[20px] p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#8C4920]">
                    একক অফলাইন ফাইল (forze-ain-offline.html · ৩.৮ এমবি)
                  </p>
                  <p className="text-xs text-[#6B4B34] leading-relaxed">
                    পুরো ২৭টি ক্লাস ও ২৭০টি MCQ এই একটি ফাইলেই আছে। নিচের বাটন
                    থেকে সরাসরি ফাইলটি সেভ বা শেয়ার করুন।
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    disabled={fileBusy}
                    onClick={() => handleGetOfflineFile(false)}
                    className="clay-btn-dark flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-full cursor-pointer disabled:opacity-60"
                  >
                    {fileBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileDown className="w-4 h-4" />
                    )}
                    ফাইল ডাউনলোড করুন
                  </button>

                  <button
                    type="button"
                    disabled={fileBusy}
                    onClick={() => handleGetOfflineFile(true)}
                    className="clay-pill inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-full text-[#1D5B49] cursor-pointer disabled:opacity-60"
                  >
                    <Share2 className="w-4 h-4" />
                    ফাইল শেয়ার / Save to Files
                  </button>
                </div>

                {fileFeedback && (
                  <p className="text-xs text-[#704623] bg-white/75 rounded-2xl p-2.5 leading-relaxed">
                    {fileFeedback}
                  </p>
                )}
              </div>

              {/* Accurate notice when running on AI Studio authenticated preview */}
              {(inIframe || isAIStudioPreview) && (
                <div className="clay-yellow rounded-[20px] p-3.5 space-y-1.5">
                  <p className="text-xs text-[#5B4B19] leading-relaxed">
                    <strong>iPhone হোম স্ক্রিন অ্যাপের জন্য:</strong> AI Studio
                    প্রিভিউ লিংক লগইন ছাড়া চলে না। সবার iPhone-এ স্বাধীন অ্যাপ
                    হিসেবে চালাতে কম্পিউটারে AI Studio খুলে{' '}
                    <strong>Deploy</strong> করুন অথবা ডাউনলোড করা{' '}
                    <span className="font-mono">forze-ain-offline.html</span>{' '}
                    ফাইলটির নাম <span className="font-mono">index.html</span>{' '}
                    করে <span className="font-mono">app.netlify.com/drop</span>
                    -এ আপলোড করুন।
                  </p>
                </div>
              )}

              {/* Native 1-Tap Install on Android / Chromium Desktop */}
              {isInstallable && (
                <div className="clay-mint rounded-[20px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#1A232D]">
                      এক ক্লিকে অ্যাপ ইনস্টল করুন
                    </p>
                    <p className="text-xs text-[#2F6A48]">
                      সরাসরি হোম স্ক্রিনে ইনস্টল হবে এবং অফলাইনে চলবে।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNativeInstall}
                    className="clay-btn-dark inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    ইনস্টল করুন
                  </button>
                </div>
              )}

              {/* Step-by-step iPhone Safari Install */}
              <div className="clay-sky rounded-[20px] p-4 space-y-2.5">
                <p className="text-xs font-bold text-[#285686]">
                  পাবলিশ করার পর iPhone Safari থেকে ইনস্টলের ধাপ
                </p>

                {isIOS && !isIOSSafari && (
                  <div className="rounded-2xl bg-white/75 p-2.5 text-xs text-[#5B4B19]">
                    পাবলিক লিংকটি আপনার iPhone-এর <strong>Safari</strong>{' '}
                    ব্রাউজারে খুলুন।
                  </div>
                )}

                <ol className="space-y-2 text-xs text-[#2E435A]">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full clay-tile text-[#285686] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      ১
                    </span>
                    <span className="leading-relaxed">
                      পাবলিক লিংকটি iPhone-এর{' '}
                      <strong className="text-[#1A232D]">Safari</strong>-তে
                      খুলুন।
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full clay-tile text-[#285686] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      ২
                    </span>
                    <span className="leading-relaxed">
                      নিচের{' '}
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/85 text-[#1A232D] text-xs align-middle shadow-xs">
                        <Share className="w-3 h-3 text-[#285686]" />
                        Share
                      </span>{' '}
                      →{' '}
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/85 text-[#1A232D] text-xs align-middle shadow-xs">
                        <PlusSquare className="w-3 h-3 text-[#285686]" />
                        Add to Home Screen
                      </span>{' '}
                      → <strong className="text-[#1A232D]">Add</strong> চাপুন।
                    </span>
                  </li>
                </ol>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-[#1A232D]/[0.08]">
                <button
                  type="button"
                  onClick={handleCopyAppUrl}
                  className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full text-[#1A232D] cursor-pointer"
                >
                  {copiedAppLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      লিংক কপি হয়েছে
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#4E5B69]" />
                      লিংক কপি করুন
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="clay-pill px-4 py-2 text-xs font-semibold rounded-full text-[#4E5B69] cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full text-[#1D5B49] whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="ডাউনলোড ও অ্যাপ ইনস্টল"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">ফাইল ও অ্যাপ</span>
          <span className="sm:hidden">অ্যাপ</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="clay-pill inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-full text-[#1D5B49] cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#1D5B49]" />
          অফলাইন ফাইল ও অ্যাপ
        </button>
      )}

      {modalContent}
    </>
  );
}
