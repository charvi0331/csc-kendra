import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  FileSearch,
  LogOut,
  PackageCheck,
  Receipt,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORY_LABELS, STATUS_META } from '../data/catalog';
import {
  cancelCustomerRequest,
  subscribeCustomerRequests,
} from '../services/firestoreService';
import type { RequestStatus, ServiceRequest } from '../types';

interface CustomerPortalProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onBookService: () => void;
  onViewReceipt: (req: ServiceRequest) => void;
  activeTab: 'customer' | 'admin';
  onTabChange: (tab: 'customer' | 'admin') => void;
}

const STATUS_ICONS: Record<RequestStatus, typeof Clock> = {
  submitted: Clock,
  verification: FileSearch,
  processing: Clock,
  ready: PackageCheck,
  completed: CheckCircle2,
  cancelled: XCircle,
};

export function CustomerPortal({
  authReady,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  onBookService,
  onViewReceipt,
  activeTab,
  onTabChange,
}: CustomerPortalProps) {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) {
      setRequests([]);
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const unsubscribe = subscribeCustomerRequests(
      user.uid,
      (items) => {
        setRequests(items);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [authReady, user]);

  const handleCancel = async (requestId: string) => {
    setCancellingId(requestId);
    setErrorMsg('');
    try {
      await cancelCustomerRequest(requestId);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to cancel this request right now.',
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section id="portal" className="py-14 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header & Workspace Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Customer Portal &amp; Order Tracking
            </h2>
            <p className="text-sm text-slate-600">
              Track your PAN, Aadhaar, certificate, print, and online job applications with live token status.
            </p>
          </div>

          {user && (
            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && (
                <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => onTabChange('customer')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      activeTab === 'customer'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    My Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => onTabChange('admin')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      activeTab === 'admin'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Shop Admin Desk
                  </button>
                </div>
              )}

              <div className="text-xs text-slate-600">
                Signed in as <span className="font-medium text-slate-900">{user.email}</span>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Unauthenticated State */}
        {!authReady ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
            Checking your session...
          </div>
        ) : !user ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Sign in to View Your Tokens &amp; Receipts
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sign in with your Google account to submit new print or government service applications, check live counter progress, or access the Shop Admin Desk.
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-3 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : activeTab === 'customer' ? (
          <div className="space-y-6">
            {errorMsg && (
              <div
                role="alert"
                className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800"
              >
                {errorMsg}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="border border-slate-200 rounded-xl p-6 space-y-3 animate-pulse"
                  >
                    <div className="h-4 w-28 bg-slate-200 rounded" />
                    <div className="h-5 w-2/3 bg-slate-200 rounded" />
                    <div className="h-10 w-full bg-slate-100 rounded" />
                  </div>
                ))}
              </div>
            ) : requests.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center space-y-4">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  No service requests yet
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  When you book printing, PAN/Aadhaar work, certificates, or online exam forms, your tracking tokens and printable receipts appear here.
                </p>
                <button
                  type="button"
                  onClick={onBookService}
                  className="px-5 py-2.5 bg-brand text-white text-sm font-medium rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
                >
                  Book Your First Service
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {requests.map((req) => {
                  const statusInfo = STATUS_META[req.status];
                  const StatusIcon = STATUS_ICONS[req.status];
                  const createdLabel = req.createdAt
                    ? req.createdAt.toDate().toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Just now';

                  return (
                    <article
                      key={req.id}
                      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono tabular-nums font-semibold text-slate-900">
                              {req.tokenCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{CATEGORY_LABELS[req.category]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{createdLabel}</span>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusInfo.colorClass}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{statusInfo.label}</span>
                          </span>
                        </div>

                        <h3 className="font-display text-lg font-semibold text-slate-900">
                          {req.serviceTitle}
                        </h3>

                        <p className="text-xs text-slate-600">{statusInfo.description}</p>

                        {req.notes && (
                          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                            <span className="font-medium text-slate-800">Your Note: </span>
                            {req.notes}
                          </div>
                        )}

                        {req.adminRemarks && (
                          <div className="text-xs text-brand-ink bg-brand-soft border border-brand-border rounded-lg p-3">
                            <span className="font-semibold">Shop Update: </span>
                            {req.adminRemarks}
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="font-mono tabular-nums text-base font-bold text-slate-900">
                          &#8377;{req.estimatedFee}
                        </div>

                        <div className="flex items-center gap-2">
                          {req.status === 'submitted' && (
                            <button
                              type="button"
                              disabled={cancellingId === req.id}
                              onClick={() => handleCancel(req.id)}
                              className="px-3 py-1.5 text-xs font-medium text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              {cancellingId === req.id ? 'Cancelling...' : 'Cancel'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onViewReceipt(req)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
