import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Lock, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { createOrderFromCart } from '../../services/orderService';
import type { ShippingAddress } from '../../types/database';

export function CheckoutModal() {
  const { isAuthenticated, isConfigured, profile, openAuthModal } = useAuth();
  const {
    isCheckoutOpen,
    closeCheckout,
    cartItems,
    cartSubtotal,
    refreshCart,
    refreshCatalog,
    showToast,
  } = useStore();

  const [address, setAddress] = useState<ShippingAddress>({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'test_order'>(
    'cod'
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order_number: string;
    total_amount: number;
  } | null>(null);

  if (!isCheckoutOpen) return null;

  const shippingFee = cartSubtotal >= 4999 || cartSubtotal === 0 ? 0 : 199;
  const totalAmount = cartSubtotal + shippingFee;

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrorMsg(null);
    closeCheckout();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isConfigured) {
      setErrorMsg(
        'Connect Supabase in .env to place real database-backed orders.'
      );
      return;
    }

    if (!isAuthenticated) {
      closeCheckout();
      openAuthModal('login');
      showToast('Please sign in to place your order');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createOrderFromCart(
        address,
        address,
        paymentMethod
      );
      setConfirmedOrder({
        order_number: result.order_number,
        total_amount: result.total_amount,
      });
      await Promise.all([refreshCart(), refreshCatalog()]);
      showToast(`Order ${result.order_number} placed!`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to complete order. Please check stock and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Checkout"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0e0f14] border border-white/15 p-6 sm:p-8 shadow-2xl"
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          {confirmedOrder ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white">Order Confirmed</h2>
              <p className="mt-2 text-sm text-zinc-300">
                Order Number:{' '}
                <span className="font-bold text-white">
                  {confirmedOrder.order_number}
                </span>
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Total: {formatPrice(confirmedOrder.total_amount)} • Inventory
                updated atomically.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 rounded-full bg-white px-7 py-3 text-sm font-semibold text-black hover:bg-zinc-200 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-white">Checkout</h2>
              <p className="mt-1 text-xs text-zinc-400">
                Prices and stock are verified securely on the server at order
                creation.
              </p>

              {!isAuthenticated && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-xs text-indigo-200">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-indigo-300 shrink-0" />
                    <span>Sign in is required to place an order.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closeCheckout();
                      openAuthModal('login');
                    }}
                    className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={address.full_name}
                    onChange={(e) =>
                      setAddress({ ...address, full_name: e.target.value })
                    }
                    className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({ ...address, phone: e.target.value })
                    }
                    className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="Street Address"
                  value={address.line1}
                  onChange={(e) =>
                    setAddress({ ...address, line1: e.target.value })
                  }
                  className="w-full h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={address.city}
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                    className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                    className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="PIN / Postal Code"
                    value={address.postal_code}
                    onChange={(e) =>
                      setAddress({ ...address, postal_code: e.target.value })
                    }
                    className="col-span-2 sm:col-span-1 h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                  />
                </div>

                {/* Payment Mode (COD / Test Order only, no fake online payment success) */}
                <div className="pt-2">
                  <p className="text-xs font-medium text-zinc-400 mb-2">
                    Payment Method
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`rounded-xl border p-3 text-left text-xs transition-colors cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'border-white bg-white/10 text-white'
                          : 'border-white/10 bg-white/[0.02] text-zinc-400'
                      }`}
                    >
                      <span className="font-semibold block">
                        Cash on Delivery
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        Pay on arrival (cod_pending)
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('test_order')}
                      className={`rounded-xl border p-3 text-left text-xs transition-colors cursor-pointer ${
                        paymentMethod === 'test_order'
                          ? 'border-white bg-white/10 text-white'
                          : 'border-white/10 bg-white/[0.02] text-zinc-400'
                      }`}
                    >
                      <span className="font-semibold block">Test Order</span>
                      <span className="text-[11px] text-zinc-400">
                        Payment status: pending
                      </span>
                    </button>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="rounded-2xl bg-[#090a0e] border border-white/10 p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Items ({cartItems.length})</span>
                    <span>{formatPrice(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Shipping</span>
                    <span>
                      {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || cartItems.length === 0}
                  className="w-full h-12 rounded-full bg-white text-sm font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? 'Processing Order...'
                    : `Place Order • ${formatPrice(totalAmount)}`}
                </button>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
