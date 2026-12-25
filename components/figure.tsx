import Image from "next/image";
import BrowserFrame from "@/components/browser-frame";

type FigureProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  frame?: boolean;
  url?: string;
  priority?: boolean;
  sizes?: string;
  tone?: "light" | "dark";
  className?: string;
};

export default function Figure({
  src,
  alt,
  width,
  height,
  caption,
  frame = false,
  url,
  priority = false,
  sizes = "(min-width: 1100px) 1040px, 100vw",
  tone = "dark",
  className = "",
}: FigureProps) {
  const image = (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes={sizes}
      className="block h-auto w-full"
    />
  );

  return (
    <figure className={`not-prose my-8 ${className}`}>
      {frame ? (
        <BrowserFrame url={url} tone={tone}>
          {image}
        </BrowserFrame>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-800/40 shadow-[0_30px_70px_-48px_rgba(0,0,0,0.9)]">
          {image}
        </div>
      )}
      {caption ? (
        <figcaption className="mt-3 flex gap-2 text-[13px] leading-relaxed text-slate-400">
          <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] bg-teal" />
          <span>{caption}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
