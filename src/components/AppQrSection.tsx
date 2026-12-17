import { Check, Copy, Download, ExternalLink, Printer } from 'lucide-react';
import { useState } from 'react';
import { SHOP_APP_URL } from '../data/catalog';
import { QrCodeImage } from './QrCodeImage';

interface AppQrSectionProps {
  onOpenPoster: () => void;
}

export function AppQrSection({ onOpenPoster }: AppQrSectionProps) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_APP_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section id="app-qr" className="py-14 lg:py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-canvas border border-slate-200 rounded-xl p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Left: Info & direct download actions */}
          <div className="space-y-4 max-w-xl">
            <div className="text-xs font-medium text-brand">
              Mobile Access · Counter QR Code
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Scan or Download the Charvi Cyber Center QR Code
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Download the shop QR code below to print for your service counter or share on WhatsApp. Customers can scan it directly to check required documents, calculate print bills, and track their tokens.
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-600 break-all">
              <span className="font-medium text-slate-800 shrink-0">Portal URL:</span>
              <a
                href={SHOP_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-brand hover:underline"
              >
                <span>{SHOP_APP_URL}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download="charvi-cyber-center-qr.png"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download QR Code (PNG)</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-slate-800 text-sm font-medium border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy App Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenPoster}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-slate-800 text-sm font-medium border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Counter Poster</span>
              </button>
            </div>
          </div>

          {/* Right: Direct scannable QR card */}
          <div className="shrink-0 bg-white border-2 border-slate-900 rounded-xl p-5 text-center space-y-2.5">
            <QrCodeImage
              value={SHOP_APP_URL}
              size={200}
              onDataUrlReady={setQrDataUrl}
              alt="Downloadable QR code for Charvi Cyber Center"
            />
            <div className="font-display text-sm font-bold text-slate-900">
              Charvi Cyber Center
            </div>
            <div className="text-xs text-slate-500">
              Scan to Open Shop Portal
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
