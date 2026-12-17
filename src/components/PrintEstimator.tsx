import { Printer } from 'lucide-react';
import { useMemo, useState } from 'react';

interface PrintEstimatorProps {
  onBookPrintJob: (summary: string, estimatedFee: number) => void;
}

export function PrintEstimator({ onBookPrintJob }: PrintEstimatorProps) {
  const [paperSize, setPaperSize] = useState<'A4' | 'Legal' | 'A3'>('A4');
  const [colorMode, setColorMode] = useState<'bw' | 'color'>('bw');
  const [sides, setSides] = useState<'single' | 'double'>('single');
  const [pages, setPages] = useState<number>(10);
  const [copies, setCopies] = useState<number>(1);
  const [scanPages, setScanPages] = useState<number>(0);
  const [finishing, setFinishing] = useState<'none' | 'lamination' | 'spiral'>('none');

  const breakdown = useMemo(() => {
    const safePages = Math.max(0, Math.min(1000, Number.isFinite(pages) ? pages : 0));
    const safeCopies = Math.max(1, Math.min(200, Number.isFinite(copies) ? copies : 1));
    const safeScan = Math.max(0, Math.min(500, Number.isFinite(scanPages) ? scanPages : 0));

    let basePerSide = colorMode === 'bw' ? 2 : 10;
    if (paperSize === 'Legal') basePerSide += colorMode === 'bw' ? 1 : 2;
    if (paperSize === 'A3') basePerSide = colorMode === 'bw' ? 6 : 25;

    const effectiveRate = sides === 'double' ? Math.ceil(basePerSide * 0.85) : basePerSide;
    const printCost = safePages * safeCopies * effectiveRate;
    const scanCost = safeScan * 10;
    const finishingUnitCost = finishing === 'lamination' ? 25 : finishing === 'spiral' ? 40 : 0;
    const finishingCost = finishingUnitCost * (finishing === 'none' ? 0 : safeCopies);
    const total = printCost + scanCost + finishingCost;

    return {
      safePages,
      safeCopies,
      safeScan,
      effectiveRate,
      printCost,
      scanCost,
      finishingCost,
      total,
    };
  }, [paperSize, colorMode, sides, pages, copies, scanPages, finishing]);

  const handleBook = () => {
    const finishingText =
      finishing === 'lamination'
        ? ' + Pouch Lamination'
        : finishing === 'spiral'
          ? ' + Spiral Binding'
          : '';
    const scanText = breakdown.safeScan > 0 ? `, Scan ${breakdown.safeScan} pages` : '';
    const summary = `Print Spec: ${breakdown.safePages} pages x ${breakdown.safeCopies} copy(s), ${paperSize}, ${colorMode === 'bw' ? 'Black & White' : 'Full Color'}, ${sides === 'single' ? 'Single-Sided' : 'Double-Sided'}${finishingText}${scanText}.`;
    onBookPrintJob(summary, breakdown.total);
  };

  return (
    <section id="print-calculator" className="py-14 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Calculator controls */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                Print, Scan &amp; Binding Rate Calculator
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Estimate your printing, scanning, lamination, or spiral binding bill upfront and send your print job token before arriving.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Paper Size</label>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['A4', 'Legal', 'A3'] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPaperSize(size)}
                      className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        paperSize === size
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Ink Mode</label>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setColorMode('bw')}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      colorMode === 'bw'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    B&amp;W
                  </button>
                  <button
                    type="button"
                    onClick={() => setColorMode('color')}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      colorMode === 'color'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Color
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Print Sides</label>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSides('single')}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      sides === 'single'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Single
                  </button>
                  <button
                    type="button"
                    onClick={() => setSides('double')}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      sides === 'double'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Double
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="calc-pages" className="block text-xs font-medium text-slate-700">
                  Pages to Print
                </label>
                <input
                  id="calc-pages"
                  type="number"
                  min={0}
                  max={1000}
                  value={pages}
                  onChange={(e) => setPages(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="calc-copies" className="block text-xs font-medium text-slate-700">
                  Copies / Sets
                </label>
                <input
                  id="calc-copies"
                  type="number"
                  min={1}
                  max={200}
                  value={copies}
                  onChange={(e) => setCopies(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="calc-scan" className="block text-xs font-medium text-slate-700">
                  Pages to Scan (&#8377;10/pg)
                </label>
                <input
                  id="calc-scan"
                  type="number"
                  min={0}
                  max={500}
                  value={scanPages}
                  onChange={(e) => setScanPages(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:border-brand"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Finishing Option (per copy/set)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'none', label: 'Standard (₹0)' },
                  { id: 'lamination', label: 'Lamination (₹25)' },
                  { id: 'spiral', label: 'Spiral Bind (₹40)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFinishing(opt.id as 'none' | 'lamination' | 'spiral')}
                    className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      finishing === opt.id
                        ? 'border-brand bg-brand-soft text-brand-ink'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Clean Summary Estimate Card */}
          <div className="lg:col-span-5 bg-canvas border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Estimated Bill
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Instant counter pricing · Pay at pickup
                </p>
              </div>
              <Printer className="w-5 h-5 text-slate-500" aria-hidden="true" />
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">
                  Printing ({breakdown.safePages} pg × {breakdown.safeCopies} @ &#8377;
                  {breakdown.effectiveRate}/pg)
                </dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  &#8377;{breakdown.printCost}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-slate-600">
                  Document Scanning ({breakdown.safeScan} pg × &#8377;10)
                </dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  &#8377;{breakdown.scanCost}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-slate-600">
                  Finishing ({finishing === 'none' ? 'None' : finishing})
                </dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  &#8377;{breakdown.finishingCost}
                </dd>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
                <dt className="text-base font-semibold text-slate-900">Estimated Total</dt>
                <dd className="font-mono tabular-nums text-3xl font-bold text-brand">
                  &#8377;{breakdown.total}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleBook}
              disabled={breakdown.total <= 0}
              className="w-full py-3 px-4 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Book This Print &amp; Scan Job
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
