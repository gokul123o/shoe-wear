import { useEffect } from 'react';
import Lenis from 'lenis';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/layout/Header';
import { SearchOverlay } from './components/layout/SearchOverlay';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/home/HeroSection';
import { CategorySection } from './components/home/CategorySection';
import { TrendingProducts } from './components/home/TrendingProducts';
import { BrandStory } from './components/home/BrandStory';
import { PromotionalSection } from './components/home/PromotionalSection';
import { NewArrivals } from './components/home/NewArrivals';
import { ProductQuickView } from './components/products/ProductQuickView';
import { ShoppingBag } from './components/cart/ShoppingBag';
import { CheckoutModal } from './components/cart/CheckoutModal';
import { WishlistDrawer } from './components/wishlist/WishlistDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { AccountDrawer } from './components/account/AccountDrawer';
import { AdminDashboardModal } from './components/admin/AdminDashboardModal';

function ToastBanner() {
  const { toastMessage } = useStore();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-black shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
            <Check className="h-3 w-3" />
          </span>
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StorefrontContent() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  // Initialize Lenis smooth scrolling (respecting prefers-reduced-motion)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen bg-[#060608] text-white flex flex-col">
      <Header />

      <main className="flex-1">
        <HeroSection />
        <CategorySection />
        <TrendingProducts />
        <BrandStory />
        <PromotionalSection />
        <NewArrivals />
      </main>

      <Footer />

      {/* Global Interactive Overlays & Drawers */}
      <ProductQuickView />
      <ShoppingBag />
      <CheckoutModal />
      <WishlistDrawer />
      <SearchOverlay />
      <AuthModal />
      <AccountDrawer />
      <AdminDashboardModal />
      <ToastBanner />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <StorefrontContent />
        <Analytics />
        <SpeedInsights />
      </StoreProvider>
    </AuthProvider>
  );
}

export default App;
