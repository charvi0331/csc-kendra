import { ArrowUpRight, CalendarClock } from 'lucide-react';
import type { AnnouncementCategory, AnnouncementItem } from '../types';

interface AnnouncementsBoardProps {
  announcements: AnnouncementItem[];
  loading: boolean;
  onApplyForAlert: (title: string) => void;
}

const ALERT_LABELS: Record<AnnouncementCategory, string> = {
  'online-jobs': 'Online Jobs',
  'govt-notice': 'Govt Notice',
  scholarship: 'Scholarship',
  'admit-card': 'Admit Card',
};

export function AnnouncementsBoard({
  announcements,
  loading,
  onApplyForAlert,
}: AnnouncementsBoardProps) {
  return (
    <section id="job-alerts" className="py-14 lg:py-20 bg-canvas border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Active Online Job &amp; Government Alerts
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Latest recruitment cycles, scholarship deadlines, and document notices handled at Charvi Cyber Center.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 animate-pulse"
              >
                <div className="h-3 w-32 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-12 w-full bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-brand">
                      {ALERT_LABELS[item.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.deadline}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onApplyForAlert(item.title)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-hover hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>Book Form Filling at Shop</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
