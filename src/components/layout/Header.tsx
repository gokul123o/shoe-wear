import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug, GenderTarget } from '../../types/product';
import { MobileNavigation } from './MobileNavigation';

export function Header() {
  const {
    categories,
    cartCount,
    wishlistCount,
    openBag,
    openWishlist,
    openSearch,
    setActiveCategory,
    setActiveGender,
  } = useStore();
  const { isAuthenticated, openAuthModal, openAccount } = useAuth();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isCollectionsOpen, setIsCollectionsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleGenderNav = (gender: GenderTarget | 'all') => {
    setActiveGender(gender);
    setActiveCategory('all');
    scrollToSection('trending');
  };

  const handleCategoryNav = (slug: CategorySlug) => {
    setActiveCategory(slug);
    setActiveGender('all');
    setIsCollectionsOpen(false);
    scrollToSection('trending');
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
          isScrolled
            ? 'bg-[#08090d]/85 backdrop-blur-xl border-b border-white/[0.08] py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
            : 'bg-gradient-to-b from-[#060608]/90 via-[#060608]/40 to-transparent py-5'
        }`}
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
            className="flex items-center gap-2.5 group"
            aria-label={`${BRAND_CONFIG.name} Home`}
          >
            <svg
              width="28"
              height="22"
              viewBox="0 0 32 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-white transition-transform duration-300 group-hover:scale-105"
              aria-hidden="true"
            >
              <path
                d="M2 21L8.5 3H14.2L17.8 14.2L22.5 3H29.5L22.8 21H17.1L13.4 9.8L8.8 21H2Z"
                fill="currentColor"
              />
            </svg>
            <span className="text-lg sm:text-xl font-extrabold tracking-[0.14em] italic text-white">
              {BRAND_CONFIG.name}
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8 text-sm font-medium text-zinc-300"
          >
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('all');
                setActiveGender('all');
                scrollToSection('hero');
              }}
              className="hover:text-white transition-colors"
            >
              Home
            </a>

            <button
              type="button"
              onClick={() => handleGenderNav('men')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Men
            </button>

            <button
              type="button"
              onClick={() => handleGenderNav('women')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Women
            </button>

            {/* Collections Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setIsCollectionsOpen(true)}
              onMouseLeave={() => setIsCollectionsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsCollectionsOpen((o) => !o)}
                aria-expanded={isCollectionsOpen}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer py-1"
              >
                <span>Collections</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isCollectionsOpen ? 'rotate-180 text-white' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {isCollectionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-64"
                  >
                    <div className="glass-panel rounded-2xl p-2 shadow-2xl">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryNav(cat.slug)}
                          className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                        >
                          <span className="font-medium">{cat.name}</span>
                          <span className="text-[11px] text-zinc-500">
                            {cat.product_count} styles
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a
              href="#new-arrivals"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('new-arrivals');
              }}
              className="hover:text-white transition-colors"
            >
              New Arrivals
            </a>
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={openWishlist}
              aria-label={`Open wishlist (${wishlistCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-500 px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={openBag}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-black">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => (isAuthenticated ? openAccount() : openAuthModal('login'))}
              aria-label={isAuthenticated ? 'Open account' : 'Sign in'}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <User className="h-[18px] w-[18px]" />
              {isAuthenticated && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onSelectGender={handleGenderNav}
        onSelectCategory={handleCategoryNav}
        onScrollTo={scrollToSection}
      />
    </>
  );
}
