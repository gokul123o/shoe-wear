import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { HeroSlide } from '../../types/product';

interface ShoeCarouselProps {
  slides: HeroSlide[];
  activeIndex: number;
  direction: 1 | -1;
  reducedMotion: boolean;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
}

export function ShoeCarousel({
  slides,
  activeIndex,
  direction,
  reducedMotion,
  onSwipeNext,
  onSwipePrev,
}: ShoeCarouselProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const shoeRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const activeSlide = slides[activeIndex];

  // Continuous subtle floating animation
  useEffect(() => {
    if (reducedMotion || !floatRef.current || !shadowRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(floatRef.current, {
        y: -14,
        duration: 2.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      gsap.to(shadowRef.current, {
        scaleX: 0.88,
        opacity: 0.45,
        duration: 2.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }, stageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Cinematic 3D sneaker entrance transition on slide change
  useEffect(() => {
    if (!shoeRef.current || !haloRef.current) return;

    if (reducedMotion) {
      gsap.fromTo(
        shoeRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power1.out' }
      );
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        shoeRef.current,
        {
          x: direction * 150,
          y: 28,
          scale: 0.78,
          rotation: direction * 16,
          rotationY: direction * -24,
          opacity: 0,
          filter: 'blur(6px)',
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          rotation: -8,
          rotationY: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'filter',
        }
      );

      gsap.fromTo(
        haloRef.current,
        { scale: 0.85, opacity: 0.35 },
        { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }
      );
    }, stageRef);

    return () => ctx.revert();
  }, [activeIndex, direction, reducedMotion]);

  // Desktop mouse-based 3D parallax & gentle rotation
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !stageRef.current || !shoeRef.current) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(shoeRef.current, {
      x: nx * 24,
      y: ny * 18,
      rotationY: nx * 14,
      rotationX: -ny * 10,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    if (haloRef.current) {
      gsap.to(haloRef.current, {
        x: -nx * 16,
        y: -ny * 12,
        duration: 0.8,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const handlePointerLeave = () => {
    if (reducedMotion || !shoeRef.current) return;
    gsap.to(shoeRef.current, {
      x: 0,
      y: 0,
      rotationY: 0,
      rotationX: 0,
      duration: 0.8,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    if (haloRef.current) {
      gsap.to(haloRef.current, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) {
        onSwipeNext();
      } else {
        onSwipePrev();
      }
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex items-center justify-center w-full h-[320px] sm:h-[400px] lg:h-[540px] select-none touch-pan-y"
      style={{ perspective: '1200px' }}
    >
      {/* Glowing circular orbital halo ring */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="absolute w-[230px] h-[230px] sm:w-[330px] sm:h-[330px] lg:w-[440px] lg:h-[440px] rounded-full transition-colors duration-700 pointer-events-none"
        style={{
          border: `1.5px solid ${activeSlide.halo_color}`,
          boxShadow: `0 0 80px -10px ${activeSlide.halo_color}, inset 0 0 60px -20px ${activeSlide.halo_color}`,
        }}
      />

      {/* Ambient radial spotlight */}
      <div
        aria-hidden="true"
        className="absolute w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] lg:w-[560px] lg:h-[560px] rounded-full blur-3xl opacity-35 transition-all duration-700 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${activeSlide.accent_color} 0%, ${activeSlide.secondary_glow} 40%, transparent 72%)`,
        }}
      />

      {/* Floating sneaker container */}
      <div
        ref={floatRef}
        className="relative z-10 flex items-center justify-center w-full max-w-[330px] sm:max-w-[460px] lg:max-w-[600px]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <img
          ref={shoeRef}
          key={activeSlide.id}
          src={activeSlide.image_url}
          alt={activeSlide.shoe_name}
          className="w-full h-auto object-contain sneaker-blend drop-shadow-[0_32px_48px_rgba(0,0,0,0.85)] will-change-transform"
          draggable={false}
        />
      </div>

      {/* Grounded studio reflection shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="absolute bottom-4 sm:bottom-6 lg:bottom-10 w-[56%] max-w-[360px] h-7 rounded-full blur-xl opacity-65 transition-colors duration-700 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, ${activeSlide.accent_color}66 0%, rgba(0,0,0,0.9) 70%)`,
        }}
      />
    </div>
  );
}
