"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Testimonial {
  name: string;
  role: string;
  quote: string;
}

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
}

export default function TestimonialCarousel({
  testimonials,
}: TestimonialCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const goNext = () => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % testimonials.length);
  };

  const goPrev = () => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="relative">
      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.4 }}
            className="bg-gray-900 rounded-xl p-8 mx-auto max-w-2xl"
          >
            <div className="text-accentYellow text-2xl mb-4" aria-label="5 stars">
              ★★★★★
            </div>
            <p className="text-gray-300 text-lg leading-relaxed mb-6 italic">
              &ldquo;{testimonials[current].quote}&rdquo;
            </p>
            <div>
              <div className="text-white font-semibold">{testimonials[current].name}</div>
              <div className="text-primary text-sm">{testimonials[current].role}</div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          onClick={goPrev}
          aria-label="Previous testimonial"
          className="text-gray-400 hover:text-white transition-colors p-2"
        >
          ←
        </button>
        <div className="flex gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to testimonial ${i + 1}`}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === current ? "bg-primary" : "bg-gray-600"
              }`}
            />
          ))}
        </div>
        <button
          onClick={goNext}
          aria-label="Next testimonial"
          className="text-gray-400 hover:text-white transition-colors p-2"
        >
          →
        </button>
      </div>
    </div>
  );
}
