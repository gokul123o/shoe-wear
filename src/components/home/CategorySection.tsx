import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug } from '../../types/product';

const PANEL_SPANS = [
  'col-span-2 md:col-span-7 md:row-span-2 min-h-[340px] sm:min-h-[440px] lg:min-h-[580px]',
  'col-span-1 md:col-span-5 min-h-[240px] sm:min-h-[270px] lg:min-h-[282px]',
  'col-span-1 md:col-span-5 min-h-[240px] sm:min-h-[270px] lg:min-h-[282px]',
  'col-span-1 md:col-span-6 min-h-[250px] sm:min-h-[300px] lg:min-h-[320px]',
  'col-span-1 md:col-span-6 min-h-[250px] sm:min-h-[300px] lg:min-h-[320px]',
];

export function CategorySection() {
  const { categories, products, openCatalogPage } = useStore();

  const handleCategoryClick = (slug: CategorySlug) => {
    openCatalogPage({ category: slug });
  };

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="editorial-grain overflow-hidden py-20 sm:py-28 bg-[#EAEAE6] border-t border-black/10"
    >
      {/* Subtle architectural halftone corner accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-56 w-56 sm:h-80 sm:w-80 halftone-pattern opacity-45"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Brutalist Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 sm:pb-12 border-b border-black/15">
          <div className="lg:col-span-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E50914] mb-3">
              01 // ARCHIVE INDEX
            </p>
            <h2
              id="categories-heading"
              className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.88] text-[#151515]"
            >
              Shop By
              <span className="block text-[#151515]">Category.</span>
            </h2>
          </div>

          <div className="lg:col-span-4 flex flex-col lg:items-end justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#555555] max-w-xs lg:text-right leading-relaxed">
              Five architectural footwear divisions engineered for asphalt,
              hardwood, and relentless movement.
            </p>
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#151515]">
              <span className="h-2 w-2 bg-[#E50914]" />
              <span>0{categories.length} Divisions</span>
            </span>
          </div>
        </div>

        {/* Asymmetrical Photographic Editorial Grid */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 md:grid-cols-12 gap-3.5 sm:gap-4">
          {categories.map((category, idx) => {
            const leadProduct = products.find(
              (p) => p.category === category.slug
            );
            const hoverCutout = leadProduct?.variants?.[0]?.image_url;
            const spanClass =
              PANEL_SPANS[idx] ?? 'col-span-1 md:col-span-4 min-h-[260px]';
            const indexCode = String(idx + 1).padStart(2, '0');

            return (
              <motion.button
                key={category.id}
                type="button"
                onClick={() => handleCategoryClick(category.slug)}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group relative flex flex-col justify-between overflow-hidden bg-[#151515] border border-black/15 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E50914] ${spanClass}`}
              >
                {/* Primary Full-Bleed Campaign Photo */}
                <img
                  src={category.image_url}
                  alt={category.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />

                {/* Editorial Vignette & Red Accent Wash on Hover */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30 transition-opacity duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#E50914]/20 mix-blend-multiply opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />

                {/* Hover Secondary Imagery Reveal (Lead Category Sneaker) */}
                {hoverCutout && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-10 sm:right-6 sm:top-12 w-28 sm:w-44 lg:w-52 opacity-0 translate-y-4 rotate-[-8deg] transition-all duration-500 ease-out group-hover:opacity-95 group-hover:translate-y-0 group-hover:rotate-[-3deg]"
                  >
                    <img
                      src={hoverCutout}
                      alt=""
                      loading="lazy"
                      className="w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                )}

                {/* Top Meta Bar: Numbered Label + Style Count */}
                <div className="relative z-10 w-full flex items-center justify-between gap-2 p-3 sm:p-6">
                  <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-white/90 shrink-0">
                    <span className="text-[#E50914]">[{indexCode}]</span>
                    <span className="hidden sm:inline text-white/60">
                      DIVISION
                    </span>
                  </span>

                  <span className="border border-white/25 bg-black/55 backdrop-blur-xs px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-white transition-colors duration-300 group-hover:border-[#E50914] group-hover:bg-[#E50914] shrink-0">
                    {category.product_count}{' '}
                    {category.product_count === 1 ? 'Drop' : 'Drops'}
                  </span>
                </div>

                {/* Bottom Oversized Category Typography + Directional Arrow */}
                <div className="relative z-10 w-full flex items-end justify-between gap-2 p-3 sm:p-6">
                  <div className="min-w-0 flex-1">
                    <p className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-300 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 mb-1">
                      Explore Division
                    </p>
                    <h3
                      className={`font-black uppercase tracking-tighter text-white leading-[0.9] transition-transform duration-300 group-hover:translate-x-1 truncate ${
                        idx === 0
                          ? 'text-2xl sm:text-5xl lg:text-6xl'
                          : 'text-[14px] sm:text-3xl lg:text-4xl'
                      }`}
                    >
                      {category.name}
                    </h3>
                  </div>

                  <span className="flex h-7 w-7 sm:h-12 sm:w-12 shrink-0 items-center justify-center border border-white/30 bg-black/45 text-white transition-all duration-300 group-hover:border-[#E50914] group-hover:bg-[#E50914]">
                    <ArrowUpRight className="h-3.5 w-3.5 sm:h-5 sm:w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
