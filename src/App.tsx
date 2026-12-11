import { lazy, Suspense, useEffect } from 'react';
import Lenis from 'lenis';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MobileBottomDock } from './components/layout/MobileBottomDock';
import { HeroSection } from './components/home/HeroSection';
import { CategorySection } from './components/home/CategorySection';
import { TrendingProducts } from './components/home/TrendingProducts';
import { BrandStory } from './components/home/BrandStory';
import { PromotionalSection } from './components/home/PromotionalSection';
import { NewArrivals } from './components/home/NewArrivals';
import { CommunitySection } from './components/home/CommunitySection';
import { SeoManager } from './components/seo/SeoManager';

const SearchOverlay = lazy(() =>
  import('./components/layout/SearchOverlay').then((m) => ({
    default: m.SearchOverlay,
  }))
);
const JerseyExperience = lazy(() =>
  import('./components/jersey/JerseyExperience').then((m) => ({
    default: m.JerseyExperience,
  }))
);
const CatalogPage = lazy(() =>
  import('./components/catalog/CatalogPage').then((m) => ({
    default: m.CatalogPage,
  }))
);
const ProductDetailPage = lazy(() =>
  import('./components/products/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);
const InfoPage = lazy(() =>
  import('./components/pages/InfoPage').then((m) => ({
    default: m.InfoPage,
  }))
);
const JerseyEnquiryModal = lazy(() =>
  import('./components/jersey/JerseyEnquiryModal').then((m) => ({
    default: m.JerseyEnquiryModal,
  }))
);
const ProductQuickView = lazy(() =>
  import('./components/products/ProductQuickView').then((m) => ({
    default: m.ProductQuickView,
  }))
);
const WishlistDrawer = lazy(() =>
  import('./components/wishlist/WishlistDrawer').then((m) => ({
    default: m.WishlistDrawer,
  }))
);
const AuthModal = lazy(() =>
  import('./components/auth/AuthModal').then((m) => ({
    default: m.AuthModal,
  }))
);
const AccountDrawer = lazy(() =>
  import('./components/account/AccountDrawer').then((m) => ({
    default: m.AccountDrawer,
  }))
);
const AdminDashboardModal = lazy(() =>
  import('./components/admin/AdminDashboardModal').then((m) => ({
    default: m.AdminDashboardModal,
  }))
);

function ToastBanner() {
  const { toastMessage, activeView } = useStore();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full bg-[#151515] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.25)]"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-white ${
              activeView === 'jersey' ? 'bg-[#0044FF]' : 'bg-[#E50914]'
            }`}
          >
            <Check className="h-3 w-3" />
          </span>
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StorefrontContent() {
  const { activeView } = useStore();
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

  const isJersey = activeView === 'jersey';

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isJersey ? 'bg-[#04060d] text-white' : 'bg-white text-[#151515]'
      }`}
    >
      <SeoManager />
      <Header />

      <Suspense fallback={null}>
        {isJersey ? (
          <main className="flex-1">
            <JerseyExperience />
          </main>
        ) : activeView === 'catalog' ? (
          <>
            <main className="flex-1">
              <CatalogPage />
            </main>
            <Footer />
          </>
        ) : activeView === 'product' ? (
          <>
            <main className="flex-1">
              <ProductDetailPage />
            </main>
            <Footer />
          </>
        ) : activeView === 'about' || activeView === 'contact' ? (
          <>
            <main className="flex-1">
              <InfoPage mode={activeView} />
            </main>
            <Footer />
          </>
        ) : (
          <>
            <main className="flex-1">
              <HeroSection />
              <CategorySection />
              <TrendingProducts />
              <BrandStory />
              <PromotionalSection />
              <NewArrivals />
              <CommunitySection />
            </main>
            <Footer />
          </>
        )}

        {/* Global Interactive Overlays & Drawers */}
        <JerseyEnquiryModal />
        <ProductQuickView />
        <WishlistDrawer />
        <SearchOverlay />
        <AuthModal />
        <AccountDrawer />
        <AdminDashboardModal />
      </Suspense>
      {!isJersey && <MobileBottomDock />}
      <ToastBanner />
    </div>
  );
}

export function App() {
  const isVercelHost =
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('.vercel.app');

  return (
    <AuthProvider>
      <StoreProvider>
        <StorefrontContent />
        {isVercelHost && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </StoreProvider>
    </AuthProvider>
  );
}

export default App;
