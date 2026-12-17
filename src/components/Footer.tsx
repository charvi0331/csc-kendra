import { Check, Copy, Download, ExternalLink, QrCode } from 'lucide-react';
import { useState } from 'react';
import { SHOP_APP_URL } from '../data/catalog';
import { QrCodeImage } from './QrCodeImage';

export type ThemePalette = 'teal' | 'saffron' | 'indigo' | 'crimson';

interface FooterProps {
  palette: ThemePalette;
  onChangePalette: (palette: ThemePalette) => void;
  onOpenQr: () => void;
}

const PALETTES: Array<{ id: ThemePalette; label: string; dotClass: string }> = [
  { id: 'teal', label: 'Emerald Teal', dotClass: 'bg-teal-700' },
  { id: 'saffron', label: 'Saffron', dotClass: 'bg-amber-700' },
  { id: 'indigo', label: 'Royal Indigo', dotClass: 'bg-indigo-700' },
  { id: 'crimson', label: 'Crimson', dotClass: 'bg-rose-700' },
];

export function Footer({ palette, onChangePalette, onOpenQr }: FooterProps) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_APP_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <footer className="bg-footer text-slate-300 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="flex items-start gap-4 max-w-lg">
          <button
            type="button"
            onClick={onOpenQr}
            title="Click to enlarge, download, or print QR code"
            className="shrink-0 p-1.5 bg-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
          >
            <QrCodeImage
              value={SHOP_APP_URL}
              size={76}
              onDataUrlReady={setQrDataUrl}
              alt="Scan to open Charvi Cyber Center"
            />
          </button>

          <div className="space-y-2 min-w-0">
            <div className="font-display text-lg font-bold text-white">
              Charvi Cyber Center
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Printing, scanning, PAN &amp; Aadhaar updates, income/caste certificates, voter ID, and online exam applications.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <a
                href={SHOP_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-slate-200 hover:text-white underline underline-offset-4 break-all"
              >
                <span>Open App Link</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-slate-200 border border-slate-700 rounded hover:border-slate-500 hover:text-white cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download="charvi-cyber-center-qr.png"
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-slate-200 border border-slate-700 rounded hover:border-slate-500 hover:text-white"
                >
                  <Download className="w-3 h-3" aria-hidden="true" />
                  <span>Download QR</span>
                </a>
              )}
              <button
                type="button"
                onClick={onOpenQr}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-slate-200 border border-slate-700 rounded hover:border-slate-500 hover:text-white cursor-pointer"
              >
                <QrCode className="w-3 h-3" aria-hidden="true" />
                <span>Print QR</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm">
          <a href="#services" className="hover:text-white transition-colors">
            Services
          </a>
          <a href="#print-calculator" className="hover:text-white transition-colors">
            Print Calculator
          </a>
          <a href="#job-alerts" className="hover:text-white transition-colors">
            Job Alerts
          </a>
          <a href="#portal" className="hover:text-white transition-colors">
            Track Orders
          </a>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Shop Color:</span>
            {PALETTES.map((p) => {
              const active = palette === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onChangePalette(p.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'border-white bg-white/10 text-white font-medium'
                      : 'border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-sm ${p.dotClass}`} aria-hidden="true" />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
          <div className="text-xs text-slate-400">
            Mon–Sat · 9:00 AM – 8:30 PM · charvicyber2026@gmail.com
          </div>
        </div>
      </div>
    </footer>
  );
}
