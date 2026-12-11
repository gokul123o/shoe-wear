import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useStore } from '../../context/StoreContext';

interface LookbookFrame {
  id: string;
  code: string;
  caption: string;
  location: string;
  imageUrl: string;
  spanClass: string;
  categorySlug: string;
}

const LOOKBOOK_FRAMES: LookbookFrame[] = [
  {
    id: 'look-01',
    code: 'LOOK // 01',
    caption: 'ASPHALT VELOCITY',
    location: 'KOCHI // 09°56′N',
    imageUrl: '/images/cat-running.webp',
    spanClass: 'col-span-2 md:col-span-5 md:row-span-2 min-h-[340px] md:min-h-[520px]',
    categorySlug: 'running',
  },
  {
    id: 'look-02',
    code: 'LOOK // 02',
    caption: 'CONCRETE MONOLITH',
    location: 'BENGALURU // 12°58′N',
    imageUrl: '/images/brand-story.webp',
    spanClass: 'col-span-1 md:col-span-4 min-h-[240px] md:min-h-[252px]',
    categorySlug: 'training',
  },
  {
    id: 'look-03',
    code: 'LOOK // 03',
    caption: 'NIGHT COURT',
    location: 'MUMBAI // 19°04′N',
    imageUrl: '/images/cat-basketball.webp',
    spanClass: 'col-span-1 md:col-span-3 min-h-[240px] md:min-h-[252px]',
    categorySlug: 'basketball',
  },
  {
    id: 'look-04',
    code: 'LOOK // 04',
    caption: 'RAW SILHOUETTE',
    location: 'DELHI // 28°36′N',
    imageUrl: '/images/cat-lifestyle.webp',
    spanClass: 'col-span-1 md:col-span-3 min-h-[240px] md:min-h-[252px]',
    categorySlug: 'lifestyle',
  },
  {
    id: 'look-05',
    code: 'LOOK // 05',
    caption: 'DAILY ARCHIVE',
    location: 'CHENNAI // 13°04′N',
    imageUrl: '/images/cat-casual.webp',
    spanClass: 'col-span-1 md:col-span-4 min-h-[240px] md:min-h-[252px]',
    categorySlug: 'casual',
  },
];

export function CommunitySection() {
  const { setActiveCategory, setActiveGender } = useStore();

  const handleJump = (slug: string) => {
    setActiveGender('all');
    setActiveCategory(slug);
    document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="editorial-grain relative overflow-hidden py-20 sm:py-28 bg-[#F4EFE6] border-t border-black/10 text-[#151515]"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Brutalist Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-black/15">
          <div className="lg:col-span-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E50914] mb-3">
              05 // STREET ARCHIVE
            </p>
            <h2
              id="community-heading"
              className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.88] text-[#151515]"
            >
              Seen In
              <span className="block text-[#E50914]">The Wild.</span>
            </h2>
          </div>

          <div className="lg:col-span-4 flex flex-col lg:items-end gap-2">
            <p className="text-xs sm:text-sm text-[#555555] max-w-xs lg:text-right leading-relaxed">
              Campaign dispatches from the TaperedX collective across India’s
              streetwear and running underground.
            </p>
            <a
              href={BRAND_CONFIG.social.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#151515] hover:text-[#E50914] transition-colors"
            >
              <span>@TAPEREDX.IN</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Irregular Fashion Campaign Grid */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 md:grid-cols-12 gap-3.5 sm:gap-4">
          {LOOKBOOK_FRAMES.map((frame, idx) => (
            <motion.button
              key={frame.id}
              type="button"
              onClick={() => handleJump(frame.categorySlug)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`group relative overflow-hidden bg-[#151515] border border-black/15 text-left cursor-pointer ${frame.spanClass}`}
            >
              <img
                src={frame.imageUrl}
                alt={frame.caption}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover grayscale-[25%] contrast-105 transition-all duration-700 ease-out group-hover:grayscale-0 group-hover:scale-106"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
              />

              {/* Top Editorial Tag */}
              <div className="relative z-10 flex items-center justify-between p-3.5 sm:p-5">
                <span className="bg-black/60 border border-white/20 px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.18em] text-white">
                  {frame.code}
                </span>
                <span className="hidden sm:inline text-[10px] font-mono uppercase tracking-[0.16em] text-white/75">
                  {frame.location}
                </span>
              </div>

              {/* Bottom Caption */}
              <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-3.5 sm:p-5">
                <h3 className="text-base sm:text-xl font-black uppercase tracking-tight text-white">
                  {frame.caption}
                </h3>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/25 bg-black/50 text-white transition-colors duration-300 group-hover:border-[#E50914] group-hover:bg-[#E50914]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Follow Us on Instagram Bottom Strip */}
        <div className="mt-8 pt-6 border-t border-black/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E50914]">
              FOLLOW US ON INSTAGRAM
            </p>
            <p className="text-sm sm:text-base font-black uppercase tracking-tight text-[#151515] mt-0.5">
              Daily Drops, Restocks &amp; KITS.DEX Jerseys
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={BRAND_CONFIG.social.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-black/20 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#151515] hover:border-[#E50914] hover:text-[#E50914] transition-colors"
            >
              <span>@taperedx.in</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <a
              href={BRAND_CONFIG.social.instagramSecondary}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-black/20 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#151515] hover:border-[#E50914] hover:text-[#E50914] transition-colors"
            >
              <span>@taperedx2.0</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <a
              href={BRAND_CONFIG.social.instagramJerseys}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[#0044FF]/35 bg-[#0044FF] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0033CC] transition-colors"
            >
              <span>@kits.dex (Jerseys)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
