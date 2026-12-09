import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag as BagIcon,
  Trash2,
  X,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useStore } from '../../context/StoreContext';

export function ShoppingBag() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    isBagOpen,
    closeBag,
    openCheckout,
    updateBagQuantity,
    removeFromBag,
  } = useStore();

  const handleCheckout = () => {
    openCheckout();
  };

  return (
    <AnimatePresence>
      {isBagOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          className="fixed inset-0 z-50"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeBag}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-10 w-full max-w-md bg-[#0b0c10] border-l border-white/10 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <BagIcon className="h-5 w-5 text-white" />
                <h2 className="text-lg font-bold text-white">Shopping Bag</h2>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-zinc-300">
                  {cartCount}
                </span>
              </div>
              <button
                type="button"
                onClick={closeBag}
                aria-label="Close shopping bag"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cartItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/[0.04] border border-white/10 text-zinc-500 mb-4">
                    <BagIcon className="h-7 w-7" />
                  </div>
                  <p className="text-base font-semibold text-white">
                    Your bag is empty
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 max-w-xs">
                    Explore our latest performance silhouettes and add your
                    favorite pair.
                  </p>
                  <button
                    type="button"
                    onClick={closeBag}
                    className="mt-6 rounded-full bg-white px-6 py-2.5 text-xs sm:text-sm font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cartItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex gap-4 rounded-2xl bg-[#111218] border border-white/[0.07] p-3.5"
                    >
                      <div className="h-20 w-24 shrink-0 rounded-xl bg-[#070709] flex items-center justify-center p-2">
                        <img
                          src={item.image_url}
                          alt={item.product_name}
                          className="h-full w-full object-contain sneaker-blend"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-white truncate">
                              {item.product_name}
                            </h3>
                            <p className="text-xs text-zinc-400 mt-0.5">
                              {item.color_name} • UK {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromBag(item.id)}
                            aria-label={`Remove ${item.product_name}`}
                            className="text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center rounded-full border border-white/10 bg-white/[0.03] px-1.5 h-8">
                            <button
                              type="button"
                              aria-label="Decrease item quantity"
                              onClick={() =>
                                updateBagQuantity(item.id, item.quantity - 1)
                              }
                              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold text-white tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase item quantity"
                              onClick={() =>
                                updateBagQuantity(item.id, item.quantity + 1)
                              }
                              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-white">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="border-t border-white/10 px-6 py-5 bg-[#090a0e] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400">Subtotal</span>
                  <span className="text-lg font-bold text-white">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="group w-full flex items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  <span>Checkout</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={closeBag}
                  className="w-full text-center text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer py-1"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
