import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book a Free Trial | HABA Pune Badminton Academy",
  description:
    "Book your free trial badminton class at HABA, Pune. No commitment. All equipment provided. Coached by BWF international player Hruitvik Ambekar.",
};

const steps = [
  {
    icon: "👋",
    title: "Arrive & Meet the Team",
    description:
      "Show up at Level8 Sports Academy, Balewadi. Our coaching staff will welcome you, give you a quick tour, and introduce you to the batch.",
  },
  {
    icon: "🏸",
    title: "Warm Up & Play",
    description:
      "Join the warmup and get straight on the court. All equipment is provided — just bring your energy and enthusiasm.",
  },
  {
    icon: "📊",
    title: "Get Your Assessment",
    description:
      "After the session, Hruitvik personally gives you a quick skill assessment and recommends the best batch for your level and schedule.",
  },
];

export default function BookTrialPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-dark pt-32 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-6xl md:text-7xl font-bold font-barlow text-white uppercase mb-4">
            Your First Step Starts Here
          </h1>
          <p className="text-gray-400 text-xl">
            Free trial. No commitment. All equipment provided.
          </p>
        </div>
      </section>

      {/* What to expect */}
      <section className="bg-offwhite py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold font-barlow text-textDark uppercase text-center mb-10">
            What to Expect
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="bg-white rounded-xl p-8 shadow-sm text-center">
                <div className="text-4xl mb-4" aria-hidden="true">{step.icon}</div>
                <div className="text-primary font-bold text-sm font-barlow mb-2">
                  STEP {i + 1}
                </div>
                <h3 className="text-textDark font-bold text-xl font-barlow mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reassurance strip */}
      <section className="bg-primary py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-6 md:gap-12 text-white">
            {[
              "✓ Free trial",
              "✓ No commitment",
              "✓ All equipment provided",
              "✓ Expert coaching",
            ].map((item, i) => (
              <span key={i} className="font-semibold text-sm md:text-base">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Google Form */}
      <section className="bg-dark py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold font-barlow text-white uppercase text-center mb-8">
            Fill in Your Details
          </h2>
          <div className="rounded-2xl overflow-hidden bg-white">
            <iframe
              src="https://docs.google.com/forms/d/1Uq5iLZandMEot7E89J7EtZ_do8nw_2yjMPoBvEXEZxs/viewform?embedded=true"
              width="100%"
              height="800"
              frameBorder={0}
              marginHeight={0}
              marginWidth={0}
              title="Book a Free Trial at HABA"
            >
              Loading form…
            </iframe>
          </div>
        </div>
      </section>

      {/* WhatsApp alternative */}
      <section className="bg-dark pb-20 text-center">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <p className="text-gray-400 mb-4">Prefer a quicker way to sign up?</p>
            <a
              href="https://wa.me/919XXXXXXXXX"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-whatsapp text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-500 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Prefer WhatsApp? Chat with us directly →
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
