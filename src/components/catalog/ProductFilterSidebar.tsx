import { useState } from 'react';
import { ChevronUp, RotateCcw } from 'lucide-react';
import { formatDualSize } from '../../utils/sizing';
import type {
  Category,
  CategorySlug,
  GenderTarget,
} from '../../types/product';

export interface ColorOption {
  name: string;
  hex: string;
}

export interface ProductFilterSidebarProps {
  categories: Category[];
  availableSizes: number[];
  availableColors: ColorOption[];
  maxPriceLimit: number;
  selectedCategories: CategorySlug[];
  onToggleCategory: (slug: CategorySlug) => void;
  selectedSizes: number[];
  onToggleSize: (size: number) => void;
  selectedColors: string[];
  onToggleColor: (colorName: string) => void;
  selectedGender: GenderTarget | 'all';
  onSelectGender: (gender: GenderTarget | 'all') => void;
  minPrice: number;
  maxPrice: number;
  onPriceChange: (min: number, max: number) => void;
  onlyNewArrivals: boolean;
  onToggleNewArrivals: (val: boolean) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

interface FilterAccordionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function FilterAccordion({
  title,
  defaultOpen = true,
  children,
}: FilterAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#E5E5E2] py-4 first:pt-0">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between text-left text-sm font-semibold text-[#151515] hover:text-[#E50914] transition-colors cursor-pointer"
      >
        <span>{title}</span>
        <ChevronUp
          className={`h-4 w-4 text-[#555555] transition-transform duration-200 ${
            isOpen ? '' : 'rotate-180'
          }`}
        />
      </button>

      {isOpen && <div className="mt-3.5">{children}</div>}
    </div>
  );
}

export function ProductFilterSidebar({
  categories,
  availableSizes,
  availableColors,
  maxPriceLimit,
  selectedCategories,
  onToggleCategory,
  selectedSizes,
  onToggleSize,
  selectedColors,
  onToggleColor,
  selectedGender,
  onSelectGender,
  minPrice,
  maxPrice,
  onPriceChange,
  onlyNewArrivals,
  onToggleNewArrivals,
  onResetFilters,
  hasActiveFilters,
}: ProductFilterSidebarProps) {
  return (
    <aside aria-label="Product filters" className="w-full select-none">
      {hasActiveFilters && (
        <div className="mb-4 pb-3 border-b border-[#E5E5E2] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#777777]">
            Active Filters
          </span>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E50914] hover:text-[#C9000D] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* 1. Product Type (Categories) */}
      <FilterAccordion title="Product type">
        <div className="space-y-2">
          {categories.map((cat) => {
            const checked = selectedCategories.includes(cat.slug);
            return (
              <label
                key={cat.id}
                className="flex items-center justify-between gap-2 text-xs sm:text-sm text-[#333333] hover:text-[#151515] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(cat.slug)}
                    className="h-4 w-4 rounded border-[#CCCCCC] accent-[#151515] cursor-pointer"
                  />
                  <span className={checked ? 'font-bold text-[#151515]' : ''}>
                    {cat.name}
                  </span>
                </span>
                <span className="text-[11px] text-[#888888]">
                  {cat.product_count}
                </span>
              </label>
            );
          })}

          <label className="flex items-center gap-2.5 pt-1 text-xs sm:text-sm text-[#333333] hover:text-[#151515] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyNewArrivals}
              onChange={(e) => onToggleNewArrivals(e.target.checked)}
              className="h-4 w-4 rounded border-[#CCCCCC] accent-[#E50914] cursor-pointer"
            />
            <span
              className={
                onlyNewArrivals ? 'font-bold text-[#E50914]' : 'font-medium'
              }
            >
              New Arrivals Only
            </span>
          </label>
        </div>
      </FilterAccordion>

      {/* 2. Size */}
      <FilterAccordion title="Size (UK / EU)">
        <div className="flex flex-wrap gap-1.5">
          {availableSizes.map((sz) => {
            const active = selectedSizes.includes(sz);
            const dual = formatDualSize(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => onToggleSize(sz)}
                className={`px-2.5 py-1.5 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#151515] bg-[#151515] text-white'
                    : 'border-[#DDDDDA] bg-white text-[#151515] hover:border-[#151515]'
                }`}
              >
                <span className="block text-xs font-bold leading-tight">
                  {dual.uk}
                </span>
                <span
                  className={`block text-[10px] leading-tight ${
                    active ? 'text-zinc-300' : 'text-[#777777]'
                  }`}
                >
                  {dual.eu}
                </span>
              </button>
            );
          })}
        </div>
      </FilterAccordion>

      {/* 3. Color */}
      <FilterAccordion title="Color">
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {availableColors.map((c) => {
            const active = selectedColors.includes(c.name);
            return (
              <label
                key={c.name}
                className="flex items-center gap-2.5 text-xs sm:text-sm text-[#333333] hover:text-[#151515] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => onToggleColor(c.name)}
                  className="h-4 w-4 rounded border-[#CCCCCC] accent-[#151515] cursor-pointer"
                />
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: c.hex }}
                />
                <span className={active ? 'font-bold text-[#151515]' : ''}>
                  {c.name}
                </span>
              </label>
            );
          })}
        </div>
      </FilterAccordion>

      {/* 4. Price */}
      <FilterAccordion title="Price">
        <div className="space-y-3">
          <input
            type="range"
            min={0}
            max={maxPriceLimit}
            step={100}
            value={maxPrice}
            onChange={(e) => onPriceChange(minPrice, Number(e.target.value))}
            aria-label="Maximum price filter"
            className="w-full h-1.5 bg-[#151515] rounded-lg appearance-none cursor-pointer accent-[#151515]"
          />

          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={maxPrice}
              value={minPrice}
              onChange={(e) =>
                onPriceChange(
                  Math.max(0, Math.min(Number(e.target.value) || 0, maxPrice)),
                  maxPrice
                )
              }
              aria-label="Minimum price"
              className="w-full h-9 rounded border border-[#222222] bg-white px-2.5 text-xs font-medium text-[#151515] focus:border-[#E50914] focus:outline-none no-spinner"
            />
            <span className="text-xs text-[#666666] shrink-0">to</span>
            <input
              type="number"
              min={minPrice}
              max={maxPriceLimit}
              value={maxPrice}
              onChange={(e) =>
                onPriceChange(
                  minPrice,
                  Math.max(minPrice, Number(e.target.value) || maxPriceLimit)
                )
              }
              aria-label="Maximum price"
              className="w-full h-9 rounded border border-[#222222] bg-white px-2.5 text-xs font-medium text-[#151515] focus:border-[#E50914] focus:outline-none no-spinner"
            />
          </div>
        </div>
      </FilterAccordion>

      {/* 5. Gender */}
      <FilterAccordion title="Gender" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'men', 'women', 'unisex'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onSelectGender(g)}
              className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                selectedGender === g
                  ? 'border-[#151515] bg-[#151515] text-white'
                  : 'border-[#DDDDDA] bg-white text-[#555555] hover:border-[#151515] hover:text-[#151515]'
              }`}
            >
              {g === 'all' ? 'All' : g}
            </button>
          ))}
        </div>
      </FilterAccordion>
    </aside>
  );
}
