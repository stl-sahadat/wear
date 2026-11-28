"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { HeroSlide } from "@/lib/types";

export function HeroSlider({ initialSlides = [] }: { initialSlides: HeroSlide[] }) {
  const slides = initialSlides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    if (index >= slides.length) setIndex(0);
  }, [slides.length, index]);

  const next = useCallback(() => {
    if (slides.length <= 1) return;
    setIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, [slides.length]);

  const prev = useCallback(() => {
    if (slides.length <= 1) return;
    setIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(next, 4500);
    return () => clearInterval(timer);
  }, [paused, next, slides.length]);

  if (slides.length === 0) return null;

  return (
    <div
      className="relative w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-3 group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => setTouchStart(e.targetTouches[0].clientX)}
      onTouchMove={(e) => setTouchEnd(e.targetTouches[0].clientX)}
      onTouchEnd={() => {
        if (touchStart === null || touchEnd === null) return;
        const diff = touchStart - touchEnd;
        if (diff > 50) next();
        else if (diff < -50) prev();
        setTouchStart(null);
        setTouchEnd(null);
      }}
    >
      <div className="relative w-full aspect-[2.1/1] sm:aspect-[21/9] lg:aspect-[7/3] min-h-[170px] sm:min-h-0 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-neutral-200 bg-neutral-900">
        <div
          className="flex w-full h-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, idx) => {
            const key = slide._id || slide.id || idx;
            const link = slide.link || "/products";
            const buttonText = slide.buttonText || "Explore More";
            return (
              <div
                key={key}
                className="relative w-full h-full flex-shrink-0 select-none"
              >
                <Image
                  src={slide.image}
                  alt={slide.title || "Hero Banner"}
                  fill
                  priority={idx === 0}
                  className="object-fill object-center"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1280px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-black/10" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 sm:px-8 z-10">
                  {slide.badge && (
                    <div className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-4 sm:py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[9px] sm:text-sm font-medium tracking-wider mb-1 sm:mb-4 shadow-sm">
                      <Sparkles className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-white" />
                      <span>{slide.badge}</span>
                    </div>
                  )}
                  <h2 className="text-sm sm:text-4xl md:text-5xl lg:text-6xl font-bold sm:font-extrabold text-white tracking-tight drop-shadow-md max-w-3xl line-clamp-1 sm:line-clamp-none">
                    {slide.title}
                  </h2>
                  {slide.subtitle && (
                    <p className="mt-0.5 sm:mt-3 text-[10px] sm:text-base md:text-lg text-neutral-200 font-medium max-w-xl line-clamp-1 sm:line-clamp-2 drop-shadow">
                      {slide.subtitle}
                    </p>
                  )}
                  <div className="mt-2 sm:mt-8">
                    <Link
                      href={link}
                      className="inline-flex items-center gap-1 sm:gap-3 px-3 py-1 sm:px-8 sm:py-3.5 rounded-full bg-white text-black font-bold text-[11px] sm:text-base shadow-2xl hover:bg-neutral-100 hover:scale-105 active:scale-95 transition-all duration-300 group/btn border border-white/60 cursor-pointer"
                    >
                      <span>{buttonText}</span>
                      <ArrowRight className="w-3 h-3 sm:w-5 sm:h-5 transition-transform duration-300 group-hover/btn:translate-x-1.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous Slide"
              className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-200 opacity-80 sm:opacity-0 group-hover:opacity-100 hover:scale-110 z-20 shadow-lg cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next Slide"
              className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-200 opacity-80 sm:opacity-0 group-hover:opacity-100 hover:scale-110 z-20 shadow-lg cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
            </button>

            <div className="absolute bottom-2.5 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2.5 z-20">
              {slides.map((slide, idx) => (
                <button
                  key={slide._id || slide.id || idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex(idx);
                  }}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`transition-all duration-300 rounded-full h-1.5 sm:h-2.5 cursor-pointer ${
                    index === idx
                      ? "w-5 sm:w-8 bg-white shadow-md"
                      : "w-1.5 sm:w-2.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
