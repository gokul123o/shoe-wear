import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { PRODUCTS as SEED_PRODUCTS } from '../data/products';
import { CATEGORIES as SEED_CATEGORIES } from '../data/categories';
import { HERO_SLIDES as SEED_HERO_SLIDES } from '../data/heroSlides';
import { useAuth } from './AuthContext';
import {
  deriveHeroSlidesFromProducts,
  fetchProducts,
} from '../services/productService';
import { fetchCategories } from '../services/categoryService';
import {
  addOrIncrementDbCartItem,
  fetchUserCart,
  mergeGuestCartWithDb,
  removeDbCartItem,
  updateDbCartItemQuantity,
} from '../services/cartService';
import {
  addToDbWishlist,
  fetchUserWishlistIds,
  removeFromDbWishlist,
} from '../services/wishlistService';
import { deriveJerseysFromProducts } from '../services/jerseyService';
import { invalidateQueryCache } from '../utils/queryCache';
import type { JerseyItem } from '../types/jersey';
import {
  buildCatalogPath,
  parsePathname,
  type AppRouteView,
} from '../utils/routes';
import type {
  CartItem,
  Category,
  CategorySlug,
  GenderTarget,
  HeroSlide,
  Product,
  ProductVariant,
} from '../types/product';

export type StorefrontView = AppRouteView;

export interface OpenCatalogOptions {
  category?: CategorySlug | 'all';
  gender?: GenderTarget | 'all';
  onlyNewArrivals?: boolean;
}

const CART_STORAGE_KEY = 'taperedx_cart_v1';
const WISHLIST_STORAGE_KEY = 'taperedx_wishlist_v1';

interface StoreContextValue {
  // Storefront View (Sneakers vs Dedicated Jersey Experience)
  activeView: StorefrontView;
  setActiveView: (view: StorefrontView) => void;

  // Jerseys
  jerseys: JerseyItem[];
  enquiryJersey: JerseyItem | null;
  openJerseyEnquiry: (jersey: JerseyItem) => void;
  closeJerseyEnquiry: () => void;

  // Catalog (Database-driven with graceful fallback)
  products: Product[];
  categories: Category[];
  heroSlides: HeroSlide[];
  isCatalogLoading: boolean;
  isUsingFallbackData: boolean;
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;

  // Cart
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isBagOpen: boolean;
  isCheckoutOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  addToBag: (
    product: Product,
    variant: ProductVariant,
    size: number,
    quantity?: number
  ) => Promise<void>;
  removeFromBag: (itemId: string) => Promise<void>;
  updateBagQuantity: (itemId: string, quantity: number) => Promise<void>;
  refreshCart: () => Promise<void>;
  clearBag: () => void;

  // Wishlist
  wishlistIds: string[];
  wishlistProducts: Product[];
  wishlistCount: number;
  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;

  // Quick View
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;

  // Search
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  // Catalog Filters & Dedicated Pages
  activeCategory: CategorySlug | 'all';
  setActiveCategory: (category: CategorySlug | 'all') => void;
  activeGender: GenderTarget | 'all';
  setActiveGender: (gender: GenderTarget | 'all') => void;
  catalogOnlyNewArrivals: boolean;
  setCatalogOnlyNewArrivals: (val: boolean) => void;
  openCatalogPage: (opts?: OpenCatalogOptions) => void;
  activeProductSlug: string | null;
  openProductPage: (product: Product) => void;

