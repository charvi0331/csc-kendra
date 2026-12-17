import type { User } from 'firebase/auth';
import { Check, CheckCircle2, ClipboardCheck, Loader2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CATEGORY_LABELS } from '../data/catalog';
import {
  createServiceRequest,
  ensureUserProfile,
  getUserProfilePhone,
} from '../services/firestoreService';
import type { ServiceItem } from '../types';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  services: ServiceItem[];
  initialService: ServiceItem | null;
  initialNotes?: string;
  initialFeeOverride?: number | null;
  onSuccess: (tokenCode: string) => void;
}

export function BookingModal({
  isOpen,
  onClose,
  user,
  onSignIn,
  services,
  initialService,
  initialNotes = '',
  initialFeeOverride = null,
  onSuccess,
}: BookingModalProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialService?.id || services[0]?.id || '',
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdToken, setCreatedToken] = useState<string | null>(null);

  const selectedService =
    services.find((s) => s.id === selectedServiceId) || initialService || services[0];

  const effectiveFee =
    initialFeeOverride !== null && initialService?.id === selectedService?.id
      ? initialFeeOverride
      : selectedService?.fee ?? 0;

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setCreatedToken(null);
    setCheckedDocs({});
    if (initialService) {
      setSelectedServiceId(initialService.id);
    } else if (services.length > 0 && !selectedServiceId) {
      setSelectedServiceId(services[0].id);
    }
    setNotes(initialNotes);
  }, [isOpen, initialService, initialNotes, services]);

  useEffect(() => {
    if (!isOpen || !user) return;
    setCustomerName((prev) => prev || user.displayName || '');
    void getUserProfilePhone(user.uid)
      .then((savedPhone) => {
        if (savedPhone) setCustomerPhone((prev) => prev || savedPhone);
      })
      .catch(() => {
        // Non-blocking profile phone prefill
      });
  }, [isOpen, user]);

  if (!isOpen || !selectedService) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSigningIn(true);
    try {
      await onSignIn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in could not be completed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      setErrorMsg('Please sign in with Google first to submit your service token.');
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.replace(/[^\d+\-\s]/g, '').trim();
    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number for pickup updates.');
      return;
    }

    setSubmitting(true);
    try {
      await ensureUserProfile(user, cleanPhone);
      const tokenCode = await createServiceRequest({
        customerUid: user.uid,
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerEmail: user.email || 'customer@charvicyber.in',
        serviceId: selectedService.id,
        serviceTitle: selectedService.title,
        category: selectedService.category,
        estimatedFee: effectiveFee,
        notes,
      });
      setCreatedToken(tokenCode);
      onSuccess(tokenCode);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not save your request. Please verify details and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden my-8">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="booking-modal-title" className="font-display text-lg font-bold text-slate-900">
              {createdToken ? 'Service Token Generated' : 'Request Service / Generate Token'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Charvi Cyber Center · Counter &amp; Online Desk
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {createdToken ? (
          <div className="p-6 sm:p-8 space-y-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-slate-600">
                Your service request has been logged for{' '}
                <strong className="text-slate-900">{selectedService.title}</strong>.
              </p>
              <div className="inline-block bg-slate-50 border border-slate-200 rounded-lg px-6 py-3 mt-2">
                <div className="text-xs text-slate-500">Your Tracking Token</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-brand mt-1">
                  {createdToken}
                </div>
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto pt-2">
                Show this token code at the Charvi Cyber Center counter or track live progress anytime in the Track Orders section below.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="#portal"
                onClick={onClose}
                className="px-5 py-2.5 bg-brand text-white text-sm font-medium rounded-lg hover:bg-brand-hover transition-colors"
              >
                Track My Order
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            {/* Service selector */}
            <div className="space-y-1.5">
              <label htmlFor="modal-service" className="block text-xs font-medium text-slate-700">
                Select Service
              </label>
              <select
                id="modal-service"
                value={selectedService.id}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-brand"
              >
                {services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.title} (&#8377;{svc.fee})
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
                <span>
                  {CATEGORY_LABELS[selectedService.category]} · {selectedService.turnaround}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  Estimated Fee: &#8377;{effectiveFee}
                </span>
              </div>
            </div>

            {/* Required documents checklist */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <ClipboardCheck className="w-4 h-4 text-brand" aria-hidden="true" />
                <span>Document Readiness Checklist (tick what you have ready)</span>
              </div>
              <div className="space-y-1.5">
                {selectedService.requiredDocs.map((docName, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedDocs[idx])}
                      onChange={(e) =>
                        setCheckedDocs((prev) => ({ ...prev, [idx]: e.target.checked }))
                      }
                      className="mt-0.5 rounded border-slate-300 text-brand focus:ring-brand"
                    />
                    <span>{docName}</span>
                  </label>
                ))}
              </div>
            </div>

            {!user ? (
              <div className="border border-slate-200 rounded-lg p-5 bg-white text-center space-y-3">
                <p className="text-sm font-medium text-slate-900">
                  Sign in with Google to submit &amp; track your application
                </p>
                <p className="text-xs text-slate-600">
                  Your requests stay private to your account so you can view status updates and print receipts anytime.
                </p>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Continue with Google</span>
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="cust-name"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Applicant Full Name
                    </label>
                    <input
                      id="cust-name"
                      type="text"
                      required
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., Rahul Sharma"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-brand"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="cust-phone"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Mobile / WhatsApp Number
                    </label>
                    <input
                      id="cust-phone"
                      type="tel"
                      required
                      maxLength={20}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cust-notes"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Details / Print Specifications / Exam Name (Optional)
                  </label>
                  <textarea
                    id="cust-notes"
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mention paper count, certificate purpose, exam name, or preferred pickup time..."
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-brand"
                  />
                </div>
              </>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800"
              >
                {errorMsg}
              </div>
            )}

            {user && (
              <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>Submit &amp; Generate Token</span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
