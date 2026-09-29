import Image from "next/image";

type GalleryImage = { url: string; alt: string };

export function ProfileGallery({ images }: { images: GalleryImage[] }) {
  return (
    <section aria-label="Galería de fotos" className="space-y-4">
      <div className="no-scrollbar overflow-x-auto">
        <div className="flex snap-x snap-mandatory gap-4">
          {images.map((image, index) => (
            <div
              key={`${image.url}-${index}`}
              className="relative aspect-4/5 w-[88%] shrink-0 snap-center overflow-hidden rounded-[2rem] border border-white/10 bg-card shadow-premium md:aspect-[16/10] md:w-full"
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 88vw, 55vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,10,18,0.06),rgba(7,10,18,0.12)_35%,rgba(7,10,18,0.78))]" />
              <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs font-semibold text-white/75 backdrop-blur-sm">
                Foto {index + 1} de {images.length}
              </div>
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 ? (
        <div className="no-scrollbar flex gap-3 overflow-x-auto">
          {images.map((image, index) => (
            <div
              key={`${image.url}-thumb-${index}`}
              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[1.2rem] border border-white/10 bg-white/[0.04]"
            >
              <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
