import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Lock, MapPin, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import {
  fetchUserAddresses,
  saveUserAddress,
} from '../../services/addressService';
import { createOrderFromCart } from '../../services/orderService';
import type { AddressRow, ShippingAddress } from '../../types/database';

export function CheckoutModal() {
  const { user, isAuthenticated, isConfigured, profile, openAuthModal } =
    useAuth();
  const {
    isCheckoutOpen,
    closeCheckout,
    cartItems,
    cartSubtotal,
    refreshCart,
    refreshCatalog,
    showToast,
  } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<AddressRow[]>([]);
  const [saveAddressForLater, setSaveAddressForLater] = useState(true);
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState<ShippingAddress>({
    full_name: '',
    phone: '',
    building_name: '',
    line1: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
    delivery_instructions: '',
  });
  const [contactConsent, setContactConsent] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'test_order'>(
    'cod'
  );
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    crypto.randomUUID()
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order_number: string;
    total_amount: number;
  } | null>(null);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    setIdempotencyKey(crypto.randomUUID());
    setCustomerEmail(user?.email ?? '');
    setAddress((prev) => ({
      ...prev,
      full_name: prev.full_name || profile?.full_name || '',
      phone: prev.phone || profile?.phone || '',
    }));

    if (user && isConfigured) {
      fetchUserAddresses(user.id).then((list) => {
        setSavedAddresses(list);
        const def = list.find((a) => a.is_default) ?? list[0];
        if (def) {
          setAddress({
            full_name: def.full_name,
            phone: def.phone,
            building_name: def.building_name ?? '',
            line1: def.address_line,
            city: def.city,
            state: def.state,
            postal_code: def.postal_code,
            country: 'India',
            delivery_instructions: def.delivery_instructions ?? '',
          });
        }
      });
    }
  }, [isCheckoutOpen, user, profile, isConfigured]);

  if (!isCheckoutOpen) return null;

  const shippingFee = cartSubtotal >= 4999 || cartSubtotal === 0 ? 0 : 199;
  const totalAmount = cartSubtotal + shippingFee;

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrorMsg(null);
    closeCheckout();
  };

  const applySavedAddress = (saved: AddressRow) => {
    setAddress({
      full_name: saved.full_name,
      phone: saved.phone,
      building_name: saved.building_name ?? '',
      line1: saved.address_line,
      city: saved.city,
      state: saved.state,
      postal_code: saved.postal_code,
      country: 'India',
      delivery_instructions: saved.delivery_instructions ?? '',
    });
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

    if (!isAuthenticated || !user) {
      closeCheckout();
      openAuthModal('login');
      showToast('Please sign in to place your order');
      return;
    }

    setSubmitting(true);
    try {
      if (saveAddressForLater && savedAddresses.length === 0) {
        await saveUserAddress(user.id, {
          full_name: address.full_name,
          phone: address.phone,
          building_name: address.building_name,
          address_line: address.line1,
          city: address.city,
          state: address.state,
          postal_code: address.postal_code,
          delivery_instructions: address.delivery_instructions,
          is_default: true,
        }).catch(() => undefined);
      }

      const result = await createOrderFromCart({
        shippingAddress: address,
        billingAddress: address,
        paymentMethod,
        customerName: address.full_name,
        customerEmail: customerEmail || user.email || '',
        customerPhone: address.phone,
        whatsappConsent: contactConsent,
        idempotencyKey,
      });

      setConfirmedOrder({
        order_number: result.order_number,
        total_amount: result.total_amount,
      });
      await Promise.all([refreshCart(), refreshCatalog()]);
      showToast(`Order #${result.order_number} received!`);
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
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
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
          className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#0e0f14] border border-white/15 p-6 sm:p-8 shadow-2xl"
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
            <div className="py-10 text-center max-w-md mx-auto">
              <CheckCircle2 className="h-14 w-14 text-emerald-400 mx-auto mb-4" />
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Order Request Received
              </h2>
              <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                Your order request has been received successfully. Our team will
                review your order and contact you shortly.
              </p>
              <div className="mt-5 rounded-2xl border border-white/10 bg-[#090a0e] p-4">
                <p className="text-xs uppercase tracking-widest text-zinc-500">
                  Order Reference
                </p>
                <p className="mt-1 text-lg font-extrabold tracking-wider text-white">
                  #{confirmedOrder.order_number}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Estimated Total: {formatPrice(confirmedOrder.total_amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="mt-7 rounded-full bg-white px-8 py-3 text-sm font-semibold text-black hover:bg-zinc-200 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Form */}
              <div className="lg:col-span-7">
                <h2 className="text-2xl font-bold text-white">Checkout</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Enter your delivery details to submit your order request.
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

                {savedAddresses.length > 0 && (
                  <div className="mt-4">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 mb-2">
                      Saved Addresses
                    </p>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                      {savedAddresses.map((saved) => (
                        <button
                          key={saved.id}
                          type="button"
                          onClick={() => applySavedAddress(saved)}
                          className="shrink-0 flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-zinc-200 hover:border-white/40 cursor-pointer"
                        >
                          <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                          <span>
                            {saved.city} ({saved.postal_code})
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form
                  id="checkout-form"
                  onSubmit={handleSubmit}
                  className="mt-5 space-y-3.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={address.full_name}
                      onChange={(e) =>
                        setAddress({ ...address, full_name: e.target.value })
                      }
                      className="h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number *"
                      value={address.phone}
                      onChange={(e) =>
                        setAddress({ ...address, phone: e.target.value })
                      }
                      className="h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                  </div>

                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="House / Building Name *"
                      value={address.building_name ?? ''}
                      onChange={(e) =>
                        setAddress({
                          ...address,
                          building_name: e.target.value,
                        })
                      }
                      className="h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Street / Locality *"
                      value={address.line1}
                      onChange={(e) =>
                        setAddress({ ...address, line1: e.target.value })
                      }
                      className="h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="City *"
                      value={address.city}
                      onChange={(e) =>
                        setAddress({ ...address, city: e.target.value })
                      }
                      className="h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State *"
                      value={address.state}
                      onChange={(e) =>
                        setAddress({ ...address, state: e.target.value })
                      }
                      className="h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Postal Code *"
                      value={address.postal_code}
                      onChange={(e) =>
                        setAddress({ ...address, postal_code: e.target.value })
                      }
                      className="col-span-2 sm:col-span-1 h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Delivery Instructions (optional)"
                    value={address.delivery_instructions ?? ''}
                    onChange={(e) =>
                      setAddress({
                        ...address,
                        delivery_instructions: e.target.value,
                      })
                    }
                    className="w-full h-10 rounded-xl border border-white/15 bg-[#12141b] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                  />

                  <div className="grid grid-cols-2 gap-3 pt-1">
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
                        Pay upon delivery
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
                      <span className="font-semibold block">
                        Pay on Confirmation
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        Arranged after review
                      </span>
                    </button>
                  </div>

                  <div className="space-y-2 pt-1 text-xs text-zinc-400">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveAddressForLater}
                        onChange={(e) =>
                          setSaveAddressForLater(e.target.checked)
                        }
                      />
                      <span>Save delivery address to my account</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contactConsent}
                        onChange={(e) => setContactConsent(e.target.checked)}
                      />
                      <span>
                        I agree to be contacted by the Taperedx team regarding my
                        order status and delivery.
                      </span>
                    </label>
                  </div>
                </form>
              </div>

              {/* Right Order Summary */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#090a0e] border border-white/10 p-5">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                    Order Summary
                  </h3>

                  <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="h-12 w-14 shrink-0 rounded-lg bg-[#050507] p-1 flex items-center justify-center">
                          <img
                            src={item.image_url}
                            alt={item.product_name}
                            className="h-full w-full object-contain sneaker-blend"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-white truncate">
                            {item.product_name}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            UK {item.size} • {item.color_name} × {item.quantity}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-white shrink-0">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-white/10 space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span>{formatPrice(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Delivery Charge</span>
                    <span>
                      {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>

                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting || cartItems.length === 0}
                    className="mt-4 w-full h-12 rounded-full bg-white text-sm font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting
                      ? 'Submitting Order...'
                      : `Place Order • ${formatPrice(totalAmount)}`}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
