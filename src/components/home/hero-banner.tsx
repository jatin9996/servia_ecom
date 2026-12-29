"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { HERO_SLIDES, type HeroSlide } from "@/components/home/hero-slides";
import { CouponHighlight } from "@/components/promo/coupon-highlight";

const AUTOPLAY_MS = 5000;
const TRANSITION_MS = 720;
const SWIPE_THRESHOLD = 42;

type LoopSlide = HeroSlide & { loopKey: string; realIndex: number };

function wrapIndex(index: number, count: number) {
  return ((index % count) + count) % count;
}

export function HeroBanner({
  slides = HERO_SLIDES,
  pausedExternally = false,
}: {
  slides?: HeroSlide[];
  pausedExternally?: boolean;
}) {
  const count = slides.length;
  const loopSlides = useMemo<LoopSlide[]>(() => {
    if (count === 0) return [];
    const first = slides[0];
    const last = slides[count - 1];
    return [
      { ...last, loopKey: `${last.id}-clone-start`, realIndex: count - 1 },
      ...slides.map((slide, realIndex) => ({
        ...slide,
        loopKey: slide.id,
        realIndex,
      })),
      { ...first, loopKey: `${first.id}-clone-end`, realIndex: 0 },
    ];
  }, [count, slides]);

  const [index, setIndex] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoplayEpoch, setAutoplayEpoch] = useState(0);
  const transitioningRef = useRef(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const hoverCapable = useRef(false);

  const realIndex = index <= 0 ? count - 1 : index >= count + 1 ? 0 : index - 1;
  const slideSignature = slides.map((slide) => slide.id).join("|");

  useEffect(() => {
    setIndex(count > 0 ? 1 : 0);
    transitioningRef.current = false;
    setAnimate(false);
    const frame = window.requestAnimationFrame(() => setAnimate(true));
    return () => window.cancelAnimationFrame(frame);
  }, [count, slideSignature]);

  const resetAutoplay = useCallback(() => {
    setAutoplayEpoch((value) => value + 1);
  }, []);

  const jumpWithoutAnimation = useCallback((next: number) => {
    setAnimate(false);
    setIndex(next);
    transitioningRef.current = false;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setAnimate(true));
    });
  }, []);

  const goToLoopIndex = useCallback(
    (next: number) => {
      if (count < 2) return;
      if (transitioningRef.current && animate && !reducedMotion) return;
      const clamped = Math.max(0, Math.min(count + 1, next));
      if (reducedMotion) {
        const wrapped = clamped <= 0 ? count : clamped >= count + 1 ? 1 : clamped;
        setAnimate(false);
        setIndex(wrapped);
        transitioningRef.current = false;
        return;
      }
      transitioningRef.current = true;
      setAnimate(true);
      setIndex(clamped);
    },
    [animate, count, reducedMotion],
  );

  const goBy = useCallback(
    (delta: number, manual = false) => {
      if (count < 2) return;
      goToLoopIndex(index + delta);
      if (manual) resetAutoplay();
    },
    [count, goToLoopIndex, index, resetAutoplay],
  );

  const goToReal = useCallback(
    (target: number) => {
      if (count < 2) return;
      const current = realIndex;
      const normalized = wrapIndex(target, count);
      if (normalized === current) return;
      goToLoopIndex(normalized + 1);
      resetAutoplay();
    },
    [count, goToLoopIndex, realIndex, resetAutoplay],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => {
      setReducedMotion(media.matches);
      hoverCapable.current = hover.matches;
    };
    sync();
    media.addEventListener("change", sync);
    hover.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      hover.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (count < 2 || paused || pausedExternally || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      goBy(1, false);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplayEpoch, count, goBy, paused, pausedExternally, reducedMotion]);

  useEffect(() => {
    if (!transitioningRef.current) return;
    const timeout = window.setTimeout(() => {
      transitioningRef.current = false;
      if (index === 0) jumpWithoutAnimation(count);
      else if (index === count + 1) jumpWithoutAnimation(1);
    }, TRANSITION_MS + 40);
    return () => window.clearTimeout(timeout);
  }, [count, index, jumpWithoutAnimation]);

  const onTransitionEnd = () => {
    transitioningRef.current = false;
    if (index === 0) jumpWithoutAnimation(count);
    else if (index === count + 1) jumpWithoutAnimation(1);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    goBy(dx < 0 ? 1 : -1, true);
  };

  if (count === 0) return null;

  return (
    <section
      className="hero-banner relative isolate w-full overflow-hidden bg-surface-low"
      aria-roledescription="carousel"
      aria-label="Featured Seravia promotions"
      onMouseEnter={() => {
        if (hoverCapable.current) setPaused(true);
      }}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        pointerStart.current = null;
      }}
      onKeyDown={(event: ReactKeyboardEvent<HTMLElement>) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goBy(-1, true);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goBy(1, true);
        }
      }}
      tabIndex={0}
    >
      <div className="hero-banner-frame relative w-full overflow-hidden">
        <div
          className="hero-banner-track flex h-full"
          style={{
            transform: `translate3d(-${index * 100}%, 0, 0)`,
            transition:
              animate && !reducedMotion
                ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                : "none",
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {loopSlides.map((slide, loopIndex) => {
            const active = loopIndex === index;
            const isFirstReal = loopIndex === 1;
            const hasOverlayText = Boolean(
              slide.eyebrow || slide.title || slide.copy || slide.couponCode || slide.cta,
            );
            const mobileSrc = slide.mobileImage || slide.image;
            return (
              <article
                key={slide.loopKey}
                className={`hero-banner-slide relative flex h-full w-full shrink-0 flex-col overflow-hidden bg-surface-lowest sm:block ${
                  active ? "is-active" : ""
                }`}
                aria-hidden={!active}
                inert={!active}
              >
                {/* Mobile: uncropped image stacked above text/CTA so bottles are never covered */}
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface-low sm:absolute sm:inset-0 sm:aspect-auto">
                {mobileSrc !== slide.image ? (
                  <>
                    <Image
                      src={slide.image}
                      alt={active ? slide.imageAlt : ""}
                      fill
                      priority={isFirstReal}
                      sizes="100vw"
                      className="hero-banner-media hidden object-cover sm:block"
                      style={
                        {
                          "--hero-pos-desktop": slide.desktopPosition,
                          "--hero-pos-mobile": slide.mobilePosition,
                        } as CSSProperties
                      }
                    />
                    <Image
                      src={mobileSrc}
                      alt={active ? slide.imageAlt : ""}
                      fill
                      priority={isFirstReal}
                      sizes="100vw"
                      className="hero-banner-media object-cover object-bottom sm:hidden"
                      style={
                        {
                          "--hero-pos-desktop": slide.desktopPosition,
                          "--hero-pos-mobile": slide.mobilePosition,
                        } as CSSProperties
                      }
                    />
                  </>
                ) : (
                  <Image
                    src={slide.image}
                    alt={active ? slide.imageAlt : ""}
                    fill
                    priority={isFirstReal}
                    sizes="100vw"
                    className={`hero-banner-media object-cover ${
                      slide.tone === "portrait" ? "hero-banner-media-portrait" : ""
                    }`}
                    style={
                      {
                        "--hero-pos-desktop": slide.desktopPosition,
                        "--hero-pos-mobile": slide.mobilePosition,
                      } as CSSProperties
                    }
                  />
                )}
                </div>
                {hasOverlayText ? (
                  <>
                    <div
                      className={`hero-banner-scrim absolute inset-0 hidden sm:block ${
                        slide.tone === "portrait"
                          ? "hero-banner-scrim-portrait"
                          : "hero-banner-scrim-light"
                      }`}
                    />
                    <div className="page relative z-10 flex flex-1 items-center pb-12 pt-5 sm:h-full sm:pb-20 sm:pt-8 lg:pb-12">
                      <div
                        className={`hero-banner-copy max-w-full sm:max-w-sm lg:max-w-lg ${
                          active ? "is-active" : ""
                        }`}
                      >
                        {slide.eyebrow ? (
                          <p className="font-label text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">
                            {slide.eyebrow}
                          </p>
                        ) : null}
                        {slide.title ? (
                          slide.realIndex === 0 && !slide.loopKey.includes("clone") ? (
                            <h1 className="mt-1 font-headline text-[1.55rem] leading-[1.15] tracking-[-0.03em] text-balance text-on-surface sm:mt-4 sm:text-[2.35rem] lg:text-[3rem] lg:leading-[1.08]">
                              {slide.title}
                            </h1>
                          ) : (
                            <p className="mt-1 font-headline text-[1.55rem] leading-[1.15] tracking-[-0.03em] text-balance text-on-surface sm:mt-4 sm:text-[2.35rem] lg:text-[3rem] lg:leading-[1.08]">
                              {slide.title}
                            </p>
                          )
                        ) : null}
                        {slide.copy ? (
                          <p className="mt-2 max-w-md font-body text-sm text-pretty text-on-surface-variant sm:mt-4 sm:text-body-md lg:text-body-lg">
                            {slide.copy}
                          </p>
                        ) : null}
                        {slide.couponCode ? (
                          <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4">
                            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-on-surface-variant">
                              Use code
                            </span>
                            <CouponHighlight code={slide.couponCode} />
                          </div>
                        ) : null}
                        {slide.cta ? (
                          <div className="mt-4 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3">
                            <Link href={slide.cta.href} className="btn w-full sm:w-auto">
                              {slide.cta.label}
                            </Link>
                            {slide.secondaryCta ? (
                              <Link
                                href={slide.secondaryCta.href}
                                className="btn-line w-full bg-white/70 sm:w-auto"
                              >
                                {slide.secondaryCta.label}
                              </Link>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </>
                ) : null}
              </article>
            );
          })}
        </div>

        {count > 1 ? (
          <>
            <button
              type="button"
              className="hero-banner-arrow hero-banner-arrow-prev"
              aria-label="Previous banner"
              onClick={() => goBy(-1, true)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className="hero-banner-arrow hero-banner-arrow-next"
              aria-label="Next banner"
              onClick={() => goBy(1, true)}
            >
              <span aria-hidden="true">›</span>
            </button>

            <div
              className="hero-banner-dots"
              role="tablist"
              aria-label="Banner pagination"
            >
              {slides.map((slide, slideIndex) => {
                const selected = slideIndex === realIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-label={`${slideIndex + 1} of ${count}`}
                    aria-selected={selected}
                    className={`hero-banner-dot ${selected ? "is-active" : ""}`}
                    onClick={() => goToReal(slideIndex)}
                  />
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
