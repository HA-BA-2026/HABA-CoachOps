"use client";

import { useState } from "react";
import Image from "next/image";

interface GalleryImage {
  src: string;
  alt: string;
}

const sections: { heading: string; images: GalleryImage[] }[] = [
  {
    heading: "Tournament Action",
    images: [
      { src: "/images/gallery-tournament-1.jpg", alt: "Hruitvik in tournament action" },
      { src: "/images/gallery-tournament-2.jpg", alt: "Competitive match play at tournament" },
    ],
  },
  {
    heading: "Coaching Sessions",
    images: [
      { src: "/images/gallery-coaching-1.jpg", alt: "One-on-one coaching session at HABA" },
      { src: "/images/gallery-coaching-2.jpg", alt: "Hruitvik demonstrating technique" },
    ],
  },
  {
    heading: "Batch Training",
    images: [
      { src: "/images/gallery-batch-1.jpg", alt: "Kids batch training session" },
      { src: "/images/gallery-batch-2.jpg", alt: "Junior batch footwork drill" },
      { src: "/images/gallery-batch-3.jpg", alt: "Corporate batch morning session" },
      { src: "/images/gallery-batch-4.jpg", alt: "Group training at HABA" },
    ],
  },
  {
    heading: "Academy Facility",
    images: [
      { src: "/images/gallery-facility-1.jpg", alt: "Professional badminton courts at Level8 Sports Balewadi" },
      { src: "/images/gallery-facility-2.jpg", alt: "Court lighting and facilities at HABA" },
      { src: "/images/gallery-facility-3.jpg", alt: "Academy entrance and reception area" },
      { src: "/images/gallery-facility-4.jpg", alt: "Training equipment and amenities" },
    ],
  },
];

export default function GalleryPage() {
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

  return (
    <>
      {/* Hero */}
      <section className="bg-dark pt-32 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-6xl md:text-7xl font-bold font-barlow text-white uppercase mb-4">
            Gallery
          </h1>
          <p className="text-gray-400 text-xl">
            Tournament action, coaching sessions, and life inside the academy.
          </p>
        </div>
      </section>

      {/* Gallery sections */}
      <section className="bg-dark pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {sections.map((section) => (
            <div key={section.heading}>
              <h2 className="text-3xl font-bold font-barlow text-white uppercase mb-6">
                {section.heading}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {section.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(img)}
                    className="rounded-xl overflow-hidden bg-gray-800 cursor-pointer hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-primary"
                    aria-label={`View: ${img.alt}`}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      width={400}
                      height={300}
                      loading="lazy"
                      className="object-cover bg-gray-700 w-full h-48"
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-label="Image viewer"
          aria-modal="true"
        >
          <div
            className="relative max-w-4xl max-h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={selectedImage.src}
              alt={selectedImage.alt}
              width={900}
              height={600}
              className="rounded-xl object-contain bg-gray-900 max-h-[80vh]"
            />
            <p className="text-white text-center mt-4 text-sm">{selectedImage.alt}</p>
          </div>
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 text-white bg-gray-800 hover:bg-gray-700 rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition-colors"
            aria-label="Close image viewer"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
