import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface PromoCardData {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  categorySlug: string;
  imageUrl: string;
  imageAlt: string;
  isOutlineCta?: boolean;
}

const PROMO_CARDS: PromoCardData[] = [
  {
    id: 'promo-running',
    eyebrow: 'SEASONAL DROP // 01',
    title: 'CARBON PROPULSION',
    description:
      'Aerospace-grade nitrogen midsoles tuned for marathon velocity and everyday street wear.',
    ctaLabel: 'Shop Running',
    categorySlug: 'running',
    imageUrl: '/images/hero-1.jpg',
    imageAlt: 'Carbon Propulsion Runner',
  },
  {
    id: 'promo-basketball',
    eyebrow: 'LIMITED EDITION // 02',
    title: 'NIGHT COURT SERIES',
    description:
      'High-impact lockdown and bold sculpted soles built for court dominance & city style.',
    ctaLabel: 'Shop Collection',
    categorySlug: 'basketball',
    imageUrl: '/images/hero-2.jpg',
    imageAlt: 'Night Court Series Sneaker',
    isOutlineCta: true,
  },
];

function PromoFrameDecorations() {
  return (
    <>
      {/* Flowing red organic waves */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 600 600"
        preserveAspectRatio="none"
      >
        <path
          d="M0,120 C160,40 320,210 600,90 L600,0 L0,0 Z"
          fill="#C9000D"
          fillOpacity="0.45"
        />
        <path
          d="M0,470 C210,390 420,560 600,430 L600,600 L0,600 Z"
          fill="#99000A"
          fillOpacity="0.35"
        />
      </svg>

      {/* Top-left 2x6 white dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-5 grid grid-cols-6 gap-1.5"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-white/95" />
        ))}
      </div>

      {/* Top-right taperedx.in signature */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-5 text-xs font-extrabold tracking-tight text-white"
      >
        taperedx.<span className="italic font-semibold">in</span>
      </span>

      {/* Upper-left 4 stacked outlined white triangles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-3.5 flex flex-col gap-0.5"
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <svg
            key={i}
            width="13"
            height="11"
            viewBox="0 0 16 14"
            fill="none"
            className="text-white/90"
          >
            <polygon
              points="8,1.5 14.5,12.5 1.5,12.5"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
        ))}
      </div>

      {/* Subtle mid-left & mid-right dot grids */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-2.5 hidden sm:grid grid-cols-3 gap-1.5 opacity-25"
      >
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-white" />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-2.5 hidden sm:grid grid-cols-3 gap-1.5 opacity-25"
      >
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-white" />
        ))}
      </div>

      {/* Lower-right 4 stacked outlined white triangles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-14 right-3.5 flex flex-col gap-0.5"
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <svg
            key={i}
            width="13"
            height="11"
            viewBox="0 0 16 14"
            fill="none"
            className="text-white/90"
          >
            <polygon
              points="8,1.5 14.5,12.5 1.5,12.5"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
        ))}
      </div>

      {/* Bottom-right 3x6 white dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-5 grid grid-cols-6 gap-1.5"
      >
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-white/95" />
        ))}
      </div>
    </>
  );
}

export function PromotionalSection() {
  const { openCatalogPage } = useStore();

  const jumpToCollection = (category: string) => {
    openCatalogPage({ category });
  };

  return (
    <section
      id="campaigns"
      aria-label="Featured Collections"
      className="editorial-grain overflow-hidden py-14 sm:py-20 bg-gradient-to-b from-[#EFE8DB] via-[#EEEDE9] to-[#ECECE9]"
    >
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {PROMO_CARDS.map((card, idx) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: idx * 0.08 }}
            className="relative overflow-hidden rounded-3xl bg-[#E50914] p-10 sm:p-12 shadow-[0_22px_55px_rgba(229,9,20,0.22)]"
          >
            <PromoFrameDecorations />

            {/* Crisp centered white inner content square/card */}
            <div className="relative z-10 bg-white p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
              <div className="sm:col-span-7 space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E50914]">
                  {card.eyebrow}
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#151515] uppercase">
                  {card.title}
                </h3>
                <p className="text-xs text-[#777777] leading-relaxed">
                  {card.description}
                </p>
                <button
                  type="button"
                  onClick={() => jumpToCollection(card.categorySlug)}
                  className={
                    card.isOutlineCta
                      ? 'inline-flex items-center gap-2 rounded-full border-2 border-[#E50914] bg-white px-5 py-2 text-xs font-bold text-[#E50914] hover:bg-[#E50914] hover:text-white transition-colors cursor-pointer'
                      : 'inline-flex items-center gap-2 rounded-full bg-[#E50914] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C9000D] transition-colors cursor-pointer'
                  }
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="sm:col-span-5 flex items-center justify-center rounded-xl sneaker-frame p-3 aspect-square">
                <img
                  src={card.imageUrl}
                  alt={card.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
