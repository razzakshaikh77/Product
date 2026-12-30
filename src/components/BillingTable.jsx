import { ShoppingCart, Trash2 } from 'lucide-react';
import { BILLING_GRID_COLS, BillingRow } from './BillingRow';
import { BillingSummary } from './BillingSummary';

export function BillingTable({
  items,
  summary,
  onUpdateItem,
  onDeleteItem,
  onClearAll,
}) {
  return (
    <section
      aria-label="Billing Table"
      className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      {/* Table Top Utility Bar when items exist */}
      {items.length > 0 && (
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Line Items ({items.length})
          </span>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        </div>
      )}

      {/* Horizontal scroll wrapper on medium-large screens so 11 columns never crush */}
      <div className="billing-scroll overflow-x-auto">
        <div className="lg:min-w-[1140px]">
          {/* Desktop Column Header */}
          <div
            className={`hidden border-b border-slate-200 bg-slate-50/90 px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 lg:grid lg:items-center lg:gap-2.5 ${BILLING_GRID_COLS}`}
          >
            <div className="flex items-center gap-2 pl-6">
              <span>#</span>
              <span className="pl-2">Product Name</span>
            </div>
            <div>Size</div>
            <div className="text-right">Width</div>
            <div className="text-right">Length</div>
            <div className="text-right">Qty</div>
            <div className="text-right leading-tight">
              Total Area
              <span className="block text-[9.5px] font-medium normal-case tracking-normal text-slate-400">
                (Sq. Mtr.)
              </span>
            </div>
            <div>Unit Price / Unit</div>
            <div>Discount</div>
            <div className="text-right">Total Amount</div>
            <div className="flex items-center justify-center">
              {items.length > 0 ? (
                <button
                  type="button"
                  onClick={onClearAll}
                  title="Clear all items"
                  aria-label="Clear all billing items"
                  className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : (
                <span className="sr-only">Action</span>
              )}
            </div>
          </div>

          {/* Rows / Empty State */}
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-700">
                No products added to the bill yet
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Select a product or variant from the dropdown above, enter the
                quantity, and click <strong className="text-slate-700">+ Add to Bill</strong>.
              </p>
            </div>
          ) : (
            <div>
              {items.map((item, index) => (
                <BillingRow
                  key={item.id}
                  item={item}
                  index={index}
                  onUpdate={onUpdateItem}
                  onDelete={onDeleteItem}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Billing Summary Footer */}
      <BillingSummary
        totalItems={summary.totalItems}
        totalArea={summary.totalArea}
        subtotal={summary.subtotal}
        totalDiscount={summary.totalDiscount}
        grandTotal={summary.grandTotal}
        manualAreaCount={summary.manualAreaCount}
      />
    </section>
  );
}
