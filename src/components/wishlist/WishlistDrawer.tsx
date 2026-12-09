import { AnimatePresence, motion } from 'motion/react';
import { Eye, Heart, Trash2, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';

export function WishlistDrawer() {
  const {
    wishlistProducts,
    wishlistCount,
    isWishlistOpen,
    closeWishlist,
    toggleWishlist,
    openQuickView,
  } = useStore();

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wishlist"
          className="fixed inset-0 z-50"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeWishlist}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-10 w-full max-w-md bg-[#0b0c10] border-l border-white/10 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Heart className="h-5 w-5 text-rose-400" />
                <h2 className="text-lg font-bold text-white">Wishlist</h2>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-zinc-300">
                  {wishlistCount}
                </span>
              </div>
              <button
                type="button"
                onClick={closeWishlist}
                aria-label="Close wishlist"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {wishlistProducts.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/[0.04] border border-white/10 text-zinc-500 mb-4">
                    <Heart className="h-7 w-7" />
                  </div>
                  <p className="text-base font-semibold text-white">
                    No saved silhouettes yet
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 max-w-xs">
                    Tap the heart icon on any sneaker to keep it here for quick
                    access.
                  </p>
                  <button
                    type="button"
                    onClick={closeWishlist}
                    className="mt-6 rounded-full bg-white px-6 py-2.5 text-xs sm:text-sm font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                  >
                    Discover Sneakers
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {wishlistProducts.map((product) => (
                    <li
                      key={product.id}
                      className="flex gap-4 rounded-2xl bg-[#111218] border border-white/[0.07] p-3.5"
                    >
                      <div className="h-20 w-24 shrink-0 rounded-xl bg-[#070709] flex items-center justify-center p-2">
                        <img
                          src={product.default_image}
                          alt={product.name}
                          className="h-full w-full object-contain sneaker-blend"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                              {product.category}
                            </p>
                            <h3 className="text-sm font-semibold text-white truncate">
                              {product.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            aria-label={`Remove ${product.name} from wishlist`}
                            className="text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <span className="text-sm font-bold text-white">
                            {formatPrice(product.price)}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              closeWishlist();
                              openQuickView(product);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Select Size</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
