import Image from "next/image";

const galleryImages = [
  { src: "/images/gallery-1.jpg", alt: "Hruitvik coaching a student at HABA" },
  { src: "/images/gallery-2.jpg", alt: "Junior batch training session" },
  { src: "/images/gallery-3.jpg", alt: "Kids batch warming up" },
  { src: "/images/gallery-4.jpg", alt: "Corporate batch morning session" },
  { src: "/images/gallery-5.jpg", alt: "Footwork drills at Level8 Sports" },
  { src: "/images/gallery-6.jpg", alt: "Match play during training" },
  { src: "/images/gallery-7.jpg", alt: "Tournament preparation session" },
  { src: "/images/gallery-8.jpg", alt: "Academy facility — Level8 Sports Balewadi" },
];

export default function GalleryStrip() {
  return (
    <div
      className="flex gap-4 overflow-x-auto pb-4"
      style={{ scrollbarWidth: "thin" }}
      role="list"
      aria-label="Academy gallery"
    >
      {galleryImages.map((img, i) => (
        <div
          key={i}
          role="listitem"
          className="flex-shrink-0 rounded-xl overflow-hidden bg-gray-800"
        >
          <Image
            src={img.src}
            alt={img.alt}
            width={300}
            height={200}
            className="object-cover bg-gray-800"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  );
}
