import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug } from '../../types/product';
import { ProductCard } from '../products/ProductCard';

export function TrendingProducts() {
  const {
    products,
    categories,
    isCatalogLoading,
    activeCategory,
    setActiveCategory,
    activeGender,
    setActiveGender,
  } = useStore();
  const [showAll, setShowAll] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>(
    'default'
  );

  const filteredProducts = useMemo(() => {
    const base = products.filter((product) => {
      const matchCategory =
        activeCategory === 'all' || product.category === activeCategory;
      const matchGender =
        activeGender === 'all' ||
        product.gender === activeGender ||
        product.gender === 'unisex';
      if (activeCategory === 'all' && activeGender === 'all' && !showAll) {
        return product.is_trending;
      }
      return matchCategory && matchGender;
    });

    if (sortBy === 'price_asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [products, activeCategory, activeGender, showAll, sortBy]);

  const filterChips: Array<{ label: string; slug: CategorySlug | 'all' }> = [
    { label: 'All', slug: 'all' },
    ...categories.map((c) => ({ label: c.name, slug: c.slug })),
  ];

  return (
    <section
      id="trending"
      aria-labelledby="trending-heading"
      className="py-16 sm:py-24 bg-[#060608] border-t border-white/[0.05]"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-4">
            <h2
              id="trending-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              {activeGender !== 'all'
                ? `${activeGender === 'men' ? "Men's" : "Women's"} Footwear`
                : 'Trending Now'}
            </h2>
            <span className="h-[1px] w-10 sm:w-16 bg-white/20" />
          </div>

          <div className="flex items-center gap-4">
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'default' | 'price_asc' | 'price_desc'
                )
              }
              className="rounded-full border border-white/10 bg-[#0e0f14] px-3.5 py-1.5 text-xs font-medium text-zinc-300 focus:border-white/30 focus:outline-none cursor-pointer"
            >
              <option value="default">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setShowAll((prev) => !prev);
                setActiveCategory('all');
                setActiveGender('all');
              }}
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <span>{showAll ? 'Show Trending' : 'View All'}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Interactive Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-6">
          {filterChips.map((chip) => {
            const isActive = activeCategory === chip.slug;
            return (
              <button
                key={chip.slug}
                type="button"
                onClick={() => {
                  setActiveCategory(chip.slug);
                  if (chip.slug === 'all') setActiveGender('all');
                }}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-black shadow-sm'
                    : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            );
          })}

          {activeGender !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveGender('all')}
              className="shrink-0 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/25 transition-colors cursor-pointer"
            >
              {activeGender === 'men' ? 'Men' : 'Women'} ×
            </button>
          )}
        </div>

        {/* Loading Skeletons or Product Grid */}
        {isCatalogLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="rounded-2xl bg-[#0e0f14] border border-white/[0.07] p-4 animate-pulse"
              >
                <div className="aspect-[4/3] w-full rounded-xl bg-white/[0.04]" />
                <div className="mt-4 h-3 w-16 rounded bg-white/[0.06]" />
                <div className="mt-2 h-4 w-3/4 rounded bg-white/[0.08]" />
                <div className="mt-3 h-4 w-20 rounded bg-white/[0.06]" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#0d0e12] p-10 text-center">
            <p className="text-zinc-400 text-sm">
              No footwear found for this filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setActiveGender('all');
                setShowAll(true);
              }}
              className="mt-4 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
