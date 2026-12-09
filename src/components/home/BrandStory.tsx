import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function BrandStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { scale: 1.12, yPercent: -6 },
          {
            scale: 1.04,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current.children,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 72%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="our-story"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="py-16 sm:py-24 bg-[#060608]"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4 mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Our Story
          </h2>
          <span className="h-[1px] w-12 sm:w-20 bg-white/20" />
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0c0d12] min-h-[420px] sm:min-h-[520px] lg:min-h-[580px] flex items-center">
          {/* Parallax Campaign Image */}
          <img
            ref={imageRef}
            src="/images/brand-story.jpg"
            alt="Athlete sprinting up concrete architectural stairs in Taperedx footwear"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          />

          {/* Dramatic Editorial Gradient Mask */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#060608]/95 via-[#060608]/75 to-transparent sm:via-[#060608]/60"
          />

          {/* Editorial Typography */}
          <div
            ref={contentRef}
            className="relative z-10 max-w-xl p-7 sm:p-12 lg:p-16"
          >
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-indigo-300 mb-3">
              ENGINEERED FOR MOTION
            </p>
            <h3
              id="story-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[0.95] text-white uppercase"
            >
              BUILT
              <span className="block font-light italic text-zinc-300 lowercase text-3xl sm:text-4xl lg:text-5xl my-1">
                to
              </span>
              MOVE.
            </h3>
            <p className="mt-5 text-sm sm:text-base text-zinc-300 leading-relaxed max-w-md">
              Every silhouette begins in our motion lab—balancing carbon-infused
              propulsion, breathable knit geometry, and sculpted luxury form for
              athletes who never stand still.
            </p>
            <div className="mt-7">
              <a
                href="#new-arrivals"
                className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-xs sm:text-sm font-semibold text-black transition-colors hover:bg-zinc-200"
              >
                <span>Discover More</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
