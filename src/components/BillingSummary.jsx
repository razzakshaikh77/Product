import { Calculator, Layers } from 'lucide-react';
import { formatArea, formatINR } from '../utils/billing';

export function BillingSummary({
  totalItems,
  totalArea,
  subtotal,
  totalDiscount,
  grandTotal,
  manualAreaCount,
}) {
  return (
    <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Metrics Cards */}
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Total Items
              </div>
              <div className="text-[15px] font-bold tabular-nums text-slate-900">
                {totalItems}{' '}
                <span className="text-xs font-medium text-slate-500">
                  {totalItems === 1 ? 'item' : 'items'}
                </span>
              </div>
            </div>
          </div>

          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-teal-erp ring-1 ring-slate-200">
              <Calculator className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <span>Total Area</span>
                {manualAreaCount > 0 && (
                  <span className="rounded bg-amber-100 px-1 py-0.5 text-[9px] font-semibold normal-case text-amber-800">
                    {manualAreaCount} manual
                  </span>
                )}
              </div>
              <div className="text-[15px] font-bold tabular-nums text-slate-900">
                {formatArea(totalArea)}{' '}
                <span className="text-xs font-medium text-slate-500">
                  Sq. Mtr.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Totals Block */}
        <div className="flex flex-col items-stretch gap-1 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:min-w-[270px] sm:items-end">
          {totalDiscount > 0 && (
            <div className="flex w-full items-center justify-between gap-6 text-xs text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium tabular-nums text-slate-700">
                {formatINR(subtotal)}
              </span>
            </div>
          )}
          {totalDiscount > 0 && (
            <div className="flex w-full items-center justify-between gap-6 text-xs text-emerald-700">
              <span>Total Discount</span>
              <span className="font-semibold tabular-nums">
                −{formatINR(totalDiscount)}
              </span>
            </div>
          )}
          <div
            className={`flex w-full items-baseline justify-between gap-6 ${
              totalDiscount > 0 ? 'mt-1 border-t border-slate-100 pt-1.5' : ''
            }`}
          >
            <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">
              Grand Total
            </span>
            <span className="text-xl font-bold tabular-nums text-slate-900">
              {formatINR(grandTotal)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
