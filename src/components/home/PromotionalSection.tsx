import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function PromotionalSection() {
  const { setActiveCategory, setActiveGender } = useStore();

  const jumpToCollection = (category: string) => {
    setActiveGender('all');
    setActiveCategory(category);
    document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="campaigns"
      aria-label="Featured Collections"
      className="py-12 sm:py-16 bg-[#060608]"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0e1320] via-[#0b0d14] to-[#060608] p-7 sm:p-10 flex flex-col justify-between min-h-[260px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-12 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl transition-opacity group-hover:opacity-80"
          />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-indigo-300">
              SEASONAL CAMPAIGN // 01
            </p>
            <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold italic tracking-tight text-white uppercase">
              CARBON PROPULSION
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400 max-w-sm">
              Aerospace-grade nitrogen midsoles tuned for marathon velocity and
              city endurance.
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => jumpToCollection('running')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <span>Shop Running</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#171124] via-[#0d0c14] to-[#060608] p-7 sm:p-10 flex flex-col justify-between min-h-[260px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-12 h-56 w-56 rounded-full bg-purple-500/20 blur-3xl transition-opacity group-hover:opacity-80"
          />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-purple-300">
              LIMITED EDITION // 02
            </p>
            <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold italic tracking-tight text-white uppercase">
              NIGHT COURT SERIES
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400 max-w-sm">
              High-impact lockdown and iridescent heel stabilizers sculpted for
              court &amp; street.
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => jumpToCollection('basketball')}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              <span>Shop Collection</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
