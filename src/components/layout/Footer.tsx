import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useStore } from '../../context/StoreContext';

export function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useStore();

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast(`Welcome to ${BRAND_CONFIG.name} — ${email} subscribed.`);
    setEmail('');
  };

  return (
    <footer className="bg-[#050507] border-t border-white/[0.08] pt-16 pb-10">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand Identity */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <svg
                width="26"
                height="20"
                viewBox="0 0 32 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-white"
                aria-hidden="true"
              >
                <path
                  d="M2 21L8.5 3H14.2L17.8 14.2L22.5 3H29.5L22.8 21H17.1L13.4 9.8L8.8 21H2Z"
                  fill="currentColor"
                />
              </svg>
              <span className="text-lg font-extrabold tracking-[0.14em] italic text-white">
                {BRAND_CONFIG.name}
              </span>
            </div>
            <p className="mt-2 text-[11px] font-semibold tracking-[0.26em] uppercase text-zinc-500">
              {BRAND_CONFIG.tagline}
            </p>
            <p className="mt-4 text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm">
              {BRAND_CONFIG.description}
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href={BRAND_CONFIG.social.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/30 hover:text-white transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={BRAND_CONFIG.social.twitter}
                target="_blank"
                rel="noreferrer"
                aria-label="X / Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/30 hover:text-white transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href={BRAND_CONFIG.social.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/30 hover:text-white transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3v6Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Customer Service */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Customer Service
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-400">
              <li>
                <a href="#trending" className="hover:text-white transition-colors">
                  Size &amp; Fit Guide
                </a>
              </li>
              <li>
                <a href="#trending" className="hover:text-white transition-colors">
                  Order Tracking
                </a>
              </li>
              <li>
                <a href="#trending" className="hover:text-white transition-colors">
                  Contact Concierge
                </a>
              </li>
              <li>
                <a href="#trending" className="hover:text-white transition-colors">
                  Warranty &amp; Care
                </a>
              </li>
            </ul>
          </div>

          {/* Shipping & Returns */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Shipping &amp; About
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-400">
              <li>
                <a href="#our-story" className="hover:text-white transition-colors">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#categories" className="hover:text-white transition-colors">
                  Express Delivery
                </a>
              </li>
              <li>
                <a href="#categories" className="hover:text-white transition-colors">
                  30-Day Returns
                </a>
              </li>
              <li>
                <a href="#new-arrivals" className="hover:text-white transition-colors">
                  Innovation Lab
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white mb-3">
              Join the Drop List
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 mb-4">
              Early access to limited-edition colorways and lab prototypes.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address for newsletter"
                className="flex-1 h-11 rounded-full border border-white/15 bg-white/[0.04] px-4 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            &copy; {BRAND_CONFIG.copyrightYear} {BRAND_CONFIG.name} Footwear
            Studio. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#hero" className="hover:text-zinc-300 transition-colors">
              Privacy Policy
            </a>
            <a href="#hero" className="hover:text-zinc-300 transition-colors">
              Terms of Use
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
