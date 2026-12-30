/**
 * Safely parse a numeric value from controlled input strings.
 * Returns 0 for empty, NaN, infinite, or negative values.
 */
export function parseNonNegativeNumber(value) {
  if (value === "" || value === null || value === undefined) return 0;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return parsed;
}

/**
 * Round to at most 3 decimal places to avoid floating-point artifacts
 * (e.g. 1.08 * 2.44 * 10 = 26.352).
 */
export function roundTo3(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

/**
 * Round currency to 2 decimal places.
 */
export function roundTo2(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Conversion factor: 1 meter = 3.28084 feet.
 */
export const METERS_TO_FEET = 3.28084;

/**
 * Compute automatic area: Width × Length × Quantity (in Sq. Mtr.).
 */
export function calculateAutoArea(width, length, quantity) {
  const w = parseNonNegativeNumber(width);
  const l = parseNonNegativeNumber(length);
  const q = parseNonNegativeNumber(quantity);
  if (w <= 0 || l <= 0 || q <= 0) return 0;
  return roundTo3(w * l * q);
}

/**
 * Compute total running feet: Length (m) × 3.28084 × Quantity.
 */
export function calculateTotalFeet(length, quantity) {
  const l = parseNonNegativeNumber(length);
  const q = parseNonNegativeNumber(quantity);
  if (l <= 0 || q <= 0) return 0;
  return roundTo3(l * METERS_TO_FEET * q);
}

/**
 * Returns the billing quantity multiplier for the selected pricing unit.
 */
export function getUnitMultiplier(
  unit,
  { effectiveArea, quantity, totalFeet },
) {
  if (unit === "Nos.") return quantity;
  if (unit === "Ft.") return totalFeet;
  return effectiveArea; // 'Sq. Mtr.'
}

/**
 * Convert a unit price when switching the pricing unit dropdown,
 * keeping the line's base amount equivalent when both multipliers > 0.
 */
export function convertUnitPrice(item, nextUnit) {
  const currentPrice = parseNonNegativeNumber(item.unitPrice);
  if (currentPrice <= 0) return item.unitPrice;

  const currentUnit = item.unit || "Sq. Mtr.";
  if (currentUnit === nextUnit) return item.unitPrice;

  const quantity = parseNonNegativeNumber(item.quantity);
  const autoArea = calculateAutoArea(item.width, item.length, item.quantity);
  const effectiveArea = item.isManualArea
    ? roundTo3(parseNonNegativeNumber(item.manualArea))
    : autoArea;
  const totalFeet = calculateTotalFeet(item.length, item.quantity);

  const prevMultiplier = getUnitMultiplier(currentUnit, {
    effectiveArea,
    quantity,
    totalFeet,
  });
  const nextMultiplier = getUnitMultiplier(nextUnit, {
    effectiveArea,
    quantity,
    totalFeet,
  });

  if (prevMultiplier <= 0 || nextMultiplier <= 0) {
    return item.unitPrice;
  }

  const converted = roundTo2((currentPrice * prevMultiplier) / nextMultiplier);
  return String(converted);
}

/**
 * Compute all derived billing figures for a single row.
 */
export function calculateRowTotals(item) {
  const quantity = parseNonNegativeNumber(item.quantity);
  const autoArea = calculateAutoArea(item.width, item.length, item.quantity);
  const totalFeet = calculateTotalFeet(item.length, item.quantity);
  const isManualArea = Boolean(item.isManualArea);
  const effectiveArea = isManualArea
    ? roundTo3(parseNonNegativeNumber(item.manualArea))
    : autoArea;

  const unit = item.unit || "Sq. Mtr.";
  const billingQuantity = getUnitMultiplier(unit, {
    effectiveArea,
    quantity,
    totalFeet,
  });

  const unitPrice = parseNonNegativeNumber(item.unitPrice);
  const rawDiscount = parseNonNegativeNumber(item.discountValue);

  const baseAmount = roundTo2(billingQuantity * unitPrice);

  let discountAmount = 0;
  if (item.discountType === "percentage") {
    const pct = Math.min(rawDiscount, 100);
    discountAmount = roundTo2((baseAmount * pct) / 100);
  } else {
    discountAmount = roundTo2(rawDiscount);
  }

  // Ensure discount does not exceed base amount and final amount is never negative.
  discountAmount = Math.min(discountAmount, baseAmount);
  const finalAmount = Math.max(0, roundTo2(baseAmount - discountAmount));

  return {
    autoArea,
    totalFeet,
    effectiveArea,
    billingQuantity,
    unit,
    isManualArea,
    baseAmount,
    discountAmount,
    finalAmount,
  };
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrCompactFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(amount, compact = false) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return compact ? inrCompactFormatter.format(safe) : inrFormatter.format(safe);
}

export function formatArea(area) {
  const safe = roundTo3(Number.isFinite(area) ? area : 0);
  return safe.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

let nextRowCounter = 1;

/**
 * Create a new billing row object from a catalog variant.
 */
export function createBillingItem(variant, quantity = 1, overrides = {}) {
  const safeQty = parseNonNegativeNumber(quantity);
  const normalizedQty = safeQty > 0 ? safeQty : 1;

  const rowId = `bill-item-${Date.now()}-${nextRowCounter++}`;

  return {
    id: rowId,
    sku: variant.sku,
    productId: variant.productId,
    productName: variant.productName,
    variantName: variant.name,
    brand: variant.brand,
    category: variant.category,
    thickness: variant.thickness,
    color: variant.color,
    isMixSize: Boolean(variant.isMixSize),
    size: variant.isMixSize ? "" : variant.size,
    width:
      variant.width !== null && variant.width !== undefined
        ? String(variant.width)
        : "",
    length:
      variant.length !== null && variant.length !== undefined
        ? String(variant.length)
        : "",
    quantity: String(normalizedQty),
    unit: variant.defaultUnit || "Sq. Mtr.",
    isManualArea: false,
    manualArea: "",
    unitPrice: "",
    discountValue: "0",
    discountType: "percentage",
    ...overrides,
  };
}
