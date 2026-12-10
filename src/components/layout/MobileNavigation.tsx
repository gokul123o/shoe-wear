import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug, GenderTarget } from '../../types/product';
import { BrandLogo } from './BrandLogo';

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
  const { categories, activeView, setActiveView, openCatalogPage } =
    useStore();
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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 w-full max-w-xs bg-white border-l border-[#EEEEEE] p-6 flex flex-col justify-between z-10 overflow-y-auto shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#EEEEEE]">
                <BrandLogo variant="dark" showTagline />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close mobile menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F7F7] text-[#151515] hover:bg-[#EEEEEE] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => navigateTo(() => onScrollTo('hero'))}
                  className="flex items-center justify-between py-3 text-lg font-bold text-[#151515] hover:text-[#E50914] text-left cursor-pointer"
                >
                  <span>Home</span>
                  <ArrowRight className="h-4 w-4 text-[#777777]" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => onSelectGender('men'))}
                  className="flex items-center justify-between py-3 text-lg font-bold text-[#151515] hover:text-[#E50914] text-left cursor-pointer"
                >
                  <span>Men</span>
                  <ArrowRight className="h-4 w-4 text-[#777777]" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => onSelectGender('women'))}
                  className="flex items-center justify-between py-3 text-lg font-bold text-[#151515] hover:text-[#E50914] text-left cursor-pointer"
                >
                  <span>Women</span>
                  <ArrowRight className="h-4 w-4 text-[#777777]" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo(() => openCatalogPage({ onlyNewArrivals: true }))
                  }
                  className="flex items-center justify-between py-3 text-lg font-bold text-[#151515] hover:text-[#E50914] text-left cursor-pointer"
                >
                  <span>New Arrivals</span>
                  <ArrowRight className="h-4 w-4 text-[#777777]" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => setActiveView('jersey'))}
                  className={`flex items-center justify-between py-3 px-3 rounded-xl text-lg font-extrabold text-left cursor-pointer ${
                    activeView === 'jersey'
                      ? 'bg-[#0044FF] text-white'
                      : 'text-[#0044FF] hover:bg-[#0044FF]/10'
                  }`}
                >
                  <span>Jersey (KITS.DEX)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo(() => onScrollTo('our-story'))}
                  className="flex items-center justify-between py-3 text-lg font-bold text-[#151515] hover:text-[#E50914] text-left cursor-pointer"
                >
                  <span>Our Story</span>
                  <ArrowRight className="h-4 w-4 text-[#777777]" />
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-[#EEEEEE]">
                <p className="text-xs font-bold uppercase tracking-widest text-[#777777] mb-3">
                  Collections
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => navigateTo(() => onSelectCategory(cat.slug))}
                      className="rounded-xl border border-[#EEEEEE] bg-[#F7F7F7] px-3 py-2.5 text-left text-xs font-semibold text-[#151515] hover:border-[#E50914] hover:text-[#E50914] transition-colors cursor-pointer"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#EEEEEE] text-xs text-[#777777]">
              <p className="font-bold text-[#E50914]">{BRAND_CONFIG.tagline}</p>
              <p className="mt-1">{BRAND_CONFIG.subTagline}</p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
