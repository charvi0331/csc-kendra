import { ArrowRight, FileCheck2 } from 'lucide-react';
import { useState } from 'react';

interface HeroSectionProps {
  onBookService: () => void;
}

export function HeroSection({ onBookService }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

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

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onBookService}
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Request a Service</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#services"
                className="inline-flex items-center px-4 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Browse Required Documents
              </a>
            </div>
          </div>

          {/* Right column: Full-height visual anchor */}
          <div className="lg:col-span-6">
            <div className="relative w-full h-64 sm:h-80 lg:h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imgError ? (
                <img
                  src="/src/assets/images/hero_cyber_center_1797505689508.jpg"
                  alt="Charvi Cyber Center modern digital service counter with laser printer, scanner, and document folders"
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
