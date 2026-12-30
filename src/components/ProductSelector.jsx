import { useState, useMemo, useRef, useEffect } from 'react';
import { ChevronDown, Plus, Search, X, Check } from 'lucide-react';
import { PRODUCT_VARIANTS } from '../data/products';

export function ProductSelector({ onAddProduct }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [validationError, setValidationError] = useState('');

  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  const filteredVariants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return PRODUCT_VARIANTS;

    return PRODUCT_VARIANTS.filter(
      (variant) =>
        variant.name.toLowerCase().includes(query) ||
        variant.productName.toLowerCase().includes(query) ||
        variant.sku.toLowerCase().includes(query) ||
        variant.size.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Keep highlight index within bounds when filter results change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredVariants.length, isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        if (selectedVariant) {
          setSearchQuery(selectedVariant.name);
        }
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [selectedVariant]);

  function handleSelectVariant(variant) {
    setSelectedVariant(variant);
    setSearchQuery(variant.name);
    setIsOpen(false);
    setValidationError('');
  }

  function handleClearSelection() {
    setSelectedVariant(null);
    setSearchQuery('');
    setIsOpen(true);
    setValidationError('');
    searchInputRef.current?.focus();
  }

  function handleSearchChange(event) {
    const value = event.target.value;
    setSearchQuery(value);
    setIsOpen(true);
    setValidationError('');
    if (selectedVariant && value !== selectedVariant.name) {
      setSelectedVariant(null);
    }
  }

  function handleSearchKeyDown(event) {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
      if (selectedVariant) {
        setSearchQuery(selectedVariant.name);
      }
      return;
    }

    if (!isOpen) {
      if (event.key === 'Enter' && selectedVariant) {
        event.preventDefault();
        handleAddClick();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredVariants.length === 0 ? 0 : (prev + 1) % filteredVariants.length
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredVariants.length === 0
          ? 0
          : (prev - 1 + filteredVariants.length) % filteredVariants.length
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = filteredVariants[highlightedIndex];
      if (target) {
        handleSelectVariant(target);
      }
    }
  }

  function handleQuantityChange(event) {
    const value = event.target.value;
    // Allow empty string during typing or non-negative numeric values
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setQuantity(value);
      setValidationError('');
    }
  }

  function handleAddClick() {
    if (!selectedVariant) {
      setValidationError('Please select a product or variant before adding.');
      setIsOpen(true);
      searchInputRef.current?.focus();
      return;
    }

    const numericQty = Number(quantity);
    if (!quantity || !Number.isFinite(numericQty) || numericQty <= 0) {
      setValidationError('Please enter a quantity greater than 0.');
      return;
    }

    onAddProduct(selectedVariant, numericQty);
    setSelectedVariant(null);
    setSearchQuery('');
    setQuantity('1');
    setValidationError('');
    setIsOpen(false);
  }

  return (
    <section aria-label="Product Selection">
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12 md:items-end">
        {/* Searchable Product / Variant Dropdown */}
        <div className="md:col-span-9" ref={dropdownRef}>
          <label
            htmlFor="product-search"
            className="mb-1.5 block text-[13px] font-medium text-slate-700"
          >
            Product / Variant
          </label>
          <div className="relative">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                ref={searchInputRef}
                id="product-search"
                type="text"
                role="combobox"
                aria-expanded={isOpen}
                aria-autocomplete="list"
                aria-controls="variant-listbox"
                value={searchQuery}
                onFocus={() => setIsOpen(true)}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search product or variant..."
                className={`h-[42px] w-full rounded-lg border bg-white pl-9 pr-16 text-sm text-slate-800 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:outline-none focus:ring-2 ${
                  validationError && !selectedVariant
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                    : 'border-slate-300 hover:border-slate-400 focus:border-teal-erp focus:ring-teal-erp/20'
                }`}
              />
              <div className="absolute right-2 flex items-center gap-0.5">
                {(searchQuery || selectedVariant) && (
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    aria-label="Clear selected product"
                    className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen((prev) => !prev);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Toggle product list"
                  className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {isOpen && (
              <ul
                id="variant-listbox"
                role="listbox"
                className="billing-scroll absolute z-30 mt-1.5 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10"
              >
                {filteredVariants.length === 0 ? (
                  <li className="px-3 py-5 text-center text-sm text-slate-500">
                    No matching products or variants found.
                  </li>
                ) : (
                  filteredVariants.map((variant, index) => {
                    const isSelected = selectedVariant?.sku === variant.sku;
                    const isHighlighted = index === highlightedIndex;

                    return (
                      <li
                        key={variant.sku}
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectVariant(variant);
                        }}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                          isSelected
                            ? 'bg-teal-erp-soft text-slate-900'
                            : isHighlighted
                            ? 'bg-slate-50 text-slate-900'
                            : 'text-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-medium text-slate-900">
                              {variant.name}
                            </span>
                            {variant.isMixSize && (
                              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-200">
                                Custom Size
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                              {variant.sku}
                            </span>
                            <span>{variant.thickness}</span>
                            <span className="text-slate-300">•</span>
                            <span>{variant.color}</span>
                            <span className="text-slate-300">•</span>
                            <span>
                              {variant.isMixSize
                                ? `W: ${variant.width}m × L: Editable`
                                : `${variant.width}m × ${variant.length.toFixed(2)}m`}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-teal-erp" />
                        )}
                      </li>
                    );
                  })
                )}
              </ul>
            )}
          </div>
        </div>

        {/* Qty Input */}
        <div className="md:col-span-1">
          <label
            htmlFor="product-qty"
            className="mb-1.5 block text-[13px] font-medium text-slate-700"
          >
            Qty
          </label>
          <input
            id="product-qty"
            type="number"
            min="0.01"
            step="any"
            value={quantity}
            onChange={handleQuantityChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddClick();
              }
            }}
            className="h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-slate-400 focus:border-teal-erp focus:outline-none focus:ring-2 focus:ring-teal-erp/20"
          />
        </div>

        {/* Add to Bill Button */}
        <div className="md:col-span-2">
          <button
            type="button"
            onClick={handleAddClick}
            className="inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-teal-erp px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-teal-erp-hover active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-erp/50 focus-visible:ring-offset-1 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Add to Bill</span>
          </button>
        </div>
      </div>

      {/* Selected Variant Preview / Validation Feedback */}
      <div className="mt-2 min-h-[20px]">
        {validationError ? (
          <p className="text-xs font-medium text-rose-600" role="alert">
            {validationError}
          </p>
        ) : selectedVariant ? (
          <p className="text-xs text-slate-500">
            Selected:{' '}
            <span className="font-semibold text-slate-700">
              {selectedVariant.name}
            </span>{' '}
            <span className="text-slate-400">({selectedVariant.sku})</span> —{' '}
            {selectedVariant.thickness}, {selectedVariant.color},{' '}
            {selectedVariant.isMixSize
              ? 'Custom Size & Length editable in table (Width locked at ' +
                selectedVariant.width +
                'm)'
              : `Locked size ${selectedVariant.size} (${selectedVariant.width}m × ${selectedVariant.length.toFixed(2)}m)`}
          </p>
        ) : null}
      </div>
    </section>
  );
}
