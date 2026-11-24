import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import StatCounter from "@/components/StatCounter";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import GalleryStrip from "@/components/GalleryStrip";
import ProgramCard from "@/components/ProgramCard";
import FeatureCard from "@/components/FeatureCard";
import HeroSection from "@/components/HeroSection";

export const metadata: Metadata = {
  title: "HABA — Hruitvik Ambekar Badminton Academy | Pune",
  description:
    "Pune's premier badminton academy coached by BWF international player Hruitvik Ambekar. Join Kids, Junior, Intermediate, or Corporate batches at Level8 Sports, Balewadi.",
};

const testimonials = [
  {
    name: "Rahul M.",
    role: "Parent (Kids Batch)",
    quote:
      "My son started just 3 months ago and the transformation is incredible. Hruitvik sir has a gift for making kids fall in love with the sport. The fun fundamentals approach really works!",
  },
  {
    name: "Sneha K.",
    role: "Student (Intermediate Batch)",
    quote:
      "I've been playing for years but my technique was always off. After just 6 weeks with Hruitvik sir, my drop shots and footwork have completely changed. His international experience really shows.",
  },
  {
    name: "Amit Kulkarni",
    role: "Corporate Batch",
    quote:
      "I joined for fitness but got so much more. The morning corporate batch fits perfectly into my schedule and Hruitvik's energy is infectious. Best decision for my work-life balance.",
  },
  {
    name: "Priya Joshi",
    role: "Parent (Family Batch)",
    quote:
      "The new family batch on Sundays is a dream come true. My daughter and I play together — it's become our special time. Highly recommend to any family!",
  },
  {
    name: "Rohan Patil",
    role: "Junior Batch",
    quote:
      "I was selected for district trials after training here for just one season. The tactical training and match practice sessions are top level.",
  },
];

const programs = [
  {
    icon: "🏸",
    name: "Kids Batch",
    description: "Fun fundamentals, coordination, and love for the sport for children below or just above 10.",
    timings: "Mon–Fri: 7:00–8:00 PM · Sunday: 7:00–8:00 AM",
  },
  {
    icon: "⚡",
    name: "Junior Batch",
    description: "Technique, footwork, and match play for intermediate-level young players.",
    timings: "Mon–Fri: 4:45–6:15 PM and 5:45–7:15 PM",
  },
  {
    icon: "💼",
    name: "Corporate Batch",
    description: "Fitness, stress relief, and team building — perfectly timed for professionals.",
    timings: "Morning: 7–8 AM, 8–9 AM · Evening: 7–8 PM, 8–9 PM",
  },
];

const features = [
  {
    icon: "🏆",
    heading: "Expert Coaching",
    description: "International BWF-level methodology from a player who represented India on the world stage.",
  },
  {
    icon: "👥",
    heading: "Small Batch Sizes",
    description: "Personalised attention for every athlete — not just another number in a crowd.",
  },
  {
    icon: "🎯",
    heading: "All Age Groups",
    description: "Kids to corporate — everyone's welcome. We have a batch designed for you.",
  },
  {
    icon: "🌍",
    heading: "International Methodology",
    description: "Techniques refined in Germany, Malaysia, and India — brought straight to Pune.",
  },
  {
    icon: "🏟️",
    heading: "Pune's Best Facility",
    description: "Professional courts at Level8 Sports, Balewadi — world-class training environment.",
  },
  {
    icon: "📈",
    heading: "Proven Results",
    description: "200+ athletes trained. Coached team became league toppers, unbeaten.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <HeroSection />

      {/* Stats Strip */}
      <section className="bg-dark py-16 border-y border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCounter value="200+" label="Athletes Trained" />
            <StatCounter value="5+" label="Years Experience" />
            <StatCounter value="3" label="Batch Categories" />
            <StatCounter value="BWF" label="International Player" />
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="bg-offwhite py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold font-barlow text-textDark uppercase mb-6">
                From Pune to the World Stage
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                Hruitvik Ambekar is a BWF World Tour player who represented India at the India Open
                Super Series 2019, competed at the Malaysia Open 2019, and became the youngest Indian
                to play in the German Bundesliga. His coaching experience spans 200+ athletes across
                India and Germany — and now he brings that world-class standard home to Pune.
              </p>
              <Link
                href="/about"
                className="inline-flex items-center text-primary font-semibold hover:underline"
              >
                Meet Hruitvik →
              </Link>
            </div>
            <div className="rounded-2xl overflow-hidden bg-gray-300">
              <Image
                src="/images/about-1.jpg"
                alt="Hruitvik Ambekar — BWF international badminton player and coach"
                width={500}
                height={400}
                className="object-cover bg-gray-300 w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Programs Preview */}
      <section className="bg-dark py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold font-barlow text-white uppercase mb-4">
              Our Training Programs
            </h2>
            <p className="text-gray-400">Every age, every skill level — there&apos;s a batch for you.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {programs.map((p) => (
              <ProgramCard key={p.name} {...p} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/programs"
              className="inline-block border border-primary text-primary px-6 py-3 rounded font-semibold hover:bg-primary hover:text-white transition-colors"
            >
              View All Programs
            </Link>
          </div>
        </div>
      </section>

      {/* Why HABA */}
      <section className="bg-offwhite py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold font-barlow text-textDark uppercase mb-4">
              Why HABA?
            </h2>
            <p className="text-gray-600">What sets us apart from the rest.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <FeatureCard key={f.heading} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Carousel */}
      <section className="bg-dark py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold font-barlow text-white uppercase mb-4">
              What Our Athletes Say
            </h2>
          </div>
          <TestimonialCarousel testimonials={testimonials} />
        </div>
      </section>

      {/* Gallery Strip */}
      <section className="bg-dark py-20 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-4xl md:text-5xl font-bold font-barlow text-white uppercase">
              Inside the Academy
            </h2>
          </div>
          <GalleryStrip />
          <div className="mt-8 text-center">
            <Link
              href="/gallery"
              className="inline-block border border-gray-600 text-gray-300 px-6 py-3 rounded font-semibold hover:border-primary hover:text-primary transition-colors"
            >
              View Full Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* Trial CTA Banner */}
      <section
        className="py-24 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0A0A0A 0%, #0d1a3a 50%, #0A0A0A 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #1E6FE8 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-5xl md:text-6xl font-bold font-barlow text-white uppercase mb-6">
            Ready to Pick Up a Racket?
          </h2>
          <p className="text-gray-300 text-xl mb-10">
            Join Pune&apos;s most exciting badminton academy. First trial class is completely free.
          </p>
          <Link
            href="/book-trial"
            className="inline-block bg-white text-primary px-10 py-4 rounded font-bold text-lg hover:bg-gray-100 transition-colors shadow-lg"
          >
            Book Your Free Trial
          </Link>
        </div>
      </section>
    </>
  );
}
