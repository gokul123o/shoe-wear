import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { CategorySlug } from '../../types/product';

export function CategorySection() {
  const { categories, setActiveCategory, setActiveGender } = useStore();

  const handleCategoryClick = (slug: CategorySlug) => {
    setActiveCategory(slug);
    setActiveGender('all');
    const el = document.getElementById('trending');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="py-16 sm:py-24 bg-[#060608]"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="flex items-center gap-4 mb-8 sm:mb-10">
          <h2
            id="categories-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
          >
            Shop by Category
          </h2>
          <span className="h-[1px] w-12 sm:w-20 bg-white/20" />
        </div>

        {/* 5 Campaign Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
          {categories.map((category, idx) => (
            <motion.button
              key={category.id}
              type="button"
              onClick={() => handleCategoryClick(category.slug)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`group relative overflow-hidden rounded-2xl bg-[#101116] border border-white/[0.08] text-left cursor-pointer ${
                idx === 4 ? 'col-span-2 sm:col-span-1' : ''
              } aspect-[3/4]`}
            >
              <img
                src={category.image_url}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Subtle Editorial Gradient Overlay */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-300 group-hover:from-black/95"
              />

              {/* Bottom Content */}
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-2">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-1 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                    {category.product_count} Styles
                  </span>
                  <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight transition-transform duration-300 group-hover:translate-x-0.5">
                    {category.name}
                  </h3>
                </div>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-sm transition-all duration-300 group-hover:bg-white group-hover:text-black group-hover:border-white">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
