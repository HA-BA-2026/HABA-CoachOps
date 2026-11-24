import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Testimonials | HABA Pune Badminton Academy",
  description:
    "Read what HABA students and parents say about training with Hruitvik Ambekar in Pune.",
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
  {
    name: "Meera Desai",
    role: "Student (Intermediate Batch)",
    quote:
      "I had given up on badminton after a shoulder injury. Hruitvik sir's training methodology helped me rebuild my technique safely. I'm now playing at a level I never thought possible.",
  },
  {
    name: "Vikram Nair",
    role: "Corporate Batch",
    quote:
      "The evening corporate batch is perfect for professionals. Hruitvik's ability to explain technique clearly even to beginners is remarkable. My smash speed has doubled in 2 months!",
  },
  {
    name: "Anjali Sharma",
    role: "Parent (Kids Batch)",
    quote:
      "My 8-year-old daughter absolutely loves coming to HABA. She used to be shy but the academy has built her confidence immensely. Hruitvik sir has a natural way with children.",
  },
];

export default function TestimonialsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-dark pt-32 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-6xl md:text-7xl font-bold font-barlow text-white uppercase mb-4">
            What Our Athletes Say
          </h1>
          <p className="text-gray-400 text-xl">
            Real results. Real people. Real transformation.
          </p>
        </div>
      </section>

      {/* Testimonials grid */}
      <section className="bg-dark pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-gray-900 rounded-xl p-8 border border-gray-800 hover:border-primary transition-colors">
                <div className="text-accentYellow text-xl mb-4" aria-label="5 stars">
                  ★★★★★
                </div>
                <p className="text-gray-300 leading-relaxed mb-6 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <div className="text-white font-semibold">{t.name}</div>
                  <div className="text-primary text-sm">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-900 py-20 text-center">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold font-barlow text-white uppercase mb-4">
            Ready to Write Your Own Story?
          </h2>
          <p className="text-gray-400 mb-8">
            Your first trial class is free. No commitment required.
          </p>
          <a
            href="/book-trial"
            className="inline-block bg-primary text-white px-8 py-4 rounded font-bold text-lg hover:bg-blue-600 transition-colors"
          >
            Book a Free Trial
          </a>
        </div>
      </section>
    </>
  );
}
