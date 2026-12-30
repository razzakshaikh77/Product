import {
  ChevronDown,
  GripVertical,
  Lock,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { DISCOUNT_TYPES, UNIT_OPTIONS } from '../data/products';
import {
  calculateRowTotals,
  convertUnitPrice,
  formatArea,
  formatINR,
  roundTo3,
} from '../utils/billing';

export const BILLING_GRID_COLS =
  'lg:grid-cols-[minmax(205px,1.75fr)_96px_74px_76px_72px_124px_188px_128px_124px_38px]';

function sanitizeDecimalInput(value) {
  if (value === '' || /^\d*\.?\d*$/.test(value)) {
    return value;
  }
  return null;
}

export function BillingRow({ item, index, onUpdate, onDelete }) {
  const totals = calculateRowTotals(item);
  const {
    autoArea,
    effectiveArea,
    billingQuantity,
    unit,
    isManualArea,
    baseAmount,
    discountAmount,
    finalAmount,
  } = totals;

  const isSizeEditable = item.isMixSize;
  const isLengthEditable = item.isMixSize;

  function handleNumericFieldChange(field, rawValue) {
    const clean = sanitizeDecimalInput(rawValue);
    if (clean !== null) {
      onUpdate(item.id, { [field]: clean });
    }
  }

  function handleUnitChange(nextUnit) {
    const nextPrice = convertUnitPrice(item, nextUnit);
    onUpdate(item.id, {
      unit: nextUnit,
      unitPrice: nextPrice,
    });
  }

  function handleManualAreaChange(rawValue) {
    const clean = sanitizeDecimalInput(rawValue);
    if (clean === null) return;

    if (clean === '') {
      // Allow clearing manual input cleanly while remaining in manual mode until reset
      onUpdate(item.id, { isManualArea: true, manualArea: '' });
    } else {
      onUpdate(item.id, { isManualArea: true, manualArea: clean });
    }
  }

  function handleResetAreaToAuto() {
    onUpdate(item.id, { isManualArea: false, manualArea: '' });
  }

  const displayedAreaValue = isManualArea
    ? item.manualArea
    : autoArea > 0
    ? String(roundTo3(autoArea))
    : '';

  const needsCustomLength =
    item.isMixSize && (!item.length || Number(item.length) <= 0) && !isManualArea;

  return (
    <div className="group border-b border-slate-200 bg-white transition-colors last:border-b-0">
      {/* Main Row */}
      <div
        className={`grid grid-cols-1 gap-3 px-4 py-4 lg:items-start lg:gap-2.5 lg:px-3.5 ${BILLING_GRID_COLS}`}
      >
        {/* 1. Product Name & Grouped Metadata */}
        <div className="flex items-start justify-between gap-2 lg:justify-start">
          <div className="flex min-w-0 items-start gap-2">
            <GripVertical
              className="mt-1 hidden h-4 w-4 shrink-0 text-slate-300 lg:block"
              aria-hidden="true"
            />
            <span className="mt-0.5 inline-flex shrink-0 items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">
              #{index + 1}
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold leading-snug text-slate-900">
                {item.variantName}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px]">
                <span className="font-medium text-emerald-700">
                  {item.thickness}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-600">{item.color}</span>
                <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200/80">
                  SKU: {item.sku}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Delete Button */}
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Delete ${item.variantName}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-500 transition-colors hover:bg-rose-50 hover:text-rose-600 lg:hidden cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Dimensions & Controls wrapper for responsive mobile/tablet grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:contents">
          {/* 2. Size */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Size
              {!isSizeEditable && <Lock className="h-2.5 w-2.5" />}
            </label>
            {isSizeEditable ? (
              <input
                type="text"
                value={item.size}
                onChange={(e) => onUpdate(item.id, { size: e.target.value })}
                aria-label={`Size for row ${index + 1}`}
                className="h-[38px] w-full rounded-lg border border-teal-erp/45 bg-white px-2.5 text-[13px] font-medium text-slate-800 transition-colors focus:border-teal-erp focus:outline-none focus:ring-2 focus:ring-teal-erp/20"
              />
            ) : (
              <div
                title="Size is locked for regular variants"
                className="flex h-[38px] w-full items-center justify-between gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[13px] font-medium text-slate-600 select-none"
              >
                <span className="truncate">{item.size}</span>
                <Lock className="h-3 w-3 shrink-0 text-slate-400" />
              </div>
            )}
          </div>

          {/* 3. Width (always read-only / locked) */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Width (m)
              <Lock className="h-2.5 w-2.5" />
            </label>
            <div
              title="Width is locked"
              className="flex h-[38px] w-full items-center justify-end gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[13px] font-medium tabular-nums text-slate-600 select-none"
            >
              <span>{item.width ? Number(item.width).toFixed(2) : '—'}</span>
              <Lock className="h-3 w-3 shrink-0 text-slate-400" />
            </div>
          </div>

          {/* 4. Length */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Length (m)
              {!isLengthEditable && <Lock className="h-2.5 w-2.5" />}
            </label>
            {isLengthEditable ? (
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.length}
                onChange={(e) => handleNumericFieldChange('length', e.target.value)}
                placeholder="Enter"
                aria-label={`Length for row ${index + 1}`}
                className={`h-[38px] w-full rounded-lg border bg-white px-2 text-right text-[13px] font-medium tabular-nums text-slate-800 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  needsCustomLength
                    ? 'border-amber-300 focus:border-amber-400 focus:ring-amber-200/60'
                    : 'border-teal-erp/45 focus:border-teal-erp focus:ring-teal-erp/20'
                }`}
              />
            ) : (
              <div
                title="Length is locked for regular variants"
                className="flex h-[38px] w-full items-center justify-end rounded-lg border border-slate-200 bg-slate-50 px-2 text-[13px] font-medium tabular-nums text-slate-600 select-none"
              >
                {Number(item.length).toFixed(2)}
              </div>
            )}
          </div>

          {/* 5. Quantity */}
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Quantity
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={item.quantity}
              onChange={(e) => handleNumericFieldChange('quantity', e.target.value)}
              placeholder="0"
              aria-label={`Quantity for row ${index + 1}`}
              className="h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2 text-right text-[13px] font-medium tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus:border-teal-erp focus:outline-none focus:ring-2 focus:ring-teal-erp/20"
            />
          </div>

          {/* 6. Total Area (Sq. Mtr.) — Auto-calc with Manual Override */}
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Total Area (Sq. Mtr.)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.001"
                value={displayedAreaValue}
                onChange={(e) => handleManualAreaChange(e.target.value)}
                placeholder={needsCustomLength ? 'Override' : '0'}
                aria-label={`Total area in Sq. Mtr. for row ${index + 1}`}
                title={
                  isManualArea
                    ? `Manual override active (Auto value: ${formatArea(autoArea)} Sq. Mtr.)`
                    : `Auto-calculated: ${item.width || 0} × ${item.length || 0} × ${item.quantity || 0} = ${formatArea(autoArea)} Sq. Mtr. (type to override)`
                }
                className={`h-[38px] w-full rounded-lg border px-2 text-right text-[13px] font-semibold tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                  isManualArea
                    ? 'border-amber-300 bg-amber-50/40 text-amber-900 focus:border-amber-400 focus:ring-amber-200/70'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus:border-teal-erp focus:ring-teal-erp/20'
                }`}
              />
            </div>
            <div className="mt-1 flex items-center justify-end gap-1.5">
              {isManualArea ? (
                <>
                  <span className="inline-flex items-center rounded bg-amber-100/90 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-amber-800">
                    Manual
                  </span>
                  <button
                    type="button"
                    onClick={handleResetAreaToAuto}
                    title={`Reset to auto-calculated (${formatArea(autoArea)} Sq. Mtr.)`}
                    className="inline-flex items-center gap-0.5 text-[10px] font-medium text-teal-700 hover:text-teal-900 cursor-pointer"
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    Auto
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center rounded bg-teal-erp-soft px-1.5 py-0.5 text-[10px] font-semibold leading-none text-teal-800">
                  {needsCustomLength ? 'Enter L' : 'Auto'}
                </span>
              )}
            </div>
          </div>

          {/* 7. Unit Price (with Unit selector) */}
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Unit Price (₹ / Unit)
            </label>
            <div className="flex h-[38px] items-center overflow-hidden rounded-lg border border-slate-300 bg-white transition-colors hover:border-slate-400 focus-within:border-teal-erp focus-within:ring-2 focus-within:ring-teal-erp/20">
              <span className="pl-2.5 pr-1 text-[13px] font-medium text-slate-400 select-none">
                ₹
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.unitPrice}
                onChange={(e) =>
                  handleNumericFieldChange('unitPrice', e.target.value)
                }
                placeholder="0.00"
                aria-label={`Unit price for row ${index + 1}`}
                className="h-full w-full min-w-0 bg-transparent pr-1.5 text-[13px] font-medium tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <div className="relative h-full shrink-0 border-l border-slate-200 bg-slate-50/70">
                <select
                  value={unit}
                  onChange={(e) => handleUnitChange(e.target.value)}
                  aria-label={`Price unit for row ${index + 1}`}
                  className="h-full appearance-none bg-transparent pl-2 pr-6 text-[11.5px] font-semibold text-slate-700 focus:outline-none cursor-pointer"
                >
                  {UNIT_OPTIONS.map((unitOption) => (
                    <option key={unitOption} value={unitOption}>
                      {unitOption}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
            <div className="mt-1 truncate text-[10.5px] tabular-nums text-slate-500">
              {formatArea(billingQuantity)} {unit} basis
            </div>
          </div>

          {/* 8. Discount */}
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Discount
            </label>
            <div className="flex h-[38px] items-center overflow-hidden rounded-lg border border-slate-300 bg-white transition-colors hover:border-slate-400 focus-within:border-teal-erp focus-within:ring-2 focus-within:ring-teal-erp/20">
              <input
                type="number"
                min="0"
                step="any"
                value={item.discountValue}
                onChange={(e) =>
                  handleNumericFieldChange('discountValue', e.target.value)
                }
                placeholder="0"
                aria-label={`Discount value for row ${index + 1}`}
                className="h-full w-full min-w-0 bg-transparent px-2 text-[13px] font-medium tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <div className="relative h-full shrink-0 border-l border-slate-200 bg-slate-50/70">
                <select
                  value={item.discountType}
                  onChange={(e) =>
                    onUpdate(item.id, { discountType: e.target.value })
                  }
                  aria-label={`Discount type for row ${index + 1}`}
                  className="h-full appearance-none bg-transparent pl-2 pr-6 text-[12.5px] font-semibold text-slate-700 focus:outline-none cursor-pointer"
                >
                  {DISCOUNT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
            {item.discountType === 'percentage' &&
              Number(item.discountValue) > 100 && (
                <p className="mt-1 text-[10px] font-medium text-amber-700">
                  Capped at 100%
                </p>
              )}
          </div>

          {/* 10. Total Amount */}
          <div className="col-span-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 sm:col-span-1 sm:block sm:bg-transparent sm:p-0 lg:flex lg:flex-col lg:items-end lg:justify-center lg:min-h-[38px] lg:text-right">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500 lg:hidden">
              Total Amount
            </span>
            <div>
              <div className="text-[15px] font-bold tabular-nums text-slate-900">
                {formatINR(finalAmount, false)}
              </div>
              {discountAmount > 0 ? (
                <div className="mt-0.5 text-[11px] leading-tight tabular-nums text-slate-500">
                  <span className="line-through decoration-slate-300">
                    {formatINR(baseAmount, true)}
                  </span>{' '}
                  <span className="font-medium text-emerald-700">
                    −{formatINR(discountAmount, true)}
                  </span>
                </div>
              ) : (
                <div className="mt-0.5 text-[11px] leading-tight tabular-nums text-slate-400">
                  {formatArea(billingQuantity)} {unit}
                  {unit !== 'Sq. Mtr.' && effectiveArea > 0
                    ? ` · ${formatArea(effectiveArea)} Sq. Mtr.`
                    : ''}
                </div>
              )}
            </div>
          </div>

          {/* 11. Delete Action (Desktop) */}
          <div className="hidden items-center justify-center lg:flex lg:h-[38px]">
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              title="Remove product"
              aria-label={`Delete ${item.variantName}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/40 cursor-pointer"
            >
              <Trash2 className="h-[17px] w-[17px]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
