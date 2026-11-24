import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Training Programs | HABA Pune Badminton Academy",
  description:
    "Explore HABA's badminton training programs: Kids, Junior, Intermediate, Corporate, and Family batches in Pune. Morning and evening slots available.",
};

const programs = [
  {
    icon: "🏸",
    name: "Kids Batch",
    ageLevel: "Below 10 / just above 10",
    focus: ["Fun fundamentals", "Coordination development", "Love for the sport", "Basic strokes and movement"],
    timings: [
      { days: "Mon–Fri", time: "7:00 PM – 8:00 PM" },
      { days: "Sunday", time: "7:00 AM – 8:00 AM (newly launched)" },
    ],
    isNew: false,
    description:
      "Our kids batch is designed to make badminton the highlight of your child's week. Through games and structured drills, we build coordination, confidence, and genuine love for the sport.",
  },
  {
    icon: "⚡",
    name: "Junior Batch",
    ageLevel: "Intermediate skill level",
    focus: ["Technique refinement", "Footwork patterns", "Match play", "Tactical awareness"],
    timings: [
      { days: "Mon–Fri", time: "4:45 PM – 6:15 PM" },
      { days: "Mon–Fri", time: "5:45 PM – 7:15 PM" },
    ],
    isNew: false,
    description:
      "Built for players who already have a foundation and are ready to take their game seriously. We work on the technical details that separate good players from great ones.",
  },
  {
    icon: "🎯",
    name: "Intermediate Batch",
    ageLevel: "Intermediate to advanced players",
    focus: ["Advanced technique", "Tactical play", "Tournament preparation", "Match analysis"],
    timings: [
      { days: "Mon–Fri", time: "5:00 PM – 7:00 PM" },
    ],
    isNew: false,
    description:
      "For players ready to compete at a higher level. We work on advanced patterns, deception, and the mental game — with regular practice matches to sharpen competitive edge.",
  },
  {
    icon: "💼",
    name: "Corporate Batch",
    ageLevel: "Working professionals",
    focus: ["Fitness and stamina", "Stress relief", "Team building", "Skill development"],
    timings: [
      { days: "Mon–Fri (Morning)", time: "7:00 AM – 8:00 AM" },
      { days: "Mon–Fri (Morning)", time: "8:00 AM – 9:00 AM" },
      { days: "Mon–Fri (Evening)", time: "7:00 PM – 8:00 PM" },
      { days: "Mon–Fri (Evening)", time: "8:00 PM – 9:00 PM" },
    ],
    isNew: false,
    description:
      "Perfectly timed for professionals. Whether you want fitness, a sport to unwind with, or a team-building activity — the corporate batch delivers all three before or after your workday.",
  },
  {
    icon: "👨‍👩‍👧",
    name: "Family Batch",
    ageLevel: "Kids and their parents",
    focus: ["Family bonding", "Fun play", "Introduction to badminton for parents", "Skill basics for children"],
    timings: [
      { days: "Sunday", time: "7:00 AM – 8:00 AM" },
      { days: "Sunday", time: "7:00 PM – 8:00 PM" },
    ],
    isNew: true,
    description:
      "Our newest batch invites parents and kids onto the court together. It's equal parts skill-building and family time — something genuinely different from the usual Sunday activity.",
  },
];

export default function ProgramsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-dark pt-32 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-6xl md:text-7xl font-bold font-barlow text-white uppercase mb-4">
            Our Training Programs
          </h1>
          <p className="text-gray-400 text-xl">
            Every age, every skill level — there&apos;s a batch for you.
          </p>
        </div>
      </section>

      {/* Programs */}
      <section className="bg-dark py-12 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-8">
            {programs.map((program, i) => (
              <div
                key={i}
                className="bg-gray-900 rounded-2xl p-8 border border-gray-800 hover:border-primary transition-colors"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Header */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-4xl" aria-hidden="true">{program.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl font-bold font-barlow text-white">
                            {program.name}
                          </h2>
                          {program.isNew && (
                            <span className="bg-accentYellow text-black text-xs font-bold px-2 py-0.5 rounded">
                              NEW
                            </span>
                          )}
                        </div>
                        <p className="text-primary text-sm mt-1">{program.ageLevel}</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm leading-relaxed">{program.description}</p>
                  </div>

                  {/* Timings */}
                  <div>
                    <h3 className="text-white font-semibold mb-4 font-barlow tracking-wide text-sm uppercase">
                      Timings
                    </h3>
                    <div className="space-y-2">
                      {program.timings.map((t, ti) => (
                        <div key={ti} className="flex justify-between text-sm border-b border-gray-800 pb-2">
                          <span className="text-gray-400">{t.days}</span>
                          <span className="text-white font-medium">{t.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Focus + CTA */}
                  <div>
                    <h3 className="text-white font-semibold mb-4 font-barlow tracking-wide text-sm uppercase">
                      Focus Areas
                    </h3>
                    <ul className="space-y-2 mb-6">
                      {program.focus.map((item, fi) => (
                        <li key={fi} className="text-gray-400 text-sm flex items-start gap-2">
                          <span className="text-primary mt-0.5">✓</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/book-trial"
                      className="inline-block bg-primary text-white px-6 py-3 rounded font-semibold text-sm hover:bg-blue-600 transition-colors"
                    >
                      Book a Trial
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Note */}
          <div className="mt-10 text-center bg-gray-900 rounded-xl p-6 border border-gray-800">
            <p className="text-gray-400 text-sm">
              <span className="text-white font-semibold">Note:</span> Academy operates Monday–Friday
              (5 days). Sunday batches gradually expanding. Saturdays closed.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
