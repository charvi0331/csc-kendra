import type { User } from 'firebase/auth';
import {
  Check,
  Eye,
  EyeOff,
  Plus,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { CATEGORY_LABELS, STATUS_META } from '../data/catalog';
import {
  adminDeleteRequest,
  adminUpdateRequest,
  createAnnouncement,
  createCustomService,
  deleteAnnouncement,
  deleteCustomService,
  fetchAllAnnouncementsAdmin,
  subscribeAllRequestsAdmin,
  toggleAnnouncementActive,
} from '../services/firestoreService';
import type {
  AnnouncementCategory,
  AnnouncementItem,
  RequestStatus,
  ServiceCategory,
  ServiceItem,
  ServiceRequest,
} from '../types';

interface AdminDashboardProps {
  user: User;
  customServices: ServiceItem[];
  onRefreshCatalog: () => Promise<void>;
  onRefreshAnnouncements: () => Promise<void>;
  onViewReceipt: (req: ServiceRequest) => void;
}

export function AdminDashboard({
  user,
  customServices,
  onRefreshCatalog,
  onRefreshAnnouncements,
  onViewReceipt,
}: AdminDashboardProps) {
  const [sectionTab, setSectionTab] = useState<'queue' | 'alerts' | 'services'>('queue');
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<RequestStatus>('submitted');
  const [editFee, setEditFee] = useState<number>(0);
  const [editRemarks, setEditRemarks] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Announcements state
  const [adminAnnouncements, setAdminAnnouncements] = useState<AnnouncementItem[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState<AnnouncementCategory>('online-jobs');
  const [annDeadline, setAnnDeadline] = useState('');
  const [annDescription, setAnnDescription] = useState('');
  const [postingAnn, setPostingAnn] = useState(false);

  // Custom Service state
  const [svcTitle, setSvcTitle] = useState('');
  const [svcCategory, setSvcCategory] = useState<ServiceCategory>('govt-banking');
  const [svcFee, setSvcFee] = useState(100);
  const [svcTurnaround, setSvcTurnaround] = useState('Same day');
  const [svcDescription, setSvcDescription] = useState('');
  const [svcDocs, setSvcDocs] = useState('Aadhaar Card, Passport Photo');
  const [postingSvc, setPostingSvc] = useState(false);

  useEffect(() => {
    setLoadingQueue(true);
    const unsub = subscribeAllRequestsAdmin(
      (items) => {
        setRequests(items);
        setLoadingQueue(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoadingQueue(false);
      },
    );
    return unsub;
  }, []);

  const loadAdminAnnouncements = async () => {
    try {
      const items = await fetchAllAnnouncementsAdmin();
      setAdminAnnouncements(items);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load alerts.');
    }
  };

  useEffect(() => {
    if (sectionTab === 'alerts') {
      void loadAdminAnnouncements();
    }
  }, [sectionTab]);

  const stats = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) =>
      ['submitted', 'verification', 'processing'].includes(r.status),
    ).length;
    const ready = requests.filter((r) => r.status === 'ready').length;
    const completed = requests.filter((r) => r.status === 'completed').length;
    return { total, pending, ready, completed };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return requests.filter((r) => {
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchSearch =
        !q ||
        r.tokenCode.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerPhone.toLowerCase().includes(q) ||
        r.serviceTitle.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [requests, statusFilter, searchTerm]);

  const startEdit = (req: ServiceRequest) => {
    setEditingId(req.id);
    setEditStatus(req.status);
    setEditFee(req.estimatedFee);
    setEditRemarks(req.adminRemarks);
  };

  const handleSaveRequest = async (reqId: string) => {
    setSavingId(reqId);
    setErrorMsg('');
    try {
      await adminUpdateRequest(reqId, {
        status: editStatus,
        adminRemarks: editRemarks,
        estimatedFee: editFee,
      });
      setEditingId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update request.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteRequest = async (reqId: string) => {
    setErrorMsg('');
    try {
      await adminDeleteRequest(reqId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete request.');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annDeadline.trim() || !annDescription.trim()) return;
    setPostingAnn(true);
    setErrorMsg('');
    try {
      await createAnnouncement({
        title: annTitle,
        category: annCategory,
        deadline: annDeadline,
        description: annDescription,
        createdBy: user.uid,
      });
      setAnnTitle('');
      setAnnDeadline('');
      setAnnDescription('');
      await Promise.all([loadAdminAnnouncements(), onRefreshAnnouncements()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish alert.');
    } finally {
      setPostingAnn(false);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcTitle.trim() || !svcDescription.trim()) return;
    setPostingSvc(true);
    setErrorMsg('');
    try {
      await createCustomService({
        title: svcTitle,
        category: svcCategory,
        fee: svcFee,
        turnaround: svcTurnaround,
        description: svcDescription,
        requiredDocs: svcDocs.split(',').map((s) => s.trim()),
      });
      setSvcTitle('');
      setSvcDescription('');
      await onRefreshCatalog();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add custom service.');
    } finally {
      setPostingSvc(false);
    }
  };

  return (
    <section className="py-10 bg-canvas border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Requests', value: stats.total },
            { label: 'Active / In Progress', value: stats.pending },
            { label: 'Ready for Pickup', value: stats.ready },
            { label: 'Completed Orders', value: stats.completed },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-1"
            >
              <div className="text-xs text-slate-500">{kpi.label}</div>
              <div className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Sub-navigation */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-200/70 rounded-xl w-fit">
          {[
            { id: 'queue', label: 'Customer Service Queue' },
            { id: 'alerts', label: 'Manage Job Alerts' },
            { id: 'services', label: 'Add Custom Services' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionTab(tab.id as 'queue' | 'alerts' | 'services')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sectionTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        {/* Tab 1: Customer Service Queue */}
        {sectionTab === 'queue' && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  ['all', 'submitted', 'verification', 'processing', 'ready', 'completed', 'cancelled'] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors capitalize cursor-pointer ${
                      statusFilter === st
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st === 'all' ? 'All' : STATUS_META[st].label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search token, name, phone..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-brand"
                />
              </div>
            </div>

            {loadingQueue ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
                Loading incoming customer orders...
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
                No matching customer requests in this filter.
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                {filteredRequests.map((req) => {
                  const isEditing = editingId === req.id;
                  const meta = STATUS_META[req.status];

                  return (
                    <div key={req.id} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono tabular-nums font-bold text-brand">
                              {req.tokenCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-slate-900">{req.customerName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{req.customerPhone}</span>
                            <span aria-hidden="true">·</span>
                            <span>{CATEGORY_LABELS[req.category]}</span>
                          </div>
                          <h4 className="font-display text-base font-semibold text-slate-900">
                            {req.serviceTitle}
                          </h4>
                          {req.notes && (
                            <p className="text-xs text-slate-600">Customer Notes: {req.notes}</p>
                          )}
                          {req.adminRemarks && !isEditing && (
                            <p className="text-xs text-brand-ink">
                              Counter Remarks: {req.adminRemarks}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <span className={`text-xs font-semibold ${meta.colorClass}`}>
                            {meta.label}
                          </span>
                          <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
                            &#8377;{req.estimatedFee}
                          </span>

                          {!isEditing && (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(req)}
                                className="px-3 py-1.5 text-xs font-medium text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
                              >
                                Update Status
                              </button>
                              <button
                                type="button"
                                onClick={() => onViewReceipt(req)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                <span>Receipt</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRequest(req.id)}
                                aria-label="Delete request"
                                className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {isEditing && (
                        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                          <div className="md:col-span-3 space-y-1">
                            <label className="block text-xs font-medium text-slate-700">
                              Status
                            </label>
                            <select
                              value={editStatus}
                              onChange={(e) => setEditStatus(e.target.value as RequestStatus)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                            >
                              {Object.entries(STATUS_META).map(([key, val]) => (
                                <option key={key} value={key}>
                                  {val.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="md:col-span-2 space-y-1">
                            <label className="block text-xs font-medium text-slate-700">
                              Final Fee (&#8377;)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={50000}
                              value={editFee}
                              onChange={(e) => setEditFee(Number(e.target.value))}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono tabular-nums text-xs text-slate-900"
                            />
                          </div>

                          <div className="md:col-span-5 space-y-1">
                            <label className="block text-xs font-medium text-slate-700">
                              Counter Remarks (visible to customer)
                            </label>
                            <input
                              type="text"
                              maxLength={500}
                              value={editRemarks}
                              onChange={(e) => setEditRemarks(e.target.value)}
                              placeholder="e.g., Application filed, acknowledgment ready for pickup."
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                            />
                          </div>

                          <div className="md:col-span-2 flex items-center gap-2">
                            <button
                              type="button"
                              disabled={savingId === req.id}
                              onClick={() => handleSaveRequest(req.id)}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 bg-emerald-700 text-white text-xs font-medium rounded-lg hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Manage Job Alerts */}
        {sectionTab === 'alerts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateAnnouncement}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="font-display text-base font-semibold text-slate-900">
                Publish New Job or Govt Alert
              </h3>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">Alert Title</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={140}
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g., SSC CGL 2026 Online Form Started"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">Category</label>
                  <select
                    value={annCategory}
                    onChange={(e) => setAnnCategory(e.target.value as AnnouncementCategory)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="online-jobs">Online Jobs</option>
                    <option value="govt-notice">Govt Notice</option>
                    <option value="scholarship">Scholarship</option>
                    <option value="admit-card">Admit Card</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">Last Date</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={annDeadline}
                    onChange={(e) => setAnnDeadline(e.target.value)}
                    placeholder="e.g., 30 Jan 2027"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Summary &amp; Documents Required
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={500}
                  value={annDescription}
                  onChange={(e) => setAnnDescription(e.target.value)}
                  placeholder="Bring Aadhaar, 10th/12th marksheet, photo & signature..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={postingAnn}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand text-white text-sm font-medium rounded-lg hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{postingAnn ? 'Publishing...' : 'Publish Alert'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {adminAnnouncements.length === 0 ? (
                <div className="p-8 text-sm text-slate-600 text-center">
                  No custom alerts published yet. Default evergreen notices are shown to visitors until you publish one.
                </div>
              ) : (
                adminAnnouncements.map((ann) => (
                  <div key={ann.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500">
                        {ann.category} · Deadline: {ann.deadline} ·{' '}
                        <span className={ann.isActive ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                          {ann.isActive ? 'Visible' : 'Hidden'}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900">{ann.title}</h4>
                      <p className="text-xs text-slate-600">{ann.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          await toggleAnnouncementActive(ann.id, !ann.isActive);
                          await Promise.all([loadAdminAnnouncements(), onRefreshAnnouncements()]);
                        }}
                        aria-label={ann.isActive ? 'Hide alert' : 'Show alert'}
                        className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        {ann.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteAnnouncement(ann.id);
                          await Promise.all([loadAdminAnnouncements(), onRefreshAnnouncements()]);
                        }}
                        aria-label="Delete alert"
                        className="p-2 border border-slate-200 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Custom Shop Services */}
        {sectionTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateService}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="font-display text-base font-semibold text-slate-900">
                Add Custom Service to Storefront
              </h3>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">Service Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={svcTitle}
                  onChange={(e) => setSvcTitle(e.target.value)}
                  placeholder="e.g., Driving Licence Learner Apply"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">Category</label>
                  <select
                    value={svcCategory}
                    onChange={(e) => setSvcCategory(e.target.value as ServiceCategory)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">Fee (&#8377;)</label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    value={svcFee}
                    onChange={(e) => setSvcFee(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono tabular-nums text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">Turnaround Time</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={svcTurnaround}
                  onChange={(e) => setSvcTurnaround(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">Description</label>
                <textarea
                  rows={2}
                  required
                  minLength={5}
                  maxLength={400}
                  value={svcDescription}
                  onChange={(e) => setSvcDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Required Documents (comma separated)
                </label>
                <input
                  type="text"
                  required
                  value={svcDocs}
                  onChange={(e) => setSvcDocs(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={postingSvc}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand text-white text-sm font-medium rounded-lg hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{postingSvc ? 'Saving...' : 'Add Service'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {customServices.length === 0 ? (
                <div className="p-8 text-sm text-slate-600 text-center">
                  All 18 core shop services are active on the storefront. Add extra regional or seasonal services here anytime.
                </div>
              ) : (
                customServices.map((svc) => (
                  <div key={svc.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500">
                        {CATEGORY_LABELS[svc.category]} · {svc.turnaround} ·{' '}
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          &#8377;{svc.fee}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900">{svc.title}</h4>
                      <p className="text-xs text-slate-600">{svc.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCustomService(svc.id);
                        await onRefreshCatalog();
                      }}
                      aria-label="Delete custom service"
                      className="p-2 border border-slate-200 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
