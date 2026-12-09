import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import {
  deleteUserAddress,
  fetchUserAddresses,
} from '../../services/addressService';
import {
  fetchUserOrders,
  respondToNegotiation,
} from '../../services/orderService';
import type { AddressRow, OrderWithItems } from '../../types/database';

export function AccountDrawer() {
  const {
    user,
    profile,
    isAdmin,
    isAccountOpen,
    closeAccount,
    openAdmin,
    signOut,
    saveProfile,
  } = useAuth();
  const { showToast } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>(
    'orders'
  );
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? '');
  }, [profile]);

  const loadAccountData = async () => {
    if (!user) return;
    setLoadingOrders(true);
    try {
      const [ordList, addrList] = await Promise.all([
        fetchUserOrders(user.id),
        fetchUserAddresses(user.id),
      ]);
      setOrders(ordList);
      setAddresses(addrList);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (!isAccountOpen || !user) return;
    loadAccountData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAccountOpen, user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await saveProfile({ full_name: fullName, phone });
      showToast('Profile updated');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to update profile'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleNegotiationResponse = async (
    negotiationId: string,
    accept: boolean
  ) => {
    try {
      await respondToNegotiation(negotiationId, accept);
      showToast(
        accept ? 'Revised price accepted — order confirmed!' : 'Offer declined'
      );
      await loadAccountData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to submit response'
      );
    }
  };

  return (
    <AnimatePresence>
      {isAccountOpen && user && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Account & Orders"
          className="fixed inset-0 z-50"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAccount}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-10 w-full max-w-md bg-[#0b0c10] border-l border-white/10 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <User className="h-5 w-5 text-white" />
                <div>
                  <h2 className="text-base font-bold text-white">
                    {profile?.full_name || 'My Account'}
                  </h2>
                  <p className="text-[11px] text-zinc-400">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAccount}
                aria-label="Close account drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isAdmin && (
              <div className="px-6 py-3 bg-indigo-500/10 border-b border-indigo-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Administrator Access</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    closeAccount();
                    openAdmin();
                  }}
                  className="rounded-full bg-indigo-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-indigo-400 cursor-pointer"
                >
                  Open Admin Dashboard
                </button>
              </div>
            )}

            {/* Tabs */}
            <div className="flex border-b border-white/10 px-6 gap-5">
              {(['orders', 'addresses', 'profile'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTab(t)}
                  className={`py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                    activeTab === t
                      ? 'border-white text-white'
                      : 'border-transparent text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {activeTab === 'orders' ? (
                loadingOrders ? (
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-28 rounded-2xl bg-white/[0.04] animate-pulse"
                      />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-16 text-center">
                    <Package className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-white">
                      No orders yet
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Orders you place will appear here with live status.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const pendingProposal = (
                        order.order_negotiations ?? []
                      ).find((n) => n.customer_accepted === null);

                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl bg-[#111218] border border-white/[0.08] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-white">
                                #{order.order_number}
                              </p>
                              <p className="text-[11px] text-zinc-500">
                                {new Date(
                                  order.created_at
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-200">
                                {order.order_status.replaceAll('_', ' ')}
                              </span>
                              <p className="text-sm font-bold text-white mt-1">
                                {formatPrice(order.total_amount)}
                              </p>
                            </div>
                          </div>

                          <div className="border-t border-white/[0.06] pt-2.5 space-y-1.5">
                            {order.order_items.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between text-xs text-zinc-300"
                              >
                                <span className="truncate pr-2">
                                  {item.quantity}× {item.product_name} (UK{' '}
                                  {item.selected_size}, {item.selected_color})
                                </span>
                                <span className="font-semibold shrink-0">
                                  {formatPrice(item.total_price)}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Customer Price Negotiation Acceptance Card */}
                          {order.order_status ===
                            'awaiting_customer_acceptance' &&
                            pendingProposal && (
                              <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-3 space-y-2">
                                <p className="text-xs font-bold text-indigo-200">
                                  Revised Price Proposal:{' '}
                                  {formatPrice(pendingProposal.proposed_amount)}
                                </p>
                                {pendingProposal.message && (
                                  <p className="text-[11px] text-zinc-300">
                                    {pendingProposal.message}
                                  </p>
                                )}
                                <div className="flex gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleNegotiationResponse(
                                        pendingProposal.id,
                                        true
                                      )
                                    }
                                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-white py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>Accept &amp; Confirm</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleNegotiationResponse(
                                        pendingProposal.id,
                                        false
                                      )
                                    }
                                    className="px-4 rounded-full border border-white/20 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 cursor-pointer"
                                  >
                                    Decline
                                  </button>
                                </div>
                              </div>
                            )}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : activeTab === 'addresses' ? (
                addresses.length === 0 ? (
                  <div className="py-16 text-center">
                    <MapPin className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-white">
                      No saved addresses
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Addresses saved during checkout will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="rounded-2xl bg-[#111218] border border-white/10 p-4 flex justify-between gap-3"
                      >
                        <div className="text-xs text-zinc-300 space-y-1">
                          <p className="font-bold text-white">
                            {addr.full_name} • {addr.phone}
                          </p>
                          <p>
                            {[addr.building_name, addr.address_line]
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                          <p className="text-zinc-400">
                            {addr.city}, {addr.state} — {addr.postal_code}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteUserAddress(addr.id);
                            await loadAccountData();
                          }}
                          aria-label="Delete address"
                          className="text-zinc-500 hover:text-rose-400 h-fit p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full h-11 rounded-full bg-white text-sm font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </form>
              )}
            </div>

            <div className="border-t border-white/10 px-6 py-4">
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  showToast('Signed out');
                }}
                className="w-full flex items-center justify-center gap-2 rounded-full border border-white/15 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
