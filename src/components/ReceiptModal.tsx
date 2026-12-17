import { Printer, X } from 'lucide-react';
import { CATEGORY_LABELS, SHOP_APP_URL, STATUS_META } from '../data/catalog';
import type { ServiceRequest } from '../types';
import { QrCodeImage } from './QrCodeImage';

interface ReceiptModalProps {
  request: ServiceRequest | null;
  onClose: () => void;
}

export function ReceiptModal({ request, onClose }: ReceiptModalProps) {
  if (!request) return null;

  const formattedDate = request.createdAt
    ? request.createdAt.toDate().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Just now';

  const statusMeta = STATUS_META[request.status];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between print:hidden">
          <h2 id="receipt-title" className="font-display text-base font-bold text-slate-900">
            Service Token Receipt
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between border-b border-dashed border-slate-300 pb-4">
            <div>
              <div className="font-display text-lg font-bold text-slate-900">
                Charvi Cyber Center
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Printing · Scanning · Govt Services · Online Jobs
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Token ID</div>
              <div className="font-mono tabular-nums text-base font-bold text-brand">
                {request.tokenCode}
              </div>
            </div>
          </div>

          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Customer Name</dt>
              <dd className="font-medium text-slate-900 text-right">{request.customerName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Phone</dt>
              <dd className="font-mono tabular-nums text-slate-900 text-right">
                {request.customerPhone}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Service</dt>
              <dd className="font-medium text-slate-900 text-right">{request.serviceTitle}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Category</dt>
              <dd className="text-slate-700 text-right">{CATEGORY_LABELS[request.category]}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Status</dt>
              <dd className={`font-semibold text-right ${statusMeta.colorClass}`}>
                {statusMeta.label}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Booked On</dt>
              <dd className="font-mono tabular-nums text-xs text-slate-700 text-right">
                {formattedDate}
              </dd>
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-between gap-4 items-baseline">
              <dt className="font-semibold text-slate-900">Estimated / Final Fee</dt>
              <dd className="font-mono tabular-nums text-xl font-bold text-slate-900">
                &#8377;{request.estimatedFee}
              </dd>
            </div>
          </dl>

          {request.notes && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">Customer Notes: </span>
              {request.notes}
            </div>
          )}

          {request.adminRemarks && (
            <div className="bg-brand-soft border border-brand-border rounded-lg p-3 text-xs text-brand-ink">
              <span className="font-semibold">Shop Counter Remarks: </span>
              {request.adminRemarks}
            </div>
          )}

          <div className="pt-3 border-t border-dashed border-slate-300 flex items-center justify-between gap-4">
            <div className="text-xs text-slate-500 break-all space-y-1">
              <div className="font-medium text-slate-700">Scan or visit to track online:</div>
              <a
                href={SHOP_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-brand hover:underline"
              >
                {SHOP_APP_URL}
              </a>
            </div>
            <div className="shrink-0 p-1 border border-slate-200 rounded-lg bg-white">
              <QrCodeImage value={SHOP_APP_URL} size={64} alt="QR code to track receipt online" />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
