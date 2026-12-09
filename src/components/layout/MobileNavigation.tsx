import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug, GenderTarget } from '../../types/product';

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectGender: (gender: GenderTarget | 'all') => void;
  onSelectCategory: (slug: CategorySlug) => void;
  onScrollTo: (id: string) => void;
}

export function MobileNavigation({
  isOpen,
  onClose,
  onSelectGender,
  onSelectCategory,
  onScrollTo,
}: MobileNavigationProps) {
  const { categories } = useStore();
  const navigateTo = (fn: () => void) => {
    fn();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 w-full max-w-xs bg-[#0b0c10] border-l border-white/10 p-6 flex flex-col justify-between z-10 overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <span className="text-lg font-extrabold tracking-[0.14em] italic text-white">
                  {BRAND_CONFIG.name}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close mobile menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigateTo(() => onScrollTo('hero'))}
                  className="flex items-center justify-between py-3 text-lg font-semibold text-white text-left cursor-pointer"
                >
                  <span>Home</span>
                  <ArrowRight className="h-4 w-4 text-zinc-500" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => onSelectGender('men'))}
                  className="flex items-center justify-between py-3 text-lg font-semibold text-zinc-200 hover:text-white text-left cursor-pointer"
                >
                  <span>Men</span>
                  <ArrowRight className="h-4 w-4 text-zinc-500" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => onSelectGender('women'))}
                  className="flex items-center justify-between py-3 text-lg font-semibold text-zinc-200 hover:text-white text-left cursor-pointer"
                >
                  <span>Women</span>
                  <ArrowRight className="h-4 w-4 text-zinc-500" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => onScrollTo('new-arrivals'))}
                  className="flex items-center justify-between py-3 text-lg font-semibold text-zinc-200 hover:text-white text-left cursor-pointer"
                >
                  <span>New Arrivals</span>
                  <ArrowRight className="h-4 w-4 text-zinc-500" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => onScrollTo('our-story'))}
                  className="flex items-center justify-between py-3 text-lg font-semibold text-zinc-200 hover:text-white text-left cursor-pointer"
                >
                  <span>Our Story</span>
                  <ArrowRight className="h-4 w-4 text-zinc-500" />
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
                  Collections
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => navigateTo(() => onSelectCategory(cat.slug))}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 text-xs text-zinc-500">
              <p className="font-semibold text-zinc-300">{BRAND_CONFIG.tagline}</p>
              <p className="mt-1">{BRAND_CONFIG.subTagline}</p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
