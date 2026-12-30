import { useState, useMemo } from 'react';
import {
  calculateRowTotals,
  createBillingItem,
  roundTo2,
  roundTo3,
} from './utils/billing';
import { ProductSelector } from './components/ProductSelector';
import { BillingTable } from './components/BillingTable';

export default function App() {
  const [billingItems, setBillingItems] = useState([]);

  const summary = useMemo(() => {
    let totalArea = 0;
    let subtotal = 0;
    let totalDiscount = 0;
    let grandTotal = 0;
    let manualAreaCount = 0;

    for (const item of billingItems) {
      const row = calculateRowTotals(item);
      totalArea += row.effectiveArea;
      subtotal += row.baseAmount;
      totalDiscount += row.discountAmount;
      grandTotal += row.finalAmount;

      if (item.isManualArea) manualAreaCount += 1;
    }

    return {
      totalItems: billingItems.length,
      totalArea: roundTo3(totalArea),
      subtotal: roundTo2(subtotal),
      totalDiscount: roundTo2(totalDiscount),
      grandTotal: roundTo2(grandTotal),
      manualAreaCount,
    };
  }, [billingItems]);

  function handleAddProduct(variant, quantity) {
    const newItem = createBillingItem(variant, quantity);
    setBillingItems((prev) => [...prev, newItem]);
  }

  function handleUpdateItem(id, patch) {
    setBillingItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function handleDeleteItem(id) {
    setBillingItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleClearAll() {
    setBillingItems([]);
  }

  return (
    <div className="min-h-screen bg-[#f6f8f9] px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
      <main className="mx-auto w-full max-w-[1440px] rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
        {/* Module Header */}
        <header className="mb-5 border-b border-slate-200 pb-3.5">
          <h1 className="text-[19px] font-bold tracking-tight text-slate-900 sm:text-[20px]">
            Products &amp; Services
          </h1>
        </header>

        {/* Product Selection Controls */}
        <ProductSelector onAddProduct={handleAddProduct} />

        {/* Billing Table & Summary */}
        <BillingTable
          items={billingItems}
          summary={summary}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
          onClearAll={handleClearAll}
        />
      </main>
    </div>
  );
}
