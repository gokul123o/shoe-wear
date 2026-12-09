import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ImagePlus,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import {
  deleteAdminProduct,
  deleteProductImage,
  fetchAllAdminCategories,
  fetchAllAdminProducts,
  setPrimaryProductImage,
  uploadProductImage,
  upsertAdminCategory,
  upsertAdminProduct,
  upsertAdminVariant,
} from '../../services/adminService';
import type { CategoryRow, ProductWithRelations } from '../../types/database';

export function AdminDashboardModal() {
  const { isAdmin, isAdminOpen, closeAdmin } = useAuth();
  const { refreshCatalog, showToast } = useStore();

  const [tab, setTab] = useState<'products' | 'categories'>('products');
  const [products, setProducts] = useState<ProductWithRelations[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [selectedProd, setSelectedProd] =
    useState<ProductWithRelations | null>(null);
  const [loading, setLoading] = useState(false);

  // Product form
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [basePrice, setBasePrice] = useState('5499');
  const [salePrice, setSalePrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [gender, setGender] = useState<'men' | 'women' | 'unisex'>('unisex');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Variant quick-add form
  const [varSize, setVarSize] = useState('8');
  const [varColor, setVarColor] = useState('Obsidian Black');
  const [varHex, setVarHex] = useState('#18181b');
  const [varStock, setVarStock] = useState('15');

  // Image upload preview
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Category form
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        fetchAllAdminProducts(),
        fetchAllAdminCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
      if (selectedProd) {
        const refreshed = prods.find((p) => p.id === selectedProd.id) ?? null;
        setSelectedProd(refreshed);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to load admin catalog'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminOpen && isAdmin) {
      loadAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminOpen, isAdmin]);

  if (!isAdminOpen) return null;

  const populateProductForm = (p: ProductWithRelations | null) => {
    setSelectedProd(p);
    if (!p) {
      setName('');
      setSlug('');
      setSku('');
      setBasePrice('5499');
      setSalePrice('');
      setCategoryId(categories[0]?.id ?? '');
      setGender('unisex');
      setIsFeatured(false);
      setIsNewArrival(true);
      setIsBestSeller(false);
      setIsActive(true);
      return;
    }
    setName(p.name);
    setSlug(p.slug);
    setSku(p.sku);
    setBasePrice(String(p.base_price));
    setSalePrice(p.sale_price !== null ? String(p.sale_price) : '');
    setCategoryId(p.category_id ?? '');
    setGender(p.gender);
    setIsFeatured(p.is_featured);
    setIsNewArrival(p.is_new_arrival);
    setIsBestSeller(p.is_best_seller);
    setIsActive(p.is_active);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const saved = await upsertAdminProduct({
        ...(selectedProd ? { id: selectedProd.id } : {}),
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
        sku: sku || `TPX-${Date.now().toString().slice(-5)}`,
        base_price: Number(basePrice),
        sale_price: salePrice ? Number(salePrice) : null,
        category_id: categoryId || null,
        gender,
        is_featured: isFeatured,
        is_new_arrival: isNewArrival,
        is_best_seller: isBestSeller,
        is_active: isActive,
      });
      showToast(`Saved ${saved.name}`);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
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

  const handleFileChange = (file: File | null) => {
    setUploadFile(file);
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleUploadImage = async () => {
    if (!selectedProd || !uploadFile) return;
    try {
      await uploadProductImage(selectedProd.id, uploadFile, {
        isPrimary: selectedProd.product_images.length === 0,
        displayOrder: selectedProd.product_images.length,
      });
      setUploadFile(null);
      setPreviewUrl(null);
      showToast('Image uploaded to Supabase Storage');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed');
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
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
    }
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin Catalog Management"
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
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
          className="relative z-10 w-full max-w-6xl h-[90vh] rounded-3xl bg-[#0b0c10] border border-white/15 flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold text-white">
                Catalog &amp; Inventory Admin
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTab('products')}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                    tab === 'products'
                      ? 'bg-white text-black'
                      : 'bg-white/5 text-zinc-400'
                  }`}
                >
                  Products ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('categories')}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                    tab === 'categories'
                      ? 'bg-white text-black'
                      : 'bg-white/5 text-zinc-400'
                  }`}
                >
                  Categories ({categories.length})
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={closeAdmin}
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
                modify catalog records.
              </p>
            </div>
          ) : tab === 'categories' ? (
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={handleAddCategory}
                className="rounded-2xl bg-[#111218] border border-white/10 p-5 space-y-4 h-fit"
              >
                <h3 className="text-sm font-bold text-white">Add Category</h3>
                <input
                  type="text"
                  required
                  placeholder="Category Name (e.g. Trail)"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Slug (auto-generated if blank)"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  className="w-full h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
                <button
                  type="submit"
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
                >
                  Save Category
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
                    <span className="text-[11px] rounded-full bg-emerald-500/15 text-emerald-300 px-2.5 py-0.5">
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Left List */}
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

                {products.map((p) => (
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
                    <h3 className="text-sm font-bold text-white">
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

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Product Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="Slug"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="SKU"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <input
                      type="number"
                      required
                      placeholder="Base Price"
                      value={basePrice}
                      onChange={(e) => setBasePrice(e.target.value)}
                      className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                    />
                    <input
                      type="number"
                      placeholder="Sale Price (optional)"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                    />
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="h-10 rounded-xl border border-white/15 bg-[#12131a] px-3 text-sm text-white"
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={gender}
                      onChange={(e) =>
                        setGender(e.target.value as 'men' | 'women' | 'unisex')
                      }
                      className="h-10 rounded-xl border border-white/15 bg-[#12131a] px-3 text-sm text-white"
                    >
                      <option value="unisex">Unisex</option>
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                      />
                      <span>Featured (Hero)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isNewArrival}
                        onChange={(e) => setIsNewArrival(e.target.checked)}
                      />
                      <span>New Arrival</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isBestSeller}
                        onChange={(e) => setIsBestSeller(e.target.checked)}
                      />
                      <span>Best Seller</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                      />
                      <span>Active</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
                  >
                    {selectedProd ? 'Update Product' : 'Create Product'}
                  </button>
                </form>

                {/* Images & Variants for Selected Product */}
                {selectedProd && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/10">
                    {/* Storage Image Uploader */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Product Images (product-images bucket)
                      </h4>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-zinc-200 cursor-pointer hover:bg-white/10">
                          <ImagePlus className="h-4 w-4" />
                          <span>Choose Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileChange(e.target.files?.[0] ?? null)
                            }
                          />
                        </label>
                        {uploadFile && (
                          <button
                            type="button"
                            onClick={handleUploadImage}
                            className="rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400 cursor-pointer"
                          >
                            Upload
                          </button>
                        )}
                      </div>

                      {previewUrl && (
                        <img
                          src={previewUrl}
                          alt="Upload preview"
                          className="h-24 w-24 rounded-xl object-contain bg-black border border-white/10 p-1"
                        />
                      )}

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

                    {/* Variant & Stock Manager */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Variants &amp; Stock ({selectedProd.product_variants.length})
                      </h4>

                      <form
                        onSubmit={handleAddVariant}
                        className="grid grid-cols-2 gap-2"
                      >
                        <input
                          type="number"
                          step="0.5"
                          placeholder="UK Size"
                          value={varSize}
                          onChange={(e) => setVarSize(e.target.value)}
                          className="h-9 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 text-xs text-white"
                        />
                        <input
                          type="number"
                          placeholder="Stock"
                          value={varStock}
                          onChange={(e) => setVarStock(e.target.value)}
                          className="h-9 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Color Name"
                          value={varColor}
                          onChange={(e) => setVarColor(e.target.value)}
                          className="h-9 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 text-xs text-white"
                        />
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
                      </form>

                      <div className="max-h-40 overflow-y-auto space-y-1.5">
                        {selectedProd.product_variants.map((v) => (
                          <div
                            key={v.id}
                            className="flex items-center justify-between rounded-lg bg-[#111218] px-3 py-1.5 text-xs text-zinc-300"
                          >
                            <span>
                              UK {v.size} • {v.color_name}
                            </span>
                            <span className="font-semibold text-white">
                              Stock: {v.stock_quantity}
                            </span>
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
