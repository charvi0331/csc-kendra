import { ArrowRight, Check, ClipboardCheck, Copy, ExternalLink, FileCheck2, QrCode } from 'lucide-react';
import { useState } from 'react';
import { SHOP_APP_URL } from '../data/catalog';

interface HeroSectionProps {
  onBookService: () => void;
  onOpenQr: () => void;
  onOpenDocGuide: () => void;
}

export function HeroSection({ onBookService, onOpenQr, onOpenDocGuide }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_APP_URL);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const highlights = [
    { metric: '18+', label: 'Digital & Govt Services' },
    { metric: '5 Min', label: 'Instant Print & Scan' },
    { metric: '100%', label: 'Document Pre-Check' },
    { metric: 'Live', label: 'Token Status Tracking' },
  ];

  return (
    <section id="top" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left column: Value proposition */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                <span>Digital Seva &amp; Document Desk</span>
                <span aria-hidden="true">·</span>
                <span>Open Mon–Sat, 9:00 AM – 8:30 PM</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
                All Printing, Govt Forms &amp; Certificate Work in One Trusted Desk.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Visit or book online at Charvi Cyber Center for laser printing, high-DPI scanning, PAN &amp; Aadhaar updates, income &amp; caste certificates, voter ID, and error-free online job applications.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onBookService}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Request a Service</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenDocGuide}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4 text-brand" aria-hidden="true" />
                  <span>Document Prep Guide</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 bg-canvas border border-slate-200 rounded-lg max-w-xl">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                    App Link:
                  </span>
                  <a
                    href={SHOP_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-brand hover:underline truncate"
                  >
                    <span className="truncate">{SHOP_APP_URL}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onOpenQr}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-brand bg-white border border-brand-border rounded-md hover:bg-brand-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>QR Code</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Full-height visual anchor */}
          <div className="lg:col-span-6">
            <div className="relative w-full h-64 sm:h-80 lg:h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imgError ? (
                <img
                  src="/src/assets/images/hero_charvi_desk_1797507354733.jpg"
                  alt="Charvi Cyber Center modern oak service desk with computer, multifunction printer, scanner, and indoor plants"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                  <FileCheck2 className="w-10 h-10 text-brand mb-3" />
                  <p className="font-display text-base font-semibold text-slate-900">
                    Charvi Cyber Center
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    Printing · Scanning · PAN &amp; Aadhaar · Certificates · Online Forms
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-column proof strip below the split */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                {item.metric}
              </div>
              <div className="text-sm text-slate-600">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
