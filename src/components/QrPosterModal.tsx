import { Check, Copy, Download, Printer, X } from 'lucide-react';
import { useState } from 'react';
import { SHOP_APP_URL } from '../data/catalog';
import { QrCodeImage } from './QrCodeImage';

interface QrPosterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QrPosterModal({ isOpen, onClose }: QrPosterModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-poster-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-xl overflow-hidden my-8">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between print:hidden">
          <h2 id="qr-poster-title" className="font-display text-base font-bold text-slate-900">
            Shop Counter QR Code
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Poster Area */}
        <div className="p-8 text-center space-y-5">
          <div className="space-y-1">
            <div className="font-display text-2xl font-bold text-slate-900">
              Charvi Cyber Center
            </div>
            <p className="text-xs text-slate-600">
              Printing · Scanning · PAN · Aadhaar · Certificates · Voter ID · Online Jobs
            </p>
          </div>

          <div className="inline-flex flex-col items-center p-4 bg-white border-2 border-slate-900 rounded-xl">
            <QrCodeImage
              value={SHOP_APP_URL}
              size={220}
              onDataUrlReady={setQrDataUrl}
              alt="Scan to open Charvi Cyber Center app"
            />
            <div className="mt-3 text-xs font-semibold text-brand">
              Scan with Phone Camera to Book &amp; Track
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-600 break-all bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              {SHOP_APP_URL}
            </div>
            <p className="text-xs text-slate-500">
              Print this QR standee for your shop counter or download it to share with customers on WhatsApp.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download="charvi-cyber-center-qr.png"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Poster</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
