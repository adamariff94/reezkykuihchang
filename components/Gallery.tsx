"use client";
/* Gift photos. One photo: shown large. Two or more: an Instagram-style swipe gallery (Embla)
   with dots, which also works with a mouse drag on desktop. Add photos in lib/shop.ts → gallery. */
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";

/* width/height set: shown in full at its own shape (posters with text). Not set: cropped to 3:2. */
type Photo = { src: string; caption: string; alt?: string; width?: number; height?: number };

function Figure({ g, sizes }: { g: Photo; sizes: string }) {
  return (
    <figure>
      <div
        className={`lift relative overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_4px_0_#d9c193] ${g.width && g.height ? "" : "aspect-[3/2]"}`}
        style={g.width && g.height ? { aspectRatio: `${g.width} / ${g.height}` } : undefined}
      >
        <Image src={g.src} alt={g.alt ?? g.caption} fill className="lift-img object-cover" sizes={sizes} />
      </div>
      <figcaption className="mt-2 font-display text-lg leading-snug font-extrabold text-maroon-dark italic">“{g.caption}”</figcaption>
    </figure>
  );
}

export function Gallery({ photos }: { photos: Photo[] }) {
  if (photos.length <= 1)
    return (
      <div data-reveal="zoom" className="mx-auto mt-5 max-w-2xl">
        {photos[0] && <Figure g={photos[0]} sizes="(min-width:704px) 672px, 100vw" />}
      </div>
    );
  return <Swipe photos={photos} />;
}

function Swipe({ photos }: { photos: Photo[] }) {
  const [ref, api] = useEmblaCarousel({ align: "start", loop: false, dragFree: false });
  const [index, setIndex] = useState(0);
  const sync = useCallback(() => api && setIndex(api.selectedScrollSnap()), [api]);
  useEffect(() => {
    if (!api) return;
    api.on("select", sync).on("reInit", sync);
    return () => { api.off("select", sync).off("reInit", sync); };
  }, [api, sync]);

  return (
    <div data-reveal className="mx-auto mt-5 max-w-5xl" role="region" aria-roledescription="carousel" aria-label="Gift photos">
      <div ref={ref} className="cursor-grab overflow-hidden active:cursor-grabbing">
        <div className="flex gap-4">
          {photos.map((g, i) => (
            <div key={g.src} className="min-w-0 shrink-0 basis-[85%] md:basis-[calc((100%-2rem)/3)]" aria-roledescription="slide" aria-label={`${i + 1} of ${photos.length}`}>
              <Figure g={g} sizes="(min-width:768px) 330px, 85vw" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {api?.scrollSnapList().map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => api.scrollTo(i)}
            aria-label={`Show photo ${i + 1}`}
            aria-current={i === index}
            className="flex h-8 min-w-8 items-center justify-center"
          >
            <span className={`block h-2.5 rounded-full transition-all duration-300 ${i === index ? "w-7 bg-maroon" : "w-2.5 bg-maroon/25"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
