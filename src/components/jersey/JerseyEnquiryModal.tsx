import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Minus, Plus, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { submitJerseyEnquiry } from '../../services/jerseyService';
import type { JerseySizeLabel } from '../../types/jersey';
import {
  buildJerseyEnquiryMessage,
  openWhatsAppEnquiry,
} from '../../utils/whatsapp';

export function JerseyEnquiryModal() {
  const { user, profile } = useAuth();
  const { enquiryJersey, closeJerseyEnquiry, showToast } = useStore();

  const [selectedSize, setSelectedSize] = useState<JerseySizeLabel>('L');
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!enquiryJersey) return;
    setSelectedSize(enquiryJersey.sizes.includes('L') ? 'L' : enquiryJersey.sizes[0] ?? 'L');
    setQuantity(1);
    setCustomerName(profile?.full_name ?? '');
    setCustomerPhone(profile?.phone ?? '');
    setCustomerEmail(user?.email ?? '');
    setNotes('');
    setSubmitted(false);
  }, [enquiryJersey, profile, user]);

  if (!enquiryJersey) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitJerseyEnquiry({
        user_id: user?.id ?? null,
        product_id: enquiryJersey.id,
        jersey_name: enquiryJersey.name,
        team_name: enquiryJersey.team,
        selected_size: selectedSize,
        quantity,
        unit_price: enquiryJersey.price,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        notes,
      });
      openWhatsAppEnquiry(
        buildJerseyEnquiryMessage({
          team: enquiryJersey.team,
          name: enquiryJersey.name,
          season: enquiryJersey.season,
          size: selectedSize,
          quantity,
          price: enquiryJersey.price,
          customerName,
          notes,
        })
      );
      setSubmitted(true);
      showToast(`Opening WhatsApp for ${enquiryJersey.team} (${selectedSize})`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jersey Enquiry"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeJerseyEnquiry}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          className="relative z-10 w-full max-w-lg rounded-3xl bg-[#090d1a] border border-[#0044FF]/40 p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,68,255,0.28)] text-white"
        >
          <button
            type="button"
            onClick={closeJerseyEnquiry}
            aria-label="Close jersey enquiry"
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-[#0044FF] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          {submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="h-14 w-14 text-[#3b82f6] mx-auto mb-4" />
              <h3 className="text-2xl font-extrabold uppercase tracking-tight">
                Enquiry Received
              </h3>
              <p className="mt-2.5 text-sm text-zinc-300 leading-relaxed">
                Your enquiry for{' '}
                <strong className="text-white">
                  {enquiryJersey.team} {enquiryJersey.name}
                </strong>{' '}
                (Size {selectedSize} × {quantity}) has been recorded. Our
                KITS.DEX team will reach out to you shortly.
              </p>
              <button
                type="button"
                onClick={closeJerseyEnquiry}
                className="mt-6 rounded-full bg-[#0044FF] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0033CC] cursor-pointer"
              >
                Back to Jerseys
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4 pb-5 border-b border-white/10">
                <div className="h-16 w-16 shrink-0 rounded-2xl bg-[#05070e] border border-white/10 p-1.5 flex items-center justify-center">
                  <img
                    src={enquiryJersey.image_url}
                    alt={enquiryJersey.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#60a5fa]">
                    {enquiryJersey.team} · {enquiryJersey.season}
                  </p>
                  <h3 className="text-base sm:text-lg font-extrabold uppercase truncate">
                    {enquiryJersey.name}
                  </h3>
                  <p className="text-sm font-extrabold text-white mt-0.5">
                    {formatPrice(enquiryJersey.price)}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                      Select Size
                    </label>
                    <div className="flex gap-1.5">
                      {enquiryJersey.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`h-9 min-w-[38px] px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            selectedSize === sz
                              ? 'bg-[#0044FF] text-white'
                              : 'border border-white/15 bg-white/[0.04] text-zinc-300 hover:border-[#0044FF]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                      Quantity
                    </label>
                    <div className="flex items-center rounded-full border border-white/15 bg-white/[0.04] px-2 h-9">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#0044FF] focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone / WhatsApp *"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#0044FF] focus:outline-none"
                  />
                </div>

                <input
                  type="email"
                  placeholder="Email Address (optional)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#0044FF] focus:outline-none"
                />

                <input
                  type="text"
                  placeholder="Custom name/number print or notes (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#0044FF] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-full bg-[#0044FF] text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_12px_30px_rgba(0,68,255,0.4)] hover:bg-[#0033CC] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? 'Sending Enquiry...'
                    : `Submit Enquiry · ${formatPrice(enquiryJersey.price * quantity)}`}
                </button>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
