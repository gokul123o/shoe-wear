import { useMemo, useState } from 'react';
import { ArrowLeft, SlidersHorizontal, Tag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug, GenderTarget } from '../../types/product';
import { ProductCard } from '../products/ProductCard';
import {
  ProductFilterSidebar,
  type ColorOption,
} from './ProductFilterSidebar';

export function CatalogPage() {
  const {
    products,
    categories,
    activeCategory,
    setActiveCategory,
    activeGender,
    setActiveGender,
    catalogOnlyNewArrivals,
    setCatalogOnlyNewArrivals,
    setActiveView,
  } = useStore();

  const maxProductPrice = useMemo(() => {
    const highest = products.reduce((max, p) => {
      const price = p.sale_price ?? p.price;
      return price > max ? price : max;
    }, 10000);
    return Math.ceil(highest / 500) * 500;
  }, [products]);

  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState<number>(maxProductPrice);
  const [sortBy, setSortBy] = useState<
    'featured' | 'newest' | 'price_asc' | 'price_desc'
  >('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync activeCategory from StoreContext as an array for multi-select sidebar
  const selectedCategories: CategorySlug[] = useMemo(() => {
    return activeCategory === 'all' ? [] : [activeCategory];
  }, [activeCategory]);

  const availableSizes = useMemo(() => {
    const set = new Set<number>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s.uk_size)));
    return Array.from(set).sort((a, b) => a - b);
  }, [products]);

  const availableColors = useMemo<ColorOption[]>(() => {
    const map = new Map<string, string>();
    products.forEach((p) =>
      p.variants.forEach((v) => {
        if (v.color_name && !map.has(v.color_name)) {
          map.set(v.color_name, v.color_hex || '#151515');
        }
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const effectiveMaxPrice = Math.min(maxPrice, maxProductPrice);

  const filteredProducts = useMemo(() => {
    const base = products.filter((product) => {
      if (catalogOnlyNewArrivals && !product.is_new_arrival) return false;

      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }

      if (
        activeGender !== 'all' &&
        product.gender !== activeGender &&
        product.gender !== 'unisex'
      ) {
        return false;
      }

      if (
        selectedSizes.length > 0 &&
        !product.sizes.some(
          (s) => s.in_stock && selectedSizes.includes(s.uk_size)
        )
      ) {
        return false;
      }

      if (
        selectedColors.length > 0 &&
        !product.variants.some((v) => selectedColors.includes(v.color_name))
      ) {
        return false;
      }

      const unitPrice = product.sale_price ?? product.price;
      if (unitPrice < minPrice || unitPrice > maxPrice) {
        return false;
      }

      return true;
    });

    if (sortBy === 'price_asc') {
      return [...base].sort(
        (a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price)
      );
    }
    if (sortBy === 'price_desc') {
      return [...base].sort(
        (a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price)
      );
    }
    if (sortBy === 'newest') {
      return [...base].sort(
        (a, b) => Number(b.is_new_arrival) - Number(a.is_new_arrival)
      );
    }
    return base;
  }, [
    products,
    catalogOnlyNewArrivals,
    selectedCategories,
    activeGender,
    selectedSizes,
    selectedColors,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const handleToggleCategory = (slug: CategorySlug) => {
    setActiveCategory(activeCategory === slug ? 'all' : slug);
  };

  const handleToggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleToggleColor = (colorName: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorName)
        ? prev.filter((c) => c !== colorName)
        : [...prev, colorName]
    );
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setActiveGender('all');
    setCatalogOnlyNewArrivals(false);
    setSelectedSizes([]);
    setSelectedColors([]);
    setMinPrice(0);
    setMaxPrice(maxProductPrice);
  };

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeGender !== 'all' ||
    catalogOnlyNewArrivals ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    minPrice > 0 ||
    maxPrice < maxProductPrice;

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);
  const pageTitle = catalogOnlyNewArrivals
    ? 'New Arrivals'
    : activeCategoryObj
      ? activeCategoryObj.name
      : activeGender === 'men'
        ? "Men's Footwear"
        : activeGender === 'women'
          ? "Women's Footwear"
          : 'Products';

  const pageEyebrow = catalogOnlyNewArrivals
    ? 'Fresh drops from the lab'
    : 'Browse our collection';

  const sidebarProps = {
    categories,
    availableSizes,
    availableColors,
    maxPriceLimit: maxProductPrice,
    selectedCategories,
    onToggleCategory: handleToggleCategory,
    selectedSizes,
    onToggleSize: handleToggleSize,
    selectedColors,
    onToggleColor: handleToggleColor,
    selectedGender: activeGender,
    onSelectGender: (g: GenderTarget | 'all') => setActiveGender(g),
    minPrice,
    maxPrice: effectiveMaxPrice,
    onPriceChange: (min: number, max: number) => {
      setMinPrice(min);
      setMaxPrice(max);
    },
    onlyNewArrivals: catalogOnlyNewArrivals,
    onToggleNewArrivals: setCatalogOnlyNewArrivals,
    onResetFilters: handleResetFilters,
    hasActiveFilters,
  };

  return (
    <section className="min-h-screen bg-[#FAF9F7] pt-24 sm:pt-32 pb-28 lg:pb-20 text-[#151515]">
      <div className="mx-auto max-w-[1440px] px-3.5 sm:px-8 lg:px-12">
        {/* Top Back Link */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setActiveView('sneakers')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#666666] hover:text-[#E50914] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Centered Editorial Header matching reference */}
        <div className="text-center max-w-xl mx-auto pb-10 sm:pb-12">
          <p className="text-xs sm:text-sm italic text-[#666666]">
            {pageEyebrow}
          </p>
          <h1 className="mt-1 text-3xl sm:text-5xl font-black tracking-tight text-[#151515]">
            {pageTitle}
          </h1>
          <div className="mt-3 flex items-center justify-center gap-2 text-[#AAAAAA]">
            <span className="h-px w-12 bg-[#DCDCD8]" />
            <Tag className="h-3.5 w-3.5 text-[#E50914]" />
            <span className="h-px w-12 bg-[#DCDCD8]" />
          </div>
        </div>

        {/* Mobile Filter Trigger & Sort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[#E5E5E2]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 border border-[#151515] bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#151515] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>
            <span className="text-xs sm:text-sm text-[#666666]">
              Showing <strong className="text-[#151515]">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </span>
          </div>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | 'featured'
                  | 'newest'
                  | 'price_asc'
                  | 'price_desc'
              )
            }
            className="border border-[#DCDCD8] bg-white px-3.5 py-2 text-xs font-semibold text-[#151515] focus:border-[#E50914] focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Main 2-Column Layout: Common Sidebar + Product Grid */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Desktop Left Filter Sidebar */}
          <div className="hidden lg:block w-[260px] shrink-0 border-r border-[#E5E5E2] pr-7">
            <ProductFilterSidebar {...sidebarProps} />
          </div>

          {/* Right Product Grid */}
          <div className="flex-1 min-w-0">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center">
                <p className="text-sm sm:text-base text-[#666666]">
                  No products found for selected filters.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#151515] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E50914] transition-colors cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Out Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-xs bg-[#FAF9F7] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E5E2]">
              <span className="text-sm font-black uppercase tracking-wider text-[#151515]">
                Filter Products
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#E5E5E2] text-[#151515] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ProductFilterSidebar {...sidebarProps} />
          </div>
        </div>
      )}
    </section>
  );
}
