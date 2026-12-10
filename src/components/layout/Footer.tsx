import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { BrandLogo } from './BrandLogo';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Footer() {
  const { isAuthenticated, openAccount, openAuthModal } = useAuth();
  const { setActiveView, openCatalogPage } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setFeedback({
        type: 'error',
        text: 'Please enter a valid email address.',
      });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setFeedback({
        type: 'error',
        text: `Drop list backend is not connected yet. Email us at ${BRAND_CONFIG.supportEmail}.`,
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({ email: trimmed });

      if (error) {
        setFeedback({
          type: 'error',
          text: `Subscription unavailable right now. Please contact ${BRAND_CONFIG.supportEmail}.`,
        });
        return;
      }

      setFeedback({
        type: 'success',
        text: `Subscribed ${trimmed} to the drop list.`,
      });
      setEmail('');
    } catch {
      setFeedback({
        type: 'error',
        text: `Subscription unavailable right now. Please contact ${BRAND_CONFIG.supportEmail}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#151515] text-white border-t-2 border-[#E50914] pt-16 pb-10">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand Information */}
          <div className="lg:col-span-4">
            <BrandLogo variant="light" showTagline />
            <p className="mt-4 text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm">
              Your sneaker link — curating modern street-ready performance
              footwear, limited-edition drops, and everyday comfort.
            </p>
            <p className="mt-3 text-xs text-zinc-400">
              Support:{' '}
              <a
                href={`mailto:${BRAND_CONFIG.supportEmail}`}
                className="text-white hover:text-[#E50914] transition-colors"
              >
                {BRAND_CONFIG.supportEmail}
              </a>
            </p>

            {/* Circular Social Icons */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href={BRAND_CONFIG.social.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E50914] hover:bg-[#E50914] hover:text-white"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={BRAND_CONFIG.social.twitter}
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E50914] hover:bg-[#E50914] hover:text-white"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href={BRAND_CONFIG.social.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E50914] hover:bg-[#E50914] hover:text-white"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3v6Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Customer Service */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Customer Service
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-400">
              <li>
                <a
                  href="#trending"
                  className="hover:text-white transition-colors"
                >
                  Size &amp; Fit Guide
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    isAuthenticated ? openAccount() : openAuthModal('login')
                  }
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Order Tracking
                </button>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveView('contact');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Contact Support
                </a>
              </li>
              <li>
                <a
                  href="#our-story"
                  className="hover:text-white transition-colors"
                >
                  Warranty &amp; Care
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Shipping & About */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Shipping &amp; About
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-400">
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveView('about');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Our Story
                </a>
              </li>
              <li>
                <a
                  href="#categories"
                  className="hover:text-white transition-colors"
                >
                  Express Delivery
                </a>
              </li>
              <li>
                <a
                  href="#categories"
                  className="hover:text-white transition-colors"
                >
                  30-Day Returns
                </a>
              </li>
              <li>
                <a
                  href="/new-arrivals"
                  onClick={(e) => {
                    e.preventDefault();
                    openCatalogPage({ onlyNewArrivals: true });
                  }}
                  className="hover:text-white transition-colors"
                >
                  New Drops
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Join the Drop List */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-3">
              JOIN THE DROP LIST
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 mb-4">
              Early access to limited-edition colorways and sneaker drops.
            </p>
            <form onSubmit={handleSubscribe} noValidate className="flex items-center gap-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="Enter your email"
                aria-label="Email address for drop list"
                className="flex-1 h-11 rounded-full border border-white/15 bg-[#242426] px-4 text-xs sm:text-sm text-white placeholder:text-zinc-400 focus:border-[#E50914] focus:outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to drop list"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E50914] text-white transition-all duration-200 hover:scale-105 hover:bg-[#C9000D] cursor-pointer disabled:opacity-50"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            {feedback && (
              <p
                className={`mt-2.5 text-xs ${
                  feedback.type === 'success'
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright Section */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <p>
            &copy; {BRAND_CONFIG.copyrightYear} {BRAND_CONFIG.name}. All rights
            reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href={`mailto:${BRAND_CONFIG.supportEmail}?subject=Privacy%20Policy`}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href={`mailto:${BRAND_CONFIG.supportEmail}?subject=Terms%20and%20Conditions`}
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
