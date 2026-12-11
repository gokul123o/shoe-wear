import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function BrandStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bgWordRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (imageWrapRef.current) {
        gsap.fromTo(
          imageWrapRef.current,
          { clipPath: 'inset(12% 0% 12% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { scale: 1.14, yPercent: -7 },
          {
            scale: 1.04,
            yPercent: 7,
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

      if (bgWordRef.current) {
        gsap.fromTo(
          bgWordRef.current,
          { xPercent: -4 },
          {
            xPercent: 4,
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
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 70%',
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
      className="editorial-grain relative overflow-hidden py-24 sm:py-32 bg-[#F2EDE4] text-[#151515]"
    >
      {/* Layered Oversized Background Typography */}
      <div
        ref={bgWordRef}
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-10 sm:top-6 flex justify-center overflow-hidden"
      >
        <span className="whitespace-nowrap text-[18vw] sm:text-[15vw] font-black uppercase tracking-tighter leading-none text-[#151515]/[0.05]">
          TAPEREDX // LAB
        </span>
      </div>

      {/* Subtle Architectural Crosshair Marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute top-10 left-10 text-xs font-mono text-[#E50914]"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute bottom-10 right-10 text-xs font-mono text-[#151515]/50"
      >
        +
      </span>

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Editorial Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-black/15">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E50914]">
            03 // BRAND CAMPAIGN
          </p>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#666666]">
            ARCHIVE MANIFESTO — EDITION 26
          </p>
        </div>

        {/* Full-Width Dramatic Campaign Composition */}
        <div
          ref={imageWrapRef}
          className="relative overflow-hidden bg-[#151515] border border-black/20 min-h-[460px] sm:min-h-[560px] lg:min-h-[620px] flex items-end lg:items-center"
        >
          <img
            ref={imageRef}
            src="/images/brand-story.webp"
            alt="Athlete sprinting up concrete architectural stairs in taperedx.in footwear"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          />

          {/* Sharp Editorial Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/20 lg:bg-gradient-to-r lg:from-black/92 lg:via-black/60 lg:to-transparent"
          />

          {/* Subtle Vertical Red Registration Line */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-8 top-8 bottom-8 w-[2px] bg-[#E50914]/80 z-10"
          />

          <div
            ref={contentRef}
            className="relative z-10 max-w-2xl p-6 sm:p-12 lg:pl-16 lg:pr-12"
          >
            <span className="inline-block border border-white/25 bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-white mb-5">
              TAPEREDX.IN // MOTION LAB
            </span>

            <h2
              id="story-heading"
              className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.86] text-white"
            >
              NOT MADE
              <span className="block text-[#E50914]">TO BLEND</span>
              <span className="block">IN.</span>
            </h2>

            <p className="mt-6 text-sm sm:text-base text-zinc-300 leading-relaxed max-w-md">
              Built in small architectural runs—pairing sculpted propulsion
              tooling, raw industrial textures, and uncompromising street
              silhouette geometry.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#new-arrivals"
                className="group inline-flex items-center gap-3 bg-[#E50914] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C9000D]"
              >
                <span>Explore New Arrivals</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-400">
                ENGINEERED FOR CONCRETE
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