  // Toast feedback
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isConfigured } = useAuth();

  const initialRoute = useMemo(() => parsePathname(window.location.pathname), []);

  // View state
  const [activeView, setActiveViewState] = useState<StorefrontView>(
    initialRoute.view
  );
  const [jerseys, setJerseys] = useState<JerseyItem[]>([]);
  const [enquiryJersey, setEnquiryJersey] = useState<JerseyItem | null>(null);

  // Catalog state
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(SEED_HERO_SLIDES);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(isConfigured);
  const [isUsingFallbackData, setIsUsingFallbackData] = useState<boolean>(
    !isConfigured
  );
  const [catalogError, setCatalogError] = useState<string | null>(null);

  // Cart & Wishlist state
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    safeReadStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    safeReadStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const [activeCategory, setActiveCategory] = useState<CategorySlug | 'all'>(
    initialRoute.category
  );
  const [activeGender, setActiveGender] = useState<GenderTarget | 'all'>(
    initialRoute.gender
  );
  const [catalogOnlyNewArrivals, setCatalogOnlyNewArrivals] = useState(
    initialRoute.onlyNewArrivals
  );
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(
    initialRoute.productSlug
  );

  const setActiveView = useCallback((view: StorefrontView) => {
    setActiveViewState(view);
    const targetPath =
      view === 'jersey'
        ? '/jerseys'
        : view === 'about'
          ? '/about'
          : view === 'contact'
            ? '/contact'
            : view === 'sneakers'
              ? '/'
              : window.location.pathname;
    if (view !== 'catalog' && view !== 'product' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCatalogPage = useCallback((opts?: OpenCatalogOptions) => {
    const nextCategory = opts?.category ?? 'all';
    const nextGender = opts?.gender ?? 'all';
    const nextNew = Boolean(opts?.onlyNewArrivals);
    setActiveCategory(nextCategory);
    setActiveGender(nextGender);
    setCatalogOnlyNewArrivals(nextNew);
    setActiveProductSlug(null);
    setActiveViewState('catalog');

    const path = buildCatalogPath({
      category: nextCategory,
      gender: nextGender,
      onlyNewArrivals: nextNew,
    });
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProductPage = useCallback((product: Product) => {
    setActiveProductSlug(product.slug);
    setActiveViewState('product');
    setQuickViewProduct(null);
    const path = `/product/${encodeURIComponent(product.slug)}`;
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parsePathname(window.location.pathname);
      setActiveViewState(parsed.view);
      setActiveCategory(parsed.category);
      setActiveGender(parsed.gender);
      setCatalogOnlyNewArrivals(parsed.onlyNewArrivals);
      setActiveProductSlug(parsed.productSlug);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Load dynamic catalog from Supabase (single products query + categories query)
  const refreshCatalog = useCallback(async (forceRefresh = true) => {
    if (forceRefresh) {
      invalidateQueryCache();
    }
    setIsCatalogLoading(true);
    const [prodRes, catRes] = await Promise.all([
      fetchProducts(),
      fetchCategories(),
    ]);

    const sneakerProducts = prodRes.products.filter(
      (p) => p.category !== 'jersey'
    );
    const countsBySlug = new Map<string, number>();
    for (const p of sneakerProducts) {
      countsBySlug.set(p.category, (countsBySlug.get(p.category) ?? 0) + 1);
    }

    setProducts(sneakerProducts);
    setCategories(
      catRes.categories
        .filter((c) => c.slug !== 'jersey')
        .map((c) => ({
          ...c,
          product_count: countsBySlug.get(c.slug) ?? 0,
        }))
    );
    setHeroSlides(deriveHeroSlidesFromProducts(prodRes.products));
    setJerseys(deriveJerseysFromProducts(prodRes.products));
    setIsUsingFallbackData(prodRes.fromFallback);
    setCatalogError(prodRes.error);
    setIsCatalogLoading(false);
  }, []);

  useEffect(() => {
    refreshCatalog(false);
  }, [refreshCatalog]);

  // Persist guest cart/wishlist locally when signed out
  useEffect(() => {
    if (isAuthenticated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) return;
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // ignore
    }
  }, [wishlistIds, isAuthenticated]);

  const refreshCart = useCallback(async () => {
    if (!user || !isConfigured) return;
    const dbItems = await fetchUserCart(user.id);
    setCartItems(dbItems);
  }, [user, isConfigured]);

  // Sync & merge guest cart + wishlist when user logs in
  useEffect(() => {
    if (!user || !isConfigured) return;

    let cancelled = false;
    const syncOnLogin = async () => {
      const guestCart = safeReadStorage<CartItem[]>(CART_STORAGE_KEY, []);
      if (guestCart.length > 0) {
        await mergeGuestCartWithDb(guestCart);
        window.localStorage.removeItem(CART_STORAGE_KEY);
      }

      const [dbCart, dbWishlist] = await Promise.all([
        fetchUserCart(user.id),
        fetchUserWishlistIds(user.id),
      ]);

      if (!cancelled) {
        setCartItems(dbCart);
        setWishlistIds(dbWishlist);
      }
    };

    syncOnLogin();
    return () => {
      cancelled = true;
    };
  }, [user, isConfigured]);

  const addToBag = useCallback(
    async (
      product: Product,
      variant: ProductVariant,
      size: number,
      quantity = 1
    ) => {
      if (variant.stock_count <= 0) {
        showToast('This size and color is currently out of stock');
        return;
      }

      if (user && isConfigured) {
        try {
          await addOrIncrementDbCartItem(
            user.id,
            product.id,
            variant.id,
            quantity
          );
          await refreshCart();
          showToast(`Added ${product.name} (UK ${size}) to bag`);
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : 'Unable to add item to bag'
          );
        }
        return;
      }

      // Guest localStorage cart
      const compositeId = `${product.id}-${variant.id}-${size}`;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.id === compositeId);
        if (existing) {
          const nextQty = Math.min(
            existing.quantity + quantity,
            variant.stock_count
          );
          return prev.map((item) =>
            item.id === compositeId ? { ...item, quantity: nextQty } : item
          );
        }
        const effectivePrice =
          product.price + (variant.price_adjustment ?? 0);
        return [
          ...prev,
          {
            id: compositeId,
            product_id: product.id,
            variant_id: variant.id,
            product_name: product.name,
            category: product.category,
            color_name: variant.color_name,
            color_hex: variant.color_hex,
            size,
            price: effectivePrice,
            quantity: Math.min(quantity, variant.stock_count),
            max_stock: variant.stock_count,
            image_url: variant.image_url,
          },
        ];
      });
      showToast(`Added ${product.name} (UK ${size}) to bag`);
    },
    [user, isConfigured, refreshCart, showToast]
  );

  const removeFromBag = useCallback(
    async (itemId: string) => {
      if (user && isConfigured) {
        try {
          await removeDbCartItem(itemId);
          await refreshCart();
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : 'Unable to remove item'
          );
        }
        return;
      }
      setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    },
    [user, isConfigured, refreshCart, showToast]
  );

  const updateBagQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (user && isConfigured) {
        try {
          await updateDbCartItemQuantity(itemId, quantity);
          await refreshCart();
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : 'Unable to update quantity'
          );
        }
        return;
      }
      if (quantity <= 0) {
        setCartItems((prev) => prev.filter((item) => item.id !== itemId));
        return;
      }
      setCartItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          const capped = item.max_stock
            ? Math.min(quantity, item.max_stock)
            : quantity;
          return { ...item, quantity: capped };
        })
      );
    },
    [user, isConfigured, refreshCart, showToast]
  );

  const clearBag = useCallback(() => {
    setCartItems([]);
    window.localStorage.removeItem(CART_STORAGE_KEY);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      if (user && isConfigured) {
        try {
          if (exists) {
            await removeFromDbWishlist(user.id, productId);
            setWishlistIds((prev) => prev.filter((id) => id !== productId));
            showToast('Removed from wishlist');
          } else {
            await addToDbWishlist(user.id, productId);
            setWishlistIds((prev) => [...prev, productId]);
            showToast('Saved to wishlist');
          }
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : 'Wishlist update failed'
          );
        }
        return;
      }

      setWishlistIds((prev) => {
        if (prev.includes(productId)) {
          showToast('Removed from wishlist');
          return prev.filter((id) => id !== productId);
        }
        showToast('Saved to wishlist');
        return [...prev, productId];
      });
    },
    [wishlistIds, user, isConfigured, showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const value: StoreContextValue = {
    activeView,
    setActiveView: (view) => {
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    jerseys,
    enquiryJersey,
    openJerseyEnquiry: (jersey) => setEnquiryJersey(jersey),
    closeJerseyEnquiry: () => setEnquiryJersey(null),
    products,
    categories,
    heroSlides,
    isCatalogLoading,
    isUsingFallbackData,
    catalogError,
    refreshCatalog,
    cartItems,
    cartCount,
    cartSubtotal,
    isBagOpen,
    isCheckoutOpen,
    openBag: () => setIsBagOpen(true),
    closeBag: () => setIsBagOpen(false),
    openCheckout: () => {
      setIsBagOpen(false);
      setIsCheckoutOpen(true);
    },
    closeCheckout: () => setIsCheckoutOpen(false),
    addToBag,
    removeFromBag,
    updateBagQuantity,
    refreshCart,
    clearBag,
    wishlistIds,
    wishlistProducts,
    wishlistCount: wishlistIds.length,
    isWishlistOpen,
    openWishlist: () => setIsWishlistOpen(true),
    closeWishlist: () => setIsWishlistOpen(false),
    toggleWishlist,
    isInWishlist,
    quickViewProduct,
    openQuickView: (product) => setQuickViewProduct(product),
    closeQuickView: () => setQuickViewProduct(null),
    isSearchOpen,
    openSearch: () => setIsSearchOpen(true),
    closeSearch: () => setIsSearchOpen(false),
    activeCategory,
    setActiveCategory,
    activeGender,
    setActiveGender,
    catalogOnlyNewArrivals,
    setCatalogOnlyNewArrivals,
    openCatalogPage,
    activeProductSlug,
    openProductPage,
    toastMessage,
    showToast,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
