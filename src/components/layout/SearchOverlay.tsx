import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';

export function SearchOverlay() {
  const { products, isSearchOpen, closeSearch, openQuickView } = useStore();
  const [query, setQuery] = useState('');

  const handleClose = useCallback(() => {
    setQuery('');
    closeSearch();
  }, [closeSearch]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, handleClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search Footwear"
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#0e0f14] border border-white/15 p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <Search className="h-5 w-5 text-zinc-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sneakers, categories (e.g., Running, Velocity)..."
                className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-[55vh] overflow-y-auto space-y-2">
              {results.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No footwear matching &ldquo;{query}&rdquo;
                </p>
              ) : (
                results.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      handleClose();
                      openQuickView(product);
                    }}
                    className="w-full flex items-center justify-between gap-4 rounded-2xl p-2.5 hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-14 w-16 shrink-0 rounded-xl bg-[#070709] p-1.5 flex items-center justify-center">
                        <img
                          src={product.default_image}
                          alt={product.name}
                          className="h-full w-full object-contain sneaker-blend"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-zinc-400 capitalize truncate">
                          {product.category} • {product.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-zinc-200 shrink-0">
                      {formatPrice(product.price)}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
