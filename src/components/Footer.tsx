export type ThemePalette = 'teal' | 'saffron' | 'indigo' | 'crimson';

interface FooterProps {
  palette: ThemePalette;
  onChangePalette: (palette: ThemePalette) => void;
}

const PALETTES: Array<{ id: ThemePalette; label: string; dotClass: string }> = [
  { id: 'teal', label: 'Emerald Teal', dotClass: 'bg-teal-700' },
  { id: 'saffron', label: 'Saffron', dotClass: 'bg-amber-700' },
  { id: 'indigo', label: 'Royal Indigo', dotClass: 'bg-indigo-700' },
  { id: 'crimson', label: 'Crimson', dotClass: 'bg-rose-700' },
];

export function Footer({ palette, onChangePalette }: FooterProps) {
  return (
    <footer className="bg-footer text-slate-300 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-2 max-w-md">
          <div className="font-display text-lg font-bold text-white">
            Charvi Cyber Center
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            One-stop digital service desk for laser printing, document scanning, PAN &amp; Aadhaar updates, income/caste/domicile certificates, voter ID, and online exam applications.
          </p>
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
