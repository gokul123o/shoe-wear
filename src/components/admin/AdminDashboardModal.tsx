import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  ImagePlus,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { formatDualSize } from '../../utils/sizing';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import {
  deleteAdminCategory,
  deleteAdminProduct,
  deleteAdminVariant,
  deleteProductImage,
  fetchAdminOverviewStats,
  fetchAllAdminCategories,
  fetchAllAdminOrders,
  fetchAllAdminProducts,
  proposeAdminNegotiation,
  retryWhatsAppOrderNotification,
  setPrimaryProductImage,
  updateAdminOrderStatus,
  uploadProductImage,
  upsertAdminCategory,
  upsertAdminProduct,
  upsertAdminVariant,
  type AdminOverviewStats,
} from '../../services/adminService';
import type {
  CategoryRow,
  OrderStatus,
  OrderWithItems,
  ProductVariantRow,
  ProductWithRelations,
} from '../../types/database';

const INPUT_CLASS =
  'w-full h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none transition-colors no-spinner';

const LABEL_CLASS =
  'block text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1.5';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'pending_review',
  'contacted',
  'negotiating',
  'awaiting_customer_acceptance',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminDashboardModal() {
  const { isAdmin, isAdminOpen, closeAdmin } = useAuth();
  const { refreshCatalog, showToast } = useStore();

  const [tab, setTab] = useState<
    'overview' | 'orders' | 'products' | 'jerseys' | 'categories'
  >('overview');
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(
    null
  );
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Negotiation proposal form
  const [proposedAmount, setProposedAmount] = useState('');
  const [proposedDelivery, setProposedDelivery] = useState('0');
  const [negotiationMsg, setNegotiationMsg] = useState('');
  const [retryingWa, setRetryingWa] = useState(false);

  const [products, setProducts] = useState<ProductWithRelations[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [selectedProd, setSelectedProd] =
    useState<ProductWithRelations | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isSavingJersey, setIsSavingJersey] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const savingProductRef = useRef(false);
  const savingJerseyRef = useRef(false);
  const uploadingImagesRef = useRef(false);
  const addingCategoryRef = useRef(false);

  // Product form
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('5499');
  const [salePrice, setSalePrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [gender, setGender] = useState<'men' | 'women' | 'unisex'>('unisex');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Dynamic size builder for new products
  const [draftSizes, setDraftSizes] = useState<
    Array<{ size: number; stock: number }>
  >([
    { size: 6, stock: 10 },
    { size: 7, stock: 15 },
    { size: 8, stock: 15 },
    { size: 9, stock: 15 },
    { size: 10, stock: 12 },
  ]);
  const [customSizeInput, setCustomSizeInput] = useState('');

  // Variant quick-add form
  const [varSize, setVarSize] = useState('8');
  const [varColor, setVarColor] = useState('Obsidian Black');
  const [varHex, setVarHex] = useState('#18181b');
  const [varStock, setVarStock] = useState('15');

  // Image upload preview (supports creating new shoe with images & adding to existing)
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  // Category form
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Jersey form
  const [selectedJersey, setSelectedJersey] =
    useState<ProductWithRelations | null>(null);
  const [jerseyTeam, setJerseyTeam] = useState('');
  const [jerseySeason, setJerseySeason] = useState('2025/26');
  const [jerseyName, setJerseyName] = useState('');
  const [jerseySku, setJerseySku] = useState('');
  const [jerseyBasePrice, setJerseyBasePrice] = useState('1499');
  const [jerseySalePrice, setJerseySalePrice] = useState('');
  const [jerseyDesc, setJerseyDesc] = useState('');
  const [jerseyActive, setJerseyActive] = useState(true);
  const [jerseySizes, setJerseySizes] = useState<
    Array<{ label: 'S' | 'M' | 'L' | 'XL' | 'XXL'; chest: number; stock: number }>
  >([
    { label: 'S', chest: 36, stock: 12 },
    { label: 'M', chest: 38, stock: 15 },
    { label: 'L', chest: 40, stock: 15 },
    { label: 'XL', chest: 42, stock: 12 },
    { label: 'XXL', chest: 44, stock: 10 },
  ]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [prodsRes, catsRes, ordsRes, overviewRes] =
        await Promise.allSettled([
          fetchAllAdminProducts(),
          fetchAllAdminCategories(),
          fetchAllAdminOrders(),
          fetchAdminOverviewStats(),
        ]);

      const prods = prodsRes.status === 'fulfilled' ? prodsRes.value : [];
      const cats = catsRes.status === 'fulfilled' ? catsRes.value : [];
      const ords = ordsRes.status === 'fulfilled' ? ordsRes.value : [];
      const overview =
        overviewRes.status === 'fulfilled' ? overviewRes.value : null;

      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      if (overview) setStats(overview);

      if (selectedProd) {
        const refreshed = prods.find((p) => p.id === selectedProd.id) ?? null;
        setSelectedProd(refreshed);
      }
      if (selectedOrder) {
        const refreshedOrd =
          ords.find((o) => o.id === selectedOrder.id) ?? null;
        setSelectedOrder(refreshedOrd);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to load admin dashboard'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminOpen && isAdmin) {
      loadAdminData();
    } else if (!isAdminOpen) {
      // Clear any typed draft/queued images when leaving the dashboard
      setSelectedProd(null);
      setSelectedJersey(null);
      setName('');
      setSlug('');
      setSku('');
      setShortDescription('');
      setDescription('');
      setBasePrice('5499');
      setSalePrice('');
      setCategoryId('');
      setGender('unisex');
      setIsFeatured(false);
      setIsNewArrival(true);
      setIsBestSeller(false);
      setIsActive(true);
      setJerseyTeam('');
      setJerseySeason('2025/26');
      setJerseyName('');
      setJerseySku('');
      setJerseyBasePrice('1499');
      setJerseySalePrice('');
      setJerseyDesc('');
      setJerseyActive(true);
      setUploadFiles([]);
      setPreviewUrls([]);
      setCatName('');
      setCatSlug('');
      setCatDesc('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminOpen, isAdmin]);

  useEffect(() => {
    if (!isAdminOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isAdminOpen]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus =
        orderStatusFilter === 'all' || o.order_status === orderStatusFilter;
      const matchQuery =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        (o.customer_name ?? '').toLowerCase().includes(q) ||
        (o.customer_phone ?? '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  if (!isAdminOpen) return null;

  const populateProductForm = (p: ProductWithRelations | null) => {
    setSelectedProd(p);
    if (!p) {
      setName('');
      setSlug('');
      setSku('');
      setShortDescription('');
      setDescription('');
      setBasePrice('5499');
      setSalePrice('');
      setCategoryId(categories[0]?.id ?? '');
      setGender('unisex');
      setIsFeatured(false);
      setIsNewArrival(true);
      setIsBestSeller(false);
      setIsActive(true);
      setDraftSizes([
        { size: 6, stock: 10 },
        { size: 7, stock: 15 },
        { size: 8, stock: 15 },
        { size: 9, stock: 15 },
        { size: 10, stock: 12 },
      ]);
      return;
    }
    setName(p.name);
    setSlug(p.slug);
    setSku(p.sku);
    setShortDescription(p.short_description ?? '');
    setDescription(p.description ?? '');
    setBasePrice(String(p.base_price));
    setSalePrice(p.sale_price !== null ? String(p.sale_price) : '');
    setCategoryId(p.category_id ?? '');
    setGender(p.gender);
    setIsFeatured(p.is_featured);
    setIsNewArrival(p.is_new_arrival);
    setIsBestSeller(p.is_best_seller);
    setIsActive(p.is_active);
  };

  const jerseyCategory = categories.find(
    (c) => c.slug.toLowerCase() === 'jersey'
  );
  const jerseyProducts = jerseyCategory
    ? products.filter((p) => p.category_id === jerseyCategory.id)
    : products.filter((p) => p.sku?.startsWith('KITS-'));
  const shoeProducts = products.filter(
    (p) => !jerseyProducts.some((j) => j.id === p.id)
  );

  const JERSEY_SIZE_PRESETS: Array<{
    label: 'S' | 'M' | 'L' | 'XL' | 'XXL';
    chest: number;
  }> = [
    { label: 'S', chest: 36 },
    { label: 'M', chest: 38 },
    { label: 'L', chest: 40 },
    { label: 'XL', chest: 42 },
    { label: 'XXL', chest: 44 },
  ];

  const populateJerseyForm = (p: ProductWithRelations | null) => {
    setSelectedJersey(p);
    if (!p) {
      setJerseyTeam('');
      setJerseySeason('2025/26');
      setJerseyName('');
      setJerseySku('');
      setJerseyBasePrice('1499');
      setJerseySalePrice('');
      setJerseyDesc('');
      setJerseyActive(true);
      setJerseySizes([
        { label: 'S', chest: 36, stock: 12 },
        { label: 'M', chest: 38, stock: 15 },
        { label: 'L', chest: 40, stock: 15 },
        { label: 'XL', chest: 42, stock: 12 },
        { label: 'XXL', chest: 44, stock: 10 },
      ]);
      return;
    }

    const [teamPart, seasonPart] = (p.short_description ?? '')
      .split('·')
      .map((s) => s.trim());
    setJerseyTeam(teamPart || '');
    setJerseySeason(seasonPart || '2025/26');
    setJerseyName(p.name);
    setJerseySku(p.sku);
    setJerseyBasePrice(String(p.base_price));
    setJerseySalePrice(p.sale_price !== null ? String(p.sale_price) : '');
    setJerseyDesc(p.description ?? '');
    setJerseyActive(p.is_active);
  };

  const toggleJerseySize = (
    label: 'S' | 'M' | 'L' | 'XL' | 'XXL',
    chest: number
  ) => {
    setJerseySizes((prev) =>
      prev.some((s) => s.label === label)
        ? prev.filter((s) => s.label !== label)
        : [...prev, { label, chest, stock: 15 }].sort(
            (a, b) => a.chest - b.chest
          )
    );
  };

  const handleSaveJersey = async (e: FormEvent) => {
    e.preventDefault();
    if (savingJerseyRef.current) return;
    savingJerseyRef.current = true;
    setIsSavingJersey(true);
    try {
      let targetCatId = jerseyCategory?.id;
      if (!targetCatId) {
        const createdCat = await upsertAdminCategory({
          name: 'Jersey',
          slug: 'jersey',
          description: 'KITS.DEX Football Jerseys',
        });
        targetCatId = createdCat.id;
      }

      const computedSku =
        jerseySku.trim() || `KITS-${Date.now().toString().slice(-5)}`;
      const teamLabel = jerseyTeam.trim().toUpperCase() || 'KITS.DEX';
      const seasonLabel = jerseySeason.trim() || '2025/26';
      const slugBase = `${teamLabel}-${jerseyName}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const saved = await upsertAdminProduct({
        ...(selectedJersey ? { id: selectedJersey.id } : {}),
        name: jerseyName.trim(),
        slug: selectedJersey ? selectedJersey.slug : slugBase,
        sku: computedSku,
        short_description: `${teamLabel} · ${seasonLabel}`,
        description: jerseyDesc.trim() || null,
        base_price: Number(jerseyBasePrice),
        sale_price: jerseySalePrice ? Number(jerseySalePrice) : null,
        category_id: targetCatId,
        gender: 'unisex',
        is_featured: false,
        is_new_arrival: true,
        is_best_seller: false,
        is_active: jerseyActive,
      });

      if (!selectedJersey && jerseySizes.length > 0) {
        for (const sz of jerseySizes) {
          await upsertAdminVariant({
            product_id: saved.id,
            size: sz.chest,
            color_name: teamLabel,
            color_code: '#0044FF',
            sku: `${computedSku}-${sz.label}`,
            stock_quantity: sz.stock,
          });
        }
      }

      if (uploadFiles.length > 0) {
        const existingCount = selectedJersey?.product_images.length ?? 0;
        for (let i = 0; i < uploadFiles.length; i++) {
          await uploadProductImage(saved.id, uploadFiles[i], {
            isPrimary: existingCount === 0 && i === 0,
            displayOrder: existingCount + i,
          });
        }
        setUploadFiles([]);
        setPreviewUrls([]);
      }

      if (!selectedJersey) {
        populateJerseyForm(null);
      }
      showToast(`Saved jersey ${saved.name}`);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Jersey save failed');
    } finally {
      savingJerseyRef.current = false;
      setIsSavingJersey(false);
    }
  };

  const toggleDraftSize = (size: number) => {
    setDraftSizes((prev) => {
      const exists = prev.some((s) => s.size === size);
      if (exists) {
        return prev.filter((s) => s.size !== size);
      }
      return [...prev, { size, stock: Number(varStock) || 15 }].sort(
        (a, b) => a.size - b.size
      );
    });
  };

  const handleAddCustomDraftSize = () => {
    const parsed = Number(customSizeInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setDraftSizes((prev) => {
      if (prev.some((s) => s.size === parsed)) return prev;
      return [...prev, { size: parsed, stock: Number(varStock) || 15 }].sort(
        (a, b) => a.size - b.size
      );
    });
    setCustomSizeInput('');
  };

  const updateDraftSizeStock = (size: number, stock: number) => {
    setDraftSizes((prev) =>
      prev.map((s) => (s.size === size ? { ...s, stock: Math.max(0, stock) } : s))
    );
  };

  const selectOrderForEdit = (ord: OrderWithItems) => {
    setSelectedOrder(ord);
    setProposedAmount(String(ord.negotiated_amount ?? ord.total_amount));
    setProposedDelivery(String(ord.delivery_charge ?? ord.shipping_amount ?? 0));
    setNegotiationMsg('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (savingProductRef.current) return;
    savingProductRef.current = true;
    setIsSavingProduct(true);
    try {
      const computedSku = sku || `TPX-${Date.now().toString().slice(-5)}`;
      const saved = await upsertAdminProduct({
        ...(selectedProd ? { id: selectedProd.id } : {}),
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
        sku: computedSku,
        short_description: shortDescription.trim() || null,
        description: description.trim() || null,
        base_price: Number(basePrice),
        sale_price: salePrice ? Number(salePrice) : null,
        category_id: categoryId || null,
        gender,
        is_featured: isFeatured,
        is_new_arrival: isNewArrival,
        is_best_seller: isBestSeller,
        is_active: isActive,
      });

      // Create selected dynamic sizes automatically when creating a new shoe
      if (!selectedProd && draftSizes.length > 0) {
        const colorCode = varColor.slice(0, 3).toUpperCase() || 'STD';
        for (const item of draftSizes) {
          await upsertAdminVariant({
            product_id: saved.id,
            size: item.size,
            color_name: varColor || 'Obsidian Black',
            color_code: varHex || '#18181b',
            sku: `${computedSku}-${item.size}-${colorCode}`,
            stock_quantity: item.stock,
          });
        }
      }

      // Upload any queued images right away (works for both New Shoe and Edit Shoe)
      if (uploadFiles.length > 0) {
        const existingCount = selectedProd?.product_images.length ?? 0;
        for (let i = 0; i < uploadFiles.length; i++) {
          await uploadProductImage(saved.id, uploadFiles[i], {
            isPrimary: existingCount === 0 && i === 0,
            displayOrder: existingCount + i,
          });
        }
        setUploadFiles([]);
        setPreviewUrls([]);
      }

      if (!selectedProd) {
        populateProductForm(null);
      }
      showToast(`Saved ${saved.name}`);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
    } finally {
      savingProductRef.current = false;
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteAdminProduct(id);
      populateProductForm(null);
      showToast('Product deleted');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleAddVariant = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProd) return;
    try {
      await upsertAdminVariant({
        product_id: selectedProd.id,
        size: Number(varSize),
        color_name: varColor,
        color_code: varHex,
        sku: `${selectedProd.sku}-${varSize}-${varColor
          .slice(0, 3)
          .toUpperCase()}`,
        stock_quantity: Number(varStock),
      });
      showToast(`Added UK ${varSize} (${varColor})`);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Variant save failed');
    }
  };

  const handleAdjustVariantStock = async (
    variant: ProductVariantRow,
    delta: number
  ) => {
    const nextStock = Math.max(0, variant.stock_quantity + delta);
    try {
      await upsertAdminVariant({
        id: variant.id,
        product_id: variant.product_id,
        size: variant.size,
        color_name: variant.color_name,
        color_code: variant.color_code,
        sku: variant.sku,
        stock_quantity: nextStock,
      });
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Stock update failed');
    }
  };

  const handleDeleteVariant = async (variantId: string) => {
    try {
      await deleteAdminVariant(variantId);
      showToast('Size variant removed');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleFilesChange = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    const uniqueNew = incoming.filter(
      (file) =>
        !uploadFiles.some(
          (existing) =>
            existing.name === file.name &&
            existing.size === file.size &&
            existing.lastModified === file.lastModified
        )
    );
    if (uniqueNew.length === 0) return;

    setUploadFiles((prev) => [...prev, ...uniqueNew]);

    uniqueNew.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () =>
        setPreviewUrls((prev) => [...prev, String(reader.result)]);
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveQueuedImage = (idx: number) => {
    setUploadFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUploadImagesNow = async () => {
    if (!selectedProd || uploadFiles.length === 0 || uploadingImagesRef.current)
      return;
    uploadingImagesRef.current = true;
    setIsUploadingImages(true);
    try {
      const existingCount = selectedProd.product_images.length;
      for (let i = 0; i < uploadFiles.length; i++) {
        await uploadProductImage(selectedProd.id, uploadFiles[i], {
          isPrimary: existingCount === 0 && i === 0,
          displayOrder: existingCount + i,
        });
      }
      setUploadFiles([]);
      setPreviewUrls([]);
      showToast('Images uploaded to Supabase Storage');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      uploadingImagesRef.current = false;
      setIsUploadingImages(false);
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (addingCategoryRef.current) return;
    addingCategoryRef.current = true;
    setIsAddingCategory(true);
    try {
      await upsertAdminCategory({
        name: catName,
        slug: catSlug || catName.toLowerCase().replace(/\s+/g, '-'),
        description: catDesc,
        display_order: categories.length + 1,
      });
      setCatName('');
      setCatSlug('');
      setCatDesc('');
      showToast('Category added');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Category save failed');
    } finally {
      addingCategoryRef.current = false;
      setIsAddingCategory(false);
    }
  };

  const handleDeleteCategory = async (categoryIdToDelete: string, categoryName: string) => {
    try {
      await deleteAdminCategory(categoryIdToDelete);
      showToast(`Deleted category "${categoryName}"`);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Category delete failed');
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    nextStatus: OrderStatus
  ) => {
    try {
      await updateAdminOrderStatus(orderId, nextStatus);
      showToast(`Order status updated to ${nextStatus.replaceAll('_', ' ')}`);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleProposeNegotiation = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !proposedAmount) return;
    try {
      await proposeAdminNegotiation(
        selectedOrder.id,
        Number(proposedAmount),
        Number(proposedDelivery || 0),
        negotiationMsg
      );
      setNegotiationMsg('');
      showToast(
        'Proposal recorded — awaiting customer acceptance on their account.'
      );
      await loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Proposal failed');
    }
  };

  const handleRetryWhatsApp = async (orderId: string) => {
    setRetryingWa(true);
    try {
      const res = await retryWhatsAppOrderNotification(orderId);
      if (res.ok) {
        showToast('WhatsApp notification sent!');
      } else {
        showToast(res.error ?? 'WhatsApp delivery failed — check Edge Function secrets.');
      }
      await loadAdminData();
    } finally {
      setRetryingWa(false);
    }
  };

  const toggleFlags = [
    { label: 'Featured (Hero)', checked: isFeatured, set: setIsFeatured },
    { label: 'New Arrival', checked: isNewArrival, set: setIsNewArrival },
    { label: 'Best Seller', checked: isBestSeller, set: setIsBestSeller },
    { label: 'Active', checked: isActive, set: setIsActive },
  ];

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin Dashboard"
        data-lenis-prevent
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 overscroll-contain"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAdmin}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          className="relative z-10 w-full max-w-6xl h-[92vh] rounded-3xl bg-[#0b0c10] border border-white/15 flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <h2 className="text-lg font-bold text-white">taperedx.in Admin</h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'overview', label: 'Overview' },
                    { id: 'orders', label: `Orders (${orders.length})` },
                    { id: 'products', label: `Shoes (${shoeProducts.length})` },
                    { id: 'jerseys', label: `Jerseys (${jerseyProducts.length})` },
                    {
                      id: 'categories',
                      label: `Categories (${categories.length})`,
                    },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      tab === t.id
                        ? 'bg-white text-black'
                        : 'bg-white/5 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={closeAdmin}
              aria-label="Close admin panel"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!isAdmin ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <ShieldAlert className="h-12 w-12 text-rose-400 mb-3" />
              <p className="text-base font-bold text-white">
                Administrator Role Required
              </p>
              <p className="text-xs text-zinc-400 mt-1 max-w-md">
                Access is enforced by Supabase Row Level Security policies. Only
                accounts with role &ldquo;admin&rdquo; in public.profiles can
                access admin operations.
              </p>
            </div>
          ) : tab === 'overview' ? (
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Orders',
                    value: String(stats?.totalOrders ?? 0),
                  },
                  {
                    label: 'Pending Review',
                    value: String(stats?.pendingOrders ?? 0),
                  },
                  {
                    label: 'Confirmed & Shipped',
                    value: String(stats?.confirmedOrders ?? 0),
                  },
                  {
                    label: 'Under Negotiation',
                    value: String(stats?.negotiatingOrders ?? 0),
                  },
                  {
                    label: 'Total Sales',
                    value: formatPrice(stats?.totalSales ?? 0),
                  },
                  {
                    label: 'Customers',
                    value: String(stats?.totalCustomers ?? 0),
                  },
                  {
                    label: 'Low-Stock Variants (≤5)',
                    value: String(stats?.lowStockCount ?? 0),
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl bg-[#111218] border border-white/10 p-4"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-white">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#111218] border border-white/10 p-5">
                <h3 className="text-sm font-bold text-white mb-3">
                  Recent Orders &amp; WhatsApp Delivery Status
                </h3>
                {orders.length === 0 ? (
                  <p className="text-xs text-zinc-500">No orders placed yet.</p>
                ) : (
                  <div className="space-y-2">
                    {orders.slice(0, 6).map((ord) => (
                      <div
                        key={ord.id}
                        onClick={() => {
                          selectOrderForEdit(ord);
                          setTab('orders');
                        }}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0b0c10] border border-white/[0.06] p-3 hover:border-white/25 cursor-pointer"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">
                            #{ord.order_number} • {ord.customer_name}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {ord.order_status.replaceAll('_', ' ')} •{' '}
                            {formatPrice(ord.total_amount)}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                            ord.whatsapp_notification_status === 'sent'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : ord.whatsapp_notification_status === 'failed'
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          WA: {ord.whatsapp_notification_status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : tab === 'orders' ? (
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Left Order List */}
              <div className="lg:col-span-5 border-r border-white/10 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-white/10 space-y-2.5">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Search #NEX-... or customer..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="w-full h-9 rounded-xl border border-white/15 bg-[#12141b] pl-9 pr-3 text-xs text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/15 bg-[#12141b] px-3 text-xs text-white focus:border-white/40 focus:outline-none"
                  >
                    <option value="all">All Order Statuses</option>
                    {ALL_ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.replaceAll('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {filteredOrders.map((ord) => (
                    <button
                      key={ord.id}
                      type="button"
                      onClick={() => selectOrderForEdit(ord)}
                      className={`w-full rounded-xl p-3 text-left transition-colors cursor-pointer ${
                        selectedOrder?.id === ord.id
                          ? 'bg-white/10 border border-white/25'
                          : 'bg-[#111218] border border-white/[0.06] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">
                          #{ord.order_number}
                        </span>
                        <span className="text-xs font-bold text-white">
                          {formatPrice(ord.total_amount)}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                        {ord.customer_name} • {ord.customer_phone}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[10px]">
                        <span className="rounded-full bg-white/10 px-2 py-0.5 uppercase text-zinc-200">
                          {ord.order_status.replaceAll('_', ' ')}
                        </span>
                        <span
                          className={
                            ord.whatsapp_notification_status === 'sent'
                              ? 'text-emerald-400'
                              : ord.whatsapp_notification_status === 'failed'
                                ? 'text-rose-400'
                                : 'text-amber-300'
                          }
                        >
                          WA: {ord.whatsapp_notification_status}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Order Detail & Negotiation */}
              <div className="lg:col-span-7 overflow-y-auto p-6 space-y-5">
                {!selectedOrder ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500">
                    <PackageCheck className="h-10 w-10 mb-2" />
                    <p className="text-sm">
                      Select an order to review details, update status, or
                      propose a negotiated price.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          Order #{selectedOrder.order_number}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Placed{' '}
                          {new Date(selectedOrder.created_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Update order status"
                          value={selectedOrder.order_status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(
                              selectedOrder.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="h-9 rounded-xl border border-white/15 bg-[#12141b] px-3 text-xs font-semibold text-white focus:outline-none"
                        >
                          {ALL_ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st.replaceAll('_', ' ')}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* WhatsApp Notification Status & Retry */}
                    <div className="rounded-2xl bg-[#111218] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        <p className="font-semibold text-white flex items-center gap-2">
                          <span>WhatsApp Business Notification:</span>
                          <span
                            className={`uppercase ${
                              selectedOrder.whatsapp_notification_status ===
                              'sent'
                                ? 'text-emerald-400'
                                : selectedOrder.whatsapp_notification_status ===
                                    'failed'
                                  ? 'text-rose-400'
                                  : 'text-amber-300'
                            }`}
                          >
                            {selectedOrder.whatsapp_notification_status}
                          </span>
                        </p>
                        {selectedOrder.whatsapp_last_error && (
                          <p className="text-[11px] text-rose-300 mt-1 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            <span>{selectedOrder.whatsapp_last_error}</span>
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={retryingWa}
                        onClick={() => handleRetryWhatsApp(selectedOrder.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${retryingWa ? 'animate-spin' : ''}`}
                        />
                        <span>Retry Notification</span>
                      </button>
                    </div>

                    {/* Customer & Address */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="rounded-2xl bg-[#111218] border border-white/10 p-4 space-y-1">
                        <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                          Customer
                        </p>
                        <p className="font-bold text-white">
                          {selectedOrder.customer_name}
                        </p>
                        <p className="text-zinc-300">
                          {selectedOrder.customer_phone}
                        </p>
                        <p className="text-zinc-400">
                          {selectedOrder.customer_email}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#111218] border border-white/10 p-4 space-y-1">
                        <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                          Delivery Address
                        </p>
                        <p className="text-zinc-200">
                          {[
                            selectedOrder.shipping_address?.building_name,
                            selectedOrder.shipping_address?.line1,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                        <p className="text-zinc-400">
                          {selectedOrder.shipping_address?.city},{' '}
                          {selectedOrder.shipping_address?.state} —{' '}
                          {selectedOrder.shipping_address?.postal_code}
                        </p>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="rounded-2xl bg-[#111218] border border-white/10 p-4 space-y-2">
                      <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                        Items
                      </p>
                      {selectedOrder.order_items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-xs text-zinc-200"
                        >
                          <span>
                            {item.quantity}× {item.product_name} (UK{' '}
                            {item.selected_size}, {item.selected_color})
                          </span>
                          <span className="font-semibold">
                            {formatPrice(item.total_price)}
                          </span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold text-white">
                        <span>Current Total</span>
                        <span>{formatPrice(selectedOrder.total_amount)}</span>
                      </div>
                    </div>

                    {/* Price Negotiation Form */}
                    <form
                      onSubmit={handleProposeNegotiation}
                      className="rounded-2xl bg-[#111218] border border-[#E50914]/35 p-4 space-y-3"
                    >
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                        Propose Revised / Negotiated Price
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={LABEL_CLASS}>
                            Proposed Total (₹)
                          </label>
                          <input
                            type="number"
                            inputMode="decimal"
                            required
                            value={proposedAmount}
                            onChange={(e) => setProposedAmount(e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>
                            Delivery Charge (₹)
                          </label>
                          <input
                            type="number"
                            inputMode="decimal"
                            value={proposedDelivery}
                            onChange={(e) =>
                              setProposedDelivery(e.target.value)
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>
                          Negotiation Note to Customer
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Approved bulk discount + complimentary express delivery"
                          value={negotiationMsg}
                          onChange={(e) => setNegotiationMsg(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
                      >
                        Send Proposal (Awaiting Customer Acceptance)
                      </button>

                      {(selectedOrder.order_negotiations ?? []).length > 0 && (
                        <div className="pt-3 border-t border-white/10 space-y-1.5">
                          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                            Negotiation History
                          </p>
                          {(selectedOrder.order_negotiations ?? []).map(
                            (neg) => (
                              <div
                                key={neg.id}
                                className="flex items-center justify-between text-[11px] text-zinc-300"
                              >
                                <span>
                                  {formatPrice(neg.previous_amount)} →{' '}
                                  <strong className="text-white">
                                    {formatPrice(neg.proposed_amount)}
                                  </strong>{' '}
                                  {neg.message ? `(${neg.message})` : ''}
                                </span>
                                <span
                                  className={
                                    neg.customer_accepted === true
                                      ? 'text-emerald-400'
                                      : neg.customer_accepted === false
                                        ? 'text-rose-400'
                                        : 'text-amber-300'
                                  }
                                >
                                  {neg.customer_accepted === true
                                    ? 'Accepted'
                                    : neg.customer_accepted === false
                                      ? 'Declined'
                                      : 'Pending'}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </form>
                  </>
                )}
              </div>
            </div>
          ) : tab === 'categories' ? (
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={handleAddCategory}
                className="rounded-2xl bg-[#111218] border border-white/10 p-5 space-y-4 h-fit"
              >
                <h3 className="text-sm font-bold text-white">Add Category</h3>
                <div>
                  <label className={LABEL_CLASS}>Category Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Trail"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug</label>
                  <input
                    type="text"
                    placeholder="Auto-generated if blank"
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Description</label>
                  <input
                    type="text"
                    placeholder="Short category tagline"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isAddingCategory}
                  className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isAddingCategory ? 'Saving...' : 'Save Category'}
                </button>
              </form>

              <div className="space-y-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-[#111218] border border-white/10 p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {cat.name}
                      </p>
                      <p className="text-xs text-zinc-400">/{cat.slug}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] rounded-full bg-emerald-500/15 text-emerald-300 px-2.5 py-0.5">
                        {cat.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        aria-label={`Delete category ${cat.name}`}
                        title={`Delete ${cat.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'jerseys' ? (
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Left Jersey List */}
              <div className="lg:col-span-4 border-r border-white/10 overflow-y-auto p-4 space-y-2">
                <button
                  type="button"
                  onClick={() => populateJerseyForm(null)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#0044FF]/60 bg-[#0044FF]/10 py-2.5 text-xs font-semibold text-blue-200 hover:bg-[#0044FF]/20 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Jersey</span>
                </button>

                {jerseyProducts.length === 0 && (
                  <p className="text-xs text-zinc-500 text-center py-4">
                    No jerseys in database yet. Create your first KITS.DEX jersey!
                  </p>
                )}

                {jerseyProducts.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => populateJerseyForm(j)}
                    className={`w-full flex items-center justify-between rounded-xl p-3 text-left transition-colors cursor-pointer ${
                      selectedJersey?.id === j.id
                        ? 'bg-[#0044FF]/20 border border-[#0044FF]/60'
                        : 'bg-[#111218] border border-white/[0.06] hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-sm font-semibold text-white truncate">
                        {j.name}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {j.short_description || j.sku} •{' '}
                        {formatPrice(j.base_price)}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                        j.is_active
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-zinc-700/40 text-zinc-400'
                      }`}
                    >
                      {j.is_active ? 'Active' : 'Archived'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Right Jersey Editor */}
              <div className="lg:col-span-8 overflow-y-auto p-6 space-y-6">
                <form onSubmit={handleSaveJersey} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">
                      {selectedJersey
                        ? `Edit Jersey: ${selectedJersey.name}`
                        : 'Create New Jersey (KITS.DEX)'}
                    </h3>
                    {selectedJersey && (
                      <button
                        type="button"
                        onClick={async () => {
                          await handleDeleteProduct(selectedJersey.id);
                          populateJerseyForm(null);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className={LABEL_CLASS}>Club / Team Name</label>
                      <input
                        type="text"
                        required
                        placeholder="REAL MADRID"
                        value={jerseyTeam}
                        onChange={(e) => setJerseyTeam(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Season</label>
                      <input
                        type="text"
                        required
                        placeholder="2025/26"
                        value={jerseySeason}
                        onChange={(e) => setJerseySeason(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Jersey Name</label>
                      <input
                        type="text"
                        required
                        placeholder="2025/26 Home Jersey"
                        value={jerseyName}
                        onChange={(e) => setJerseyName(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className={LABEL_CLASS}>SKU</label>
                      <input
                        type="text"
                        placeholder="KITS-RMA-2526"
                        value={jerseySku}
                        onChange={(e) => setJerseySku(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Base Price (₹)</label>
                      <input
                        type="number"
                        required
                        value={jerseyBasePrice}
                        onChange={(e) => setJerseyBasePrice(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Sale Price (₹)</label>
                      <input
                        type="number"
                        placeholder="Optional"
                        value={jerseySalePrice}
                        onChange={(e) => setJerseySalePrice(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Jersey Description</label>
                    <textarea
                      rows={3}
                      placeholder="Match-grade breathable fabric, embroidered crest..."
                      value={jerseyDesc}
                      onChange={(e) => setJerseyDesc(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#12141b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none resize-y"
                    />
                  </div>

                  {!selectedJersey && (
                    <div className="rounded-2xl border border-white/10 bg-[#111218] p-4 space-y-3">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 block">
                        Jersey Sizes &amp; Stock
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {JERSEY_SIZE_PRESETS.map((preset) => {
                          const active = jerseySizes.some(
                            (s) => s.label === preset.label
                          );
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() =>
                                toggleJerseySize(preset.label, preset.chest)
                              }
                              className={`h-9 min-w-[48px] px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#0044FF] bg-[#0044FF] text-white'
                                  : 'border-white/12 bg-white/[0.03] text-zinc-400 hover:text-white'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border border-white/10 bg-[#111218] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                        Jersey Images (PNG transparent recommended)
                      </label>
                      <label className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-zinc-200 cursor-pointer hover:bg-white/10">
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>Choose Image(s)</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            handleFilesChange(e.target.files);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>

                    {previewUrls.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
                        {previewUrls.map((src, idx) => (
                          <div
                            key={src}
                            className="relative aspect-square rounded-xl overflow-hidden border border-[#0044FF]/50 bg-[#0b0c10]"
                          >
                            <img
                              src={src}
                              alt={`Jersey preview ${idx + 1}`}
                              className="h-full w-full object-contain p-1.5"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveQueuedImage(idx)}
                              aria-label="Remove queued image"
                              className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-white hover:bg-rose-600 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setJerseyActive((a) => !a)}
                      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        jerseyActive
                          ? 'border-white/40 bg-white/15 text-white'
                          : 'border-white/10 bg-white/[0.02] text-zinc-400'
                      }`}
                    >
                      <span>{jerseyActive ? 'Active' : 'Archived'}</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSavingJersey}
                      className="rounded-full bg-[#0044FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0033CC] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isSavingJersey
                        ? selectedJersey
                          ? 'Updating...'
                          : 'Creating...'
                        : selectedJersey
                          ? 'Update Jersey'
                          : 'Create Jersey'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Left Product List */}
              <div className="lg:col-span-4 border-r border-white/10 overflow-y-auto p-4 space-y-2">
                <button
                  type="button"
                  onClick={() => populateProductForm(null)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Shoe Product</span>
                </button>

                {loading && (
                  <p className="text-xs text-zinc-500 text-center py-4">
                    Loading catalog...
                  </p>
                )}

                {shoeProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => populateProductForm(p)}
                    className={`w-full flex items-center justify-between rounded-xl p-3 text-left transition-colors cursor-pointer ${
                      selectedProd?.id === p.id
                        ? 'bg-white/10 border border-white/25'
                        : 'bg-[#111218] border border-white/[0.06] hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-sm font-semibold text-white truncate">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {p.sku} • {formatPrice(p.base_price)}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                        p.is_active
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-zinc-700/40 text-zinc-400'
                      }`}
                    >
                      {p.is_active ? 'Active' : 'Archived'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Right Editor */}
              <div className="lg:col-span-8 overflow-y-auto p-6 space-y-6">
                <form onSubmit={handleSaveProduct} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">
                      {selectedProd
                        ? `Edit: ${selectedProd.name}`
                        : 'Create New Shoe'}
                    </h3>
                    {selectedProd && (
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(selectedProd.id)}
                        className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className={LABEL_CLASS}>Product Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Pulse X"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Slug</label>
                      <input
                        type="text"
                        placeholder="pulse-x"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>SKU</label>
                      <input
                        type="text"
                        placeholder="TPX-PLS-004"
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    <div>
                      <label className={LABEL_CLASS}>Base Price (₹)</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        required
                        placeholder="5499"
                        value={basePrice}
                        onChange={(e) => setBasePrice(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Sale Price (₹)</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        placeholder="Optional"
                        value={salePrice}
                        onChange={(e) => setSalePrice(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Category</label>
                      <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="">Select Category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Gender</label>
                      <select
                        value={gender}
                        onChange={(e) =>
                          setGender(e.target.value as 'men' | 'women' | 'unisex')
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="unisex">Unisex</option>
                        <option value="men">Men</option>
                        <option value="women">Women</option>
                      </select>
                    </div>
                  </div>

                  {/* Product Tagline & Description */}
                  <div className="grid grid-cols-1 gap-3.5">
                    <div>
                      <label className={LABEL_CLASS}>
                        Short Tagline / Subtitle
                      </label>
                      <input
                        type="text"
                        placeholder="Carbon-infused street propulsion runner"
                        value={shortDescription}
                        onChange={(e) => setShortDescription(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Product Description</label>
                      <textarea
                        rows={3}
                        placeholder="Describe materials, cushioning, fit, and street aesthetic..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#12141b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none resize-y"
                      />
                    </div>
                  </div>

                  {/* Dynamic Size & Initial Colorway Builder when creating a new shoe */}
                  {!selectedProd && (
                    <div className="rounded-2xl border border-white/10 bg-[#111218] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                          Dynamic UK Sizes &amp; Stock ({draftSizes.length}{' '}
                          selected)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Colorway"
                            value={varColor}
                            onChange={(e) => setVarColor(e.target.value)}
                            className="h-8 w-32 rounded-lg border border-white/15 bg-[#12141b] px-2.5 text-xs text-white focus:border-white/40 focus:outline-none"
                          />
                          <input
                            type="color"
                            value={varHex}
                            onChange={(e) => setVarHex(e.target.value)}
                            className="h-8 w-8 rounded-lg border border-white/15 bg-transparent cursor-pointer"
                            title="Color swatch"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          4, 5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11,
                          12, 13,
                        ].map((presetSize) => {
                          const active = draftSizes.some(
                            (s) => s.size === presetSize
                          );
                          const dual = formatDualSize(presetSize);
                          return (
                            <button
                              key={presetSize}
                              type="button"
                              onClick={() => toggleDraftSize(presetSize)}
                              className={`min-w-[54px] px-2.5 py-1 rounded-lg text-center border transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#E50914] bg-[#E50914] text-white'
                                  : 'border-white/12 bg-white/[0.03] text-zinc-400 hover:border-white/30 hover:text-white'
                              }`}
                            >
                              <span className="block text-[11px] font-bold leading-tight">
                                {dual.uk}
                              </span>
                              <span className="block text-[9px] opacity-75 leading-tight">
                                {dual.eu}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom size adder */}
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.5"
                          placeholder="Add custom size (e.g. 42 or 5.5)"
                          value={customSizeInput}
                          onChange={(e) => setCustomSizeInput(e.target.value)}
                          className="h-8 flex-1 rounded-lg border border-white/15 bg-[#12141b] px-3 text-xs text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none no-spinner"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomDraftSize}
                          className="h-8 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                        >
                          + Add Size
                        </button>
                      </div>

                      {/* Per-size stock editor */}
                      {draftSizes.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                          {draftSizes.map((item) => (
                            <div
                              key={item.size}
                              className="flex items-center justify-between gap-1.5 rounded-lg border border-white/10 bg-[#181920] px-2.5 py-1.5"
                            >
                              <span className="text-[11px] font-bold text-white">
                                {formatDualSize(item.size).label}
                              </span>
                              <input
                                type="number"
                                min={0}
                                value={item.stock}
                                onChange={(e) =>
                                  updateDraftSizeStock(
                                    item.size,
                                    Number(e.target.value)
                                  )
                                }
                                aria-label={`Stock for UK ${item.size}`}
                                className="w-12 rounded bg-black/40 px-1.5 py-0.5 text-right text-xs text-white border border-white/10 focus:outline-none no-spinner"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {toggleFlags.map((flag) => (
                      <button
                        key={flag.label}
                        type="button"
                        onClick={() => flag.set(!flag.checked)}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                          flag.checked
                            ? 'border-white/40 bg-white/15 text-white'
                            : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full ${
                            flag.checked
                              ? 'bg-white text-black'
                              : 'bg-white/10 text-transparent'
                          }`}
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span>{flag.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Product Image Picker (Available immediately on Create New Shoe & Edit Shoe) */}
                  <div className="rounded-2xl border border-white/10 bg-[#111218] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                        Product Images (product-images bucket)
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-zinc-200 cursor-pointer hover:bg-white/10">
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span>Choose Image(s)</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              handleFilesChange(e.target.files);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {selectedProd && uploadFiles.length > 0 && (
                          <button
                            type="button"
                            onClick={handleUploadImagesNow}
                            disabled={isUploadingImages}
                            className="rounded-full bg-[#E50914] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#C9000D] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          >
                            {isUploadingImages
                              ? 'Uploading...'
                              : `Upload Now (${uploadFiles.length})`}
                          </button>
                        )}
                      </div>
                    </div>

                    {previewUrls.length > 0 && (
                      <div className="flex flex-wrap gap-2.5">
                        {previewUrls.map((url, idx) => (
                          <div
                            key={idx}
                            className="relative h-20 w-20 rounded-xl bg-black border border-white/15 p-1.5"
                          >
                            <img
                              src={url}
                              alt={`Queued upload ${idx + 1}`}
                              className="h-full w-full object-contain"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveQueuedImage(idx)}
                              aria-label="Remove queued image"
                              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white text-[10px] cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {!selectedProd && uploadFiles.length > 0 && (
                      <p className="text-[11px] text-emerald-400">
                        {uploadFiles.length} image(s) ready —{' '}
                        {uploadFiles.length === 1 ? 'it' : 'they'} will upload
                        automatically when you click Create Product.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingProduct}
                    className="rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {isSavingProduct
                      ? selectedProd
                        ? 'Updating...'
                        : 'Creating...'
                      : selectedProd
                        ? 'Update Product'
                        : 'Create Product'}
                  </button>
                </form>

                {selectedProd && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/10">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Uploaded Gallery ({selectedProd.product_images.length})
                      </h4>

                      <div className="grid grid-cols-3 gap-2">
                        {selectedProd.product_images.map((img) => (
                          <div
                            key={img.id}
                            className="relative rounded-xl bg-black border border-white/10 p-2"
                          >
                            <img
                              src={img.image_url}
                              alt={img.alt_text ?? ''}
                              className="h-16 w-full object-contain"
                            />
                            <div className="mt-1 flex items-center justify-between">
                              <button
                                type="button"
                                onClick={async () => {
                                  await setPrimaryProductImage(
                                    selectedProd.id,
                                    img.id
                                  );
                                  await loadAdminData();
                                }}
                                title="Set as primary"
                                className={`text-[10px] cursor-pointer ${
                                  img.is_primary
                                    ? 'text-amber-400'
                                    : 'text-zinc-500 hover:text-white'
                                }`}
                              >
                                <Star className="h-3 w-3 fill-current" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteProductImage(img);
                                  await loadAdminData();
                                }}
                                title="Delete image"
                                className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Variants &amp; Stock (
                        {selectedProd.product_variants.length})
                      </h4>

                      <form
                        onSubmit={handleAddVariant}
                        className="grid grid-cols-2 gap-2.5"
                      >
                        <div>
                          <label className={LABEL_CLASS}>UK Size</label>
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.5"
                            placeholder="8"
                            value={varSize}
                            onChange={(e) => setVarSize(e.target.value)}
                            className="w-full h-9 rounded-lg border border-white/15 bg-[#12141b] px-2.5 text-xs text-white focus:border-white/40 focus:outline-none no-spinner"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Stock Qty</label>
                          <input
                            type="number"
                            inputMode="numeric"
                            placeholder="15"
                            value={varStock}
                            onChange={(e) => setVarStock(e.target.value)}
                            className="w-full h-9 rounded-lg border border-white/15 bg-[#12141b] px-2.5 text-xs text-white focus:border-white/40 focus:outline-none no-spinner"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Color Name</label>
                          <input
                            type="text"
                            placeholder="Obsidian Black"
                            value={varColor}
                            onChange={(e) => setVarColor(e.target.value)}
                            className="w-full h-9 rounded-lg border border-white/15 bg-[#12141b] px-2.5 text-xs text-white focus:border-white/40 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Swatch &amp; Add</label>
                          <div className="flex gap-2">
                            <input
                              type="color"
                              value={varHex}
                              onChange={(e) => setVarHex(e.target.value)}
                              className="h-9 w-10 rounded-lg border border-white/15 bg-transparent cursor-pointer"
                            />
                            <button
                              type="submit"
                              className="flex-1 rounded-lg bg-white text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
                            >
                              Add Variant
                            </button>
                          </div>
                        </div>
                      </form>

                      <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                        {[...selectedProd.product_variants]
                          .sort((a, b) => a.size - b.size)
                          .map((v) => (
                            <div
                              key={v.id}
                              className="flex items-center justify-between rounded-lg bg-[#111218] border border-white/[0.05] px-3 py-1.5 text-xs text-zinc-300"
                            >
                              <span className="truncate pr-2">
                                {formatDualSize(v.size).label} • {v.color_name}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  aria-label={`Decrease stock for UK ${v.size}`}
                                  onClick={() =>
                                    handleAdjustVariantStock(v, -1)
                                  }
                                  className="flex h-6 w-6 items-center justify-center rounded bg-white/5 text-zinc-400 hover:bg-white/15 hover:text-white cursor-pointer"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-[44px] text-center font-semibold text-white tabular-nums">
                                  {v.stock_quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase stock for UK ${v.size}`}
                                  onClick={() => handleAdjustVariantStock(v, 1)}
                                  className="flex h-6 w-6 items-center justify-center rounded bg-white/5 text-zinc-400 hover:bg-white/15 hover:text-white cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Remove UK ${v.size} (${v.color_name})`}
                                  onClick={() => handleDeleteVariant(v.id)}
                                  className="flex h-6 w-6 items-center justify-center rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
