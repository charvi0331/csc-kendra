import { Check, ChevronDown, ChevronUp, ClipboardCheck, FileText, Printer, Search, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORY_LABELS } from '../data/catalog';
import type { ServiceCategory, ServiceItem } from '../types';

interface ServiceCatalogProps {
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onOpenDocGuide: () => void;
}

const CATEGORY_TABS: Array<{ id: 'all' | ServiceCategory; label: string }> = [
  { id: 'all', label: 'All Services' },
  { id: 'printing-scanning', label: 'Printing & Scan' },
  { id: 'pan-aadhaar', label: 'PAN & Aadhaar' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'voter-passport', label: 'Voter & Passport' },
  { id: 'online-jobs', label: 'Online Jobs' },
  { id: 'govt-banking', label: 'Govt & Utility' },
];

export function ServiceCatalog({ services, onSelectService, onOpenDocGuide }: ServiceCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDocIds, setExpandedDocIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((svc) => {
      const matchesCategory = activeCategory === 'all' || svc.category === activeCategory;
      const matchesQuery =
        !q ||
        svc.title.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q) ||
        svc.requiredDocs.some((doc) => doc.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [services, activeCategory, searchQuery]);

  const toggleDocs = (id: string) => {
    setExpandedDocIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const spotlights = [
    {
      id: 'printing-scanning' as ServiceCategory,
      title: '01. High-Speed Printing, Scanning & Lamination',
      subtitle: 'A4 / A3 laser prints, PVC smart cards, passport photos, and spiral binding.',
      img: '/src/assets/images/spotlight_printing_hub_1797507358341.jpg',
      alt: 'Color laser printer, high-speed document scanner, passport photos, and laminated cards on oak desk',
      fallbackIcon: Printer,
    },
    {
      id: 'certificates' as ServiceCategory,
      title: '02. PAN, Aadhaar & e-District Certificates',
      subtitle: 'PAN applications, Aadhaar updates, income, caste, and domicile certificates.',
      img: '/src/assets/images/spotlight_doc_services_1797507359519.jpg',
      alt: 'Organized official application paperwork, document folders, and ID holder on stone desk',
      fallbackIcon: ShieldCheck,
    },
    {
      id: 'online-jobs' as ServiceCategory,
      title: '03. Online Job Forms, Admit Cards & Voter ID',
      subtitle: 'SSC, UPSC, Railway, Scholarship forms, and Voter ID registration.',
      img: '/src/assets/images/spotlight_exam_portal_1797507360425.jpg',
      alt: 'Laptop open to online application portal beside printed exam schedule clipboard',
      fallbackIcon: FileText,
    },
  ];

  return (
    <section id="services" className="py-14 lg:py-20 bg-canvas border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Complete Service Directory &amp; Document Checklist
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Check fees, turnaround time, and required documents before visiting—or book a service token online.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <button
              type="button"
              onClick={onOpenDocGuide}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-800 hover:border-brand hover:text-brand transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 text-brand" aria-hidden="true" />
              <span>PAN, Aadhaar &amp; Certificate Guide</span>
            </button>

            <div className="relative w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search PAN, Aadhaar, income, print..."
                aria-label="Search services"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
              />
            </div>
          </div>
        </div>

        {/* 3 Core Pillars visual strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {spotlights.map((spot) => {
            const FallbackIcon = spot.fallbackIcon;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setActiveCategory(spot.id)}
                className="group text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-200">
                  {!failedImages[spot.id] ? (
                    <img
                      src={spot.img}
                      alt={spot.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [spot.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100">
                      <FallbackIcon className="w-8 h-8 text-brand" />
                    </div>
                  )}
                </div>
                <div className="p-5 space-y-1.5">
                  <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-brand transition-colors">
                    {spot.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{spot.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-medium text-slate-900">
              No matching services found for &ldquo;{searchQuery}&rdquo;.
            </p>
            <p className="text-sm text-slate-600">
              Try clearing your search or select All Services to view our full desk offerings.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="px-4 py-2 text-sm font-medium text-brand border border-brand-border rounded-lg hover:bg-brand-soft transition-colors cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((svc) => {
              const isExpanded = Boolean(expandedDocIds[svc.id]);
              return (
                <article
                  key={svc.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    {/* Unboxed metadata with typographic separator */}
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{CATEGORY_LABELS[svc.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{svc.turnaround}</span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                      {svc.title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed">{svc.description}</p>

                    {/* Required documents toggle */}
                    <div className="pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => toggleDocs(svc.id)}
                        className="w-full flex items-center justify-between text-xs font-medium text-slate-700 hover:text-brand py-1.5 cursor-pointer"
                      >
                        <span>
                          Documents Needed ({svc.requiredDocs.length})
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 shrink-0" />
                        )}
                      </button>

                      {isExpanded && (
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                          {svc.requiredDocs.map((docItem, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                              <span>{docItem}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                        &#8377;{svc.fee}
                      </div>
                      {svc.feeUnit && (
                        <div className="text-xs text-slate-500">{svc.feeUnit}</div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectService(svc)}
                      className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-brand transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Apply / Book
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
