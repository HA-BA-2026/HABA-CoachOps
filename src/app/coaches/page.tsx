import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Coaches | HABA Pune Badminton Academy",
  description:
    "Meet the coaching team at HABA. Led by BWF international player Hruitvik Ambekar in Pune.",
};

export default function CoachesPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-dark pt-32 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-6xl md:text-7xl font-bold font-barlow text-white uppercase mb-4">
            Our Coaches
          </h1>
          <p className="text-gray-400 text-xl">
            World-class expertise, Pune-based training.
          </p>
        </div>
      </section>

      {/* Head Coach */}
      <section className="bg-dark pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gray-900 rounded-2xl overflow-hidden border border-primary">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="bg-gray-800">
                <Image
                  src="/images/coach-hruitvik.jpg"
                  alt="Hruitvik Ambekar — Head Coach, HABA"
                  width={400}
                  height={400}
                  className="object-cover bg-gray-700 w-full h-full min-h-[300px]"
                />
              </div>
              <div className="p-8 flex flex-col justify-center">
                <div className="text-primary text-sm font-barlow font-bold tracking-widest uppercase mb-2">
                  Head Coach & Founder
                </div>
                <h2 className="text-4xl font-bold font-barlow text-white uppercase mb-2">
                  Hruitvik Ambekar
                </h2>
                <div className="text-gray-400 text-sm mb-6">
                  Specialisation: International technique, footwork, tactical play — all batches
                </div>
                <div className="space-y-2 mb-8">
                  {[
                    "BWF World Tour — India Open Super Series 2019",
                    "Malaysia Open 2019 — representing India",
                    "Youngest Indian in German Bundesliga (2019)",
                    "Trained 200+ athletes in Germany",
                    "TEDx Speaker — Pune & VITPUNE (2022, 2023)",
                    "Founder, Tribus NGO (2013–present)",
                  ].map((cred, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-primary mt-0.5 flex-shrink-0">✓</span>
                      {cred}
                    </div>
                  ))}
                </div>
                <Link
                  href="/book-trial"
                  className="inline-block bg-primary text-white px-6 py-3 rounded font-semibold hover:bg-blue-600 transition-colors text-center"
                >
                  Book a Trial with Hruitvik
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Placeholder coaches */}
      <section className="bg-gray-900 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold font-barlow text-white uppercase text-center mb-10">
            Growing Our Team
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { src: "/images/coach-placeholder-2.jpg" },
              { src: "/images/coach-placeholder-3.jpg" },
            ].map((coach, i) => (
              <div key={i} className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                <Image
                  src={coach.src}
                  alt="Coach profile coming soon"
                  width={400}
                  height={300}
                  className="object-cover bg-gray-700 w-full h-48"
                />
                <div className="p-6">
                  <h3 className="text-white font-bold font-barlow text-xl mb-2">
                    Coach Profile Coming Soon
                  </h3>
                  <p className="text-gray-400 text-sm">
                    We&apos;re growing our coaching team. Check back soon or reach out to us for more
                    information.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
