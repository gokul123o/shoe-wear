import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Heart, Menu, Search, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug, GenderTarget } from '../../types/product';
import { BrandLogo } from './BrandLogo';
import { MobileNavigation } from './MobileNavigation';

export function Header() {
  const {
    activeView,
    setActiveView,
    categories,
    wishlistCount,
    openWishlist,
    openSearch,
    setActiveCategory,
    setActiveGender,
    openCatalogPage,
  } = useStore();
  const { isAuthenticated, openAuthModal, openAccount } = useAuth();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isCollectionsOpen, setIsCollectionsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isJerseyView = activeView === 'jersey';

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    if (activeView !== 'sneakers') {
      setActiveView('sneakers');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const isCatalogView = activeView !== 'sneakers' && activeView !== 'jersey';

  const handleGenderNav = (gender: GenderTarget | 'all') => {
    openCatalogPage({ gender });
  };

  const handleCategoryNav = (slug: CategorySlug) => {
    setIsCollectionsOpen(false);
    openCatalogPage({ category: slug });
  };

  const useLightText = isJerseyView || (!isScrolled && !isCatalogView);
  const headerBg = isJerseyView
    ? isScrolled
      ? 'bg-[#04060d]/90 backdrop-blur-xl border-b border-[#0044FF]/30 py-3'
      : 'bg-transparent py-4 sm:py-5'
    : isScrolled || isCatalogView
      ? 'bg-white/95 backdrop-blur-xl border-b border-[#EEEEEE] py-3 shadow-[0_8px_30px_rgba(0,0,0,0.06)]'
      : 'bg-transparent py-4 sm:py-5';

  const linkHoverClass = isJerseyView
    ? 'hover:text-[#60a5fa]'
    : isScrolled || isCatalogView
      ? 'hover:text-[#E50914]'
      : 'hover:text-white/80';

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${headerBg}`}
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
            aria-label="taperedx.in Home"
          >
            <BrandLogo variant={useLightText ? 'light' : 'dark'} showTagline />
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className={`hidden lg:flex items-center gap-7 text-sm font-semibold ${
              useLightText ? 'text-white' : 'text-[#151515]'
            }`}
          >
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('all');
                setActiveGender('all');
                scrollToSection('hero');
              }}
              className={`transition-colors ${linkHoverClass}`}
            >
              Home
            </a>

            <button
              type="button"
              onClick={() => handleGenderNav('men')}
              className={`transition-colors cursor-pointer ${linkHoverClass}`}
            >
              Men
            </button>

            <button
              type="button"
              onClick={() => handleGenderNav('women')}
              className={`transition-colors cursor-pointer ${linkHoverClass}`}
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
                className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer py-1 ${linkHoverClass}`}
              >
                <span>Collections</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isCollectionsOpen ? 'rotate-180' : ''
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
                    <div className="bg-white rounded-2xl p-2 shadow-xl border border-[#EEEEEE]">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryNav(cat.slug)}
                          className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm text-[#151515] hover:bg-[#F7F7F7] hover:text-[#E50914] transition-colors cursor-pointer"
                        >
                          <span className="font-semibold">{cat.name}</span>
                          <span className="text-[11px] text-[#777777]">
                            {cat.product_count} styles
                          </span>
                        </button>
                      ))}
                      <div className="my-1 border-t border-[#EEEEEE]" />
                      <button
                        type="button"
                        onClick={() => {
                          setIsCollectionsOpen(false);
                          openCatalogPage();
                        }}
                        className="w-full flex items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-bold uppercase tracking-wider text-[#E50914] hover:bg-[#F7F7F7] transition-colors cursor-pointer"
                      >
                        <span>All Products</span>
                        <span>→</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => openCatalogPage({ onlyNewArrivals: true })}
              className={`transition-colors cursor-pointer ${linkHoverClass}`}
            >
              New Arrivals
            </button>

            {/* Dedicated Jersey Collection Experience */}
            <button
              type="button"
              onClick={() => setActiveView('jersey')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                isJerseyView
                  ? 'bg-[#0044FF] text-white shadow-[0_0_20px_rgba(0,68,255,0.55)]'
                  : isScrolled
                    ? 'border border-[#0044FF]/30 text-[#0044FF] hover:bg-[#0044FF] hover:text-white'
                    : 'border border-white/35 bg-white/10 text-white hover:bg-[#0044FF] hover:border-[#0044FF]'
              }`}
            >
              Jersey
            </button>
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                useLightText
                  ? 'text-white hover:bg-white/15'
                  : 'text-[#151515] hover:bg-[#F7F7F7] hover:text-[#E50914]'
              }`}
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={openWishlist}
              aria-label={`Open wishlist (${wishlistCount} items)`}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                useLightText
                  ? 'text-white hover:bg-white/15'
                  : 'text-[#151515] hover:bg-[#F7F7F7] hover:text-[#E50914]'
              }`}
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && (
                <span
                  className={`absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                    isJerseyView
                      ? 'bg-[#0044FF] text-white'
                      : isScrolled
                        ? 'bg-[#E50914] text-white'
                        : 'bg-white text-[#E50914]'
                  }`}
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                isAuthenticated ? openAccount() : openAuthModal('login')
              }
              aria-label={isAuthenticated ? 'Open account' : 'Sign in'}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                useLightText
                  ? 'text-white hover:bg-white/15'
                  : 'text-[#151515] hover:bg-[#F7F7F7] hover:text-[#E50914]'
              }`}
            >
              <User className="h-[18px] w-[18px]" />
              {isAuthenticated && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              className={`flex lg:hidden h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                useLightText
                  ? 'text-white hover:bg-white/15'
                  : 'text-[#151515] hover:bg-[#F7F7F7]'
              }`}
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
