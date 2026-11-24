import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Location & Directions | HABA Pune",
  description:
    "Find HABA at Level8 Sports Academy, Balewadi, Pune. Professional badminton courts, changing rooms, and easy access from Baner, Wakad, and Hinjawadi.",
};

const facilityFeatures = [
  { icon: "🏸", label: "Professional badminton courts" },
  { icon: "💡", label: "Excellent lighting" },
  { icon: "🚿", label: "Changing rooms" },
  { icon: "🅿️", label: "Ample parking" },
  { icon: "💧", label: "Clean drinking water" },
  { icon: "🩺", label: "First-aid available" },
];

const hours = [
  { day: "Monday – Friday", time: "7:00 AM – 9:00 AM, 4:45 PM – 9:00 PM" },
  { day: "Saturday", time: "Closed" },
  { day: "Sunday", time: "7:00 AM – 8:00 AM, 7:00 PM – 8:00 PM (select batches)" },
];

export default function LocationPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-dark pt-32 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-6xl md:text-7xl font-bold font-barlow text-white uppercase mb-4">
            Find Us
          </h1>
          <p className="text-gray-400 text-xl">
            Level8 Sports Academy, Balewadi, Pune
          </p>
        </div>
      </section>

      <section className="bg-dark pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Address card */}
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 max-w-xl">
            <h2 className="text-2xl font-bold font-barlow text-white uppercase mb-4">Address</h2>
            <div className="flex items-start gap-3 text-gray-300">
              <span className="text-2xl mt-0.5" aria-hidden="true">📍</span>
              <div>
                <p className="font-semibold text-white">HQJG+JFR LEVEL8 Sports Academy</p>
                <p>Balewadi, Pune,</p>
                <p>Maharashtra 411045</p>
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="rounded-2xl overflow-hidden border border-gray-800">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3781.4647!2d73.7867!3d18.5681!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2b9e5c0000001%3A0x1234567890abcdef!2sLevel8%20Sports%20Academy!5e0!3m2!1sen!2sin!4v1234567890"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="HABA Location — Level8 Sports Academy, Balewadi, Pune"
            />
          </div>

          {/* How to reach + Operating hours */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <h2 className="text-2xl font-bold font-barlow text-white uppercase mb-6">
                How to Reach Us
              </h2>
              <ul className="space-y-3 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary">→</span>
                  Near Balewadi High Street
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">→</span>
                  Accessible from Baner Road
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">→</span>
                  Close to Wakad
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">→</span>
                  10 minutes from Hinjawadi IT Park
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">→</span>
                  Parking available on premises
                </li>
              </ul>
            </div>

            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <h2 className="text-2xl font-bold font-barlow text-white uppercase mb-6">
                Operating Hours
              </h2>
              <div className="space-y-3">
                {hours.map((h, i) => (
                  <div
                    key={i}
                    className="flex flex-col sm:flex-row sm:justify-between border-b border-gray-800 pb-3 gap-1"
                  >
                    <span className="text-white font-medium text-sm">{h.day}</span>
                    <span
                      className={`text-sm ${
                        h.time === "Closed" ? "text-red-400" : "text-primary"
                      }`}
                    >
                      {h.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Facility highlights */}
          <div>
            <h2 className="text-3xl font-bold font-barlow text-white uppercase mb-6">
              Facility Highlights
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {facilityFeatures.map((f, i) => (
                <div
                  key={i}
                  className="bg-gray-900 rounded-xl p-4 text-center border border-gray-800"
                >
                  <div className="text-2xl mb-2" aria-hidden="true">{f.icon}</div>
                  <p className="text-gray-300 text-xs">{f.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Facility photos */}
          <div>
            <h2 className="text-3xl font-bold font-barlow text-white uppercase mb-6">
              The Facility
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { src: "/images/location-court-1.jpg", alt: "Professional badminton courts at Level8 Sports Academy, Balewadi" },
                { src: "/images/location-court-2.jpg", alt: "Court view with professional lighting" },
                { src: "/images/location-facility-1.jpg", alt: "HABA academy facility overview" },
              ].map((img, i) => (
                <div key={i} className="rounded-xl overflow-hidden bg-gray-800">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    width={400}
                    height={300}
                    loading="lazy"
                    className="object-cover bg-gray-700 w-full h-48"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
