"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";

type Lang = "en" | "ar";

const CLIPS: Record<Lang, { src: string; poster: string; label: string }> = {
  en: {
    src: "/demo/locate-clip-en.mp4",
    poster: "/demo/locate-clip-en-poster.webp",
    label:
      "Muted 15 second clip of LOCATE in English: storefront home, product page, cart drawer and brand console.",
  },
  ar: {
    src: "/demo/locate-clip-ar.mp4",
    poster: "/demo/locate-clip-ar-poster.webp",
    label: "Muted 10 second clip of the LOCATE storefront in Arabic, laid out right to left.",
  },
};

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}

/**
 * The LOCATE block on the home page. The English/Arabic switch mirrors the
 * whole block right to left, the way LOCATE itself does, and swaps the clip.
 * Copy stays readable in both states; only direction and media change.
 */
export default function LocateShowcase() {
  const [lang, setLang] = useState<Lang>("en");
  const [swaps, setSwaps] = useState(0);
  const reduce = usePrefersReducedMotion();
  // null = follow the motion preference; true/false = the visitor pressed the button.
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const playing = userPlaying ?? !reduce;
  const clip = CLIPS[lang];

  // Only fetch the clip once the frame is near the viewport.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
    // The media column remounts on a language switch, so watch the new frame.
  }, [lang]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loaded) return;
    if (playing && visible) {
      const p = video.play();
      if (p) p.catch(() => {});
    } else {
      video.pause();
    }
  }, [playing, visible, loaded, lang]);

  const choose = (next: Lang) => {
    if (next === lang) return;
    setLang(next);
    setSwaps((n) => n + 1);
  };

  const dir = lang === "ar" ? "rtl" : "ltr";
  const slide = swaps === 0 ? "" : lang === "ar" ? "swap-in-from-left" : "swap-in-from-right";

  return (
    <section
      id="locate"
      aria-labelledby="locate-title"
      className="border-y border-line bg-panel text-body"
    >
      <div dir={dir} className="mx-auto max-w-site px-4 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="lg:col-span-5">
            <h2 id="locate-title" className="display text-[clamp(3.25rem,10vw,6rem)] text-ink">
              LOCATE
            </h2>
            <p className="mt-4 text-[18px] leading-relaxed sm:text-[19px]">
              A multi-brand fashion marketplace for Egypt. Shoppers get one storefront, every brand
              gets its own console, and an admin approves brands and products.
            </p>
            <p className="mt-4 text-[16px] leading-relaxed">
              I built all of it: Next.js and TypeScript in front, FastAPI and PostgreSQL behind.
              It&apos;s not deployed yet, so the clip below is from my local build.
            </p>

            <div className="mt-7">
              <p id="locate-lang-label" className="text-[15px] font-semibold text-ink">
                See it in
              </p>
              <div
                role="group"
                aria-labelledby="locate-lang-label"
                className="mt-2 inline-flex rounded border-[1.5px] border-teal/60 p-1"
              >
                <button
                  type="button"
                  aria-pressed={lang === "en"}
                  onClick={() => choose("en")}
                  className={`min-h-11 rounded-[3px] px-4 text-[15px] font-semibold transition-colors ${
                    lang === "en" ? "bg-teal text-navy" : "text-teal hover:bg-teal/10"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  lang="ar"
                  aria-pressed={lang === "ar"}
                  onClick={() => choose("ar")}
                  className={`min-h-11 rounded-[3px] px-4 text-[16px] font-bold transition-colors ${
                    lang === "ar" ? "bg-teal text-navy" : "text-teal hover:bg-teal/10"
                  }`}
                >
                  العربية
                </button>
              </div>
              <p className="mt-2 text-[14px] text-muted" aria-live="polite">
                {lang === "ar"
                  ? "LOCATE flips to right-to-left in Arabic. So did this block."
                  : "Arabic flips LOCATE right to left. Try it on this block."}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/work/locate" className="btn btn-teal">
                Read the case study
              </Link>
              <Link href="/work/locate#tour" className="link text-[16px] font-semibold text-ink">
                Full 85s walkthrough
              </Link>
            </div>
          </div>

          <div key={`media-${lang}`} className={`lg:col-span-7 ${slide}`}>
            <div
              ref={frameRef}
              className="relative aspect-video overflow-hidden rounded-md border border-line-strong bg-black"
            >
              <video
                ref={videoRef}
                key={clip.src}
                className="h-full w-full object-cover"
                poster={clip.poster}
                src={loaded ? clip.src : undefined}
                muted
                loop
                playsInline
                preload="none"
                disablePictureInPicture
                onCanPlay={(event) => {
                  // A new clip (after a language switch) finishes loading after the
                  // play effect ran, so resume here when it should be playing.
                  if (playing && visible) {
                    const p = event.currentTarget.play();
                    if (p) p.catch(() => {});
                  }
                }}
                aria-label={clip.label}
                width={960}
                height={540}
              />
              <button
                type="button"
                onClick={() => setUserPlaying(!playing)}
                aria-label={playing ? "Pause the clip" : "Play the clip"}
                className="absolute bottom-3 start-3 flex h-11 items-center gap-2 rounded bg-navy/90 px-3 text-[14px] font-semibold text-ink hover:bg-teal hover:text-navy"
              >
                {playing ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />
                )}
                <span aria-hidden="true">{playing ? "Pause" : "Play"}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14">
          <figure>
            <Image
              src="/screenshots/locate-product.webp"
              alt="LOCATE product page in English for the Burgundy Wrap Coat by Sahara Threads: photo on the left, 3,650 EGP price, black and burgundy colours, XS to L sizes and an add to cart button."
              width={1440}
              height={900}
              sizes="(min-width: 1200px) 560px, (min-width: 640px) 46vw, 92vw"
              className="h-auto w-full rounded-md border border-line-strong"
            />
            <figcaption className="mt-3 text-[15px] font-semibold text-ink">English, left to right</figcaption>
          </figure>
          <figure>
            <Image
              src="/screenshots/locate-product-ar.webp"
              alt="The same product page in the Arabic interface, mirrored: Arabic navigation and buttons, the photo on the right, the product details on the left. The product name and description are still in English."
              width={1440}
              height={900}
              sizes="(min-width: 1200px) 560px, (min-width: 640px) 46vw, 92vw"
              className="h-auto w-full rounded-md border border-line-strong"
            />
            <figcaption className="mt-3 text-[15px] font-semibold text-ink">
              <span lang="ar">العربية</span>, right to left, same product record
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
