import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Hruitvik Ambekar | HABA Pune",
  description:
    "Meet Hruitvik Ambekar — BWF international player, TEDx speaker, and founder of HABA, Pune's premier badminton academy.",
};

const achievements = [
  {
    icon: "🏸",
    title: "BWF World Tour — India Open Super Series 500 (2019)",
    description: "Represented India at one of the most prestigious BWF World Tour events.",
  },
  {
    icon: "🇲🇾",
    title: "Celcom Axiata Malaysia Open (2019)",
    description: "Competed at the Malaysia Open representing India on the international stage.",
  },
  {
    icon: "🇩🇪",
    title: "German Bundesliga — BC Recklinghausen (2019)",
    description:
      "Became the youngest Indian to participate in the German Bundesliga (Verbandsliga).",
  },
  {
    icon: "🏆",
    title: "Coached Team — League Toppers",
    description:
      "Trained 200+ athletes in Germany; coached team became league toppers, unbeaten.",
  },
  {
    icon: "🥈",
    title: "Maharashtra State Championship",
    description:
      "Runners-up in Men's Doubles; selected to represent Maharashtra at Junior Nationals.",
  },
  {
    icon: "📺",
    title: "20 Most Brilliant Indians Across the World",
    description:
      "Shortlisted in the age 20–29 category and featured on national television.",
  },
  {
    icon: "🎖️",
    title: "Outstanding Sports Performance Award",
    description: "Awarded by Bharatiya Vidyapeeth in both 2017 and 2018.",
  },
  {
    icon: "⭐",
    title: "Most Outstanding Sportsman of the Year",
    description: "Recognised by Vikhe Patil Memorial School, Pune (2015).",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-dark pt-32 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-6xl md:text-7xl font-bold font-barlow text-white uppercase mb-4">
            Meet Hruitvik Ambekar
          </h1>
          <p className="text-primary text-xl font-barlow tracking-wide">
            International Player. Coach. Speaker.
          </p>
        </div>
      </section>

      {/* Bio */}
      <section className="bg-offwhite py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-bold font-barlow text-textDark uppercase mb-6">
                The Journey
              </h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  Hruitvik Ambekar is one of India&apos;s brightest badminton exports. A BWF World Tour
                  player, he represented India at the prestigious India Open Super Series 500 in 2019
                  and competed at the Celcom Axiata Malaysia Open the same year.
                </p>
                <p>
                  In 2019, he made history as the youngest Indian to participate in the German
                  Bundesliga, playing for BC Recklinghausen. During his time in Germany, he trained
                  over 200 athletes and coached a team that went unbeaten to become league toppers.
                </p>
                <p>
                  Back home in Maharashtra, Hruitvik claimed the Runners-up title in Men&apos;s Doubles
                  at the Maharashtra State Championship and was selected to represent Maharashtra at
                  the Junior Nationals. He was also shortlisted as one of the &ldquo;20 Most Brilliant
                  Indians Across the World&rdquo; in the 20–29 age category, earning national television
                  recognition.
                </p>
                <p>
                  Today, Hruitvik channels everything he has learned on the international circuit into
                  building the next generation of badminton players at HABA — right here in Pune.
                </p>
              </div>
              <div className="mt-8">
                <Link
                  href="/book-trial"
                  className="bg-primary text-white px-6 py-3 rounded font-semibold hover:bg-blue-600 transition-colors inline-block"
                >
                  Train with Hruitvik
                </Link>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden bg-gray-300">
              <Image
                src="/images/about-1.jpg"
                alt="Hruitvik Ambekar BWF international badminton player"
                width={500}
                height={600}
                className="object-cover bg-gray-300 w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="bg-dark py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold font-barlow text-white uppercase mb-4">
              Achievements & Credentials
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {achievements.map((item, i) => (
              <div key={i} className="bg-gray-900 rounded-xl p-6">
                <div className="text-3xl mb-4" aria-hidden="true">
                  {item.icon}
                </div>
                <h3 className="text-white font-bold mb-2 font-barlow text-sm leading-tight">
                  {item.title}
                </h3>
                <p className="text-gray-400 text-xs leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEDx */}
      <section className="py-20" style={{ background: "#1a3a6e" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold font-barlow text-white uppercase mb-4">
              Beyond the Court
            </h2>
            <p className="text-blue-200">TEDx Talks by Hruitvik Ambekar</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="bg-white bg-opacity-10 rounded-xl p-8 backdrop-blur-sm border border-white border-opacity-20">
              <div className="text-accentYellow font-bold text-sm mb-2 font-barlow">TEDxPUNE · NOV 2022</div>
              <h3 className="text-white font-bold text-xl font-barlow mb-3">
                &ldquo;POONA GAME: Lessons from the Badminton Court&rdquo;
              </h3>
              <p className="text-blue-200 text-sm">
                A talk exploring life lessons drawn from competitive badminton and the connections
                between sport, mindset, and achievement.
              </p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-xl p-8 backdrop-blur-sm border border-white border-opacity-20">
              <div className="text-accentYellow font-bold text-sm mb-2 font-barlow">TEDxVITPUNE · FEB 2023</div>
              <h3 className="text-white font-bold text-xl font-barlow mb-3">
                &ldquo;How Sports Can Bring Nations Together&rdquo;
              </h3>
              <p className="text-blue-200 text-sm">
                Drawing from his international experience in Germany, Malaysia, and India, Hruitvik
                speaks on the unifying power of sport across cultures and borders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tribus NGO */}
      <section className="bg-offwhite py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold font-barlow text-textDark uppercase mb-6">
            Giving Back — Tribus NGO
          </h2>
          <p className="text-gray-600 leading-relaxed text-lg">
            In 2013, Hruitvik founded Tribus NGO — a community development initiative focused on
            tribal welfare and empowerment. Running for over a decade, Tribus reflects his belief that
            sport and education are the most powerful tools for social change. Through Tribus, he has
            worked to provide opportunities and support to tribal communities across Maharashtra.
          </p>
        </div>
      </section>

      {/* Philosophy quote */}
      <section className="bg-dark py-20 border-t border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <blockquote>
            <p className="text-3xl md:text-4xl font-barlow font-bold text-white leading-relaxed italic mb-6">
              &ldquo;Every athlete I train carries a piece of international badminton with them.
              My goal is to bring world-class standards to Pune.&rdquo;
            </p>
            <footer className="text-primary font-semibold font-barlow">
              — Hruitvik Ambekar, Head Coach & Founder, HABA
            </footer>
          </blockquote>
        </div>
      </section>

      {/* Additional photos */}
      <section className="bg-offwhite py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="rounded-2xl overflow-hidden bg-gray-300">
              <Image
                src="/images/about-2.jpg"
                alt="Hruitvik Ambekar in action at a BWF tournament"
                width={600}
                height={400}
                className="object-cover bg-gray-300 w-full"
              />
            </div>
            <div className="rounded-2xl overflow-hidden bg-gray-300">
              <Image
                src="/images/about-3.jpg"
                alt="Hruitvik Ambekar coaching at HABA Pune"
                width={600}
                height={400}
                className="object-cover bg-gray-300 w-full"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
