"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

export type VideoChapter = {
  /** Seconds from the start of the video. */
  at: number;
  label: string;
};

type WalkthroughVideoProps = {
  src: string;
  poster: string;
  chapters: VideoChapter[];
  title: string;
  caption?: string;
};

function formatTime(total: number) {
  const s = Math.max(0, Math.floor(total));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function WalkthroughVideo({ src, poster, chapters, title, caption }: WalkthroughVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);

  const jumpTo = (index: number) => {
    const video = videoRef.current;
    if (!video) return;
    const target = chapters[index];
    if (!target) return;
    setActive(index);
    const seek = () => {
      video.currentTime = target.at;
      const play = video.play();
      if (play) play.catch(() => {});
    };
    if (video.readyState >= 1) seek();
    else video.addEventListener("loadedmetadata", seek, { once: true });
  };

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    let next = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (video.currentTime >= chapters[i].at - 0.15) next = i;
    }
    setActive(next);
  };

  return (
    <figure className="my-8">
      <div className="relative aspect-video w-full overflow-hidden rounded-md border border-line-strong bg-black">
        <video
          ref={videoRef}
          controls
          playsInline
          preload="none"
          poster={poster}
          aria-label={title}
          className="h-full w-full"
          onPlay={() => setStarted(true)}
          onTimeUpdate={onTimeUpdate}
          onSeeked={onTimeUpdate}
        >
          <source src={src} type="video/mp4" />
          Your browser can&apos;t play this video.{" "}
          <a href={src} className="underline">
            Download the MP4
          </a>
          .
        </video>
        {!started ? (
          <button
            type="button"
            onClick={() => jumpTo(0)}
            className="group absolute inset-0 flex items-center justify-center bg-navy/40"
            aria-label="Play the LOCATE walkthrough"
          >
            <span className="flex h-16 items-center gap-2.5 rounded bg-teal px-6 text-[17px] font-semibold text-navy group-hover:bg-teal-soft">
              <Play className="h-5 w-5" fill="currentColor" aria-hidden="true" />
              Play, 85 seconds
            </span>
          </button>
        ) : null}
      </div>

      <div className="mt-4">
        <p className="text-[15px] font-semibold text-ink" id="walkthrough-chapters-label">
          Jump to
        </p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="walkthrough-chapters-label">
          {chapters.map((chapter, index) => {
            const isActive = index === active;
            return (
              <button
                key={chapter.label}
                type="button"
                onClick={() => jumpTo(index)}
                aria-pressed={isActive}
                className={`inline-flex min-h-10 items-center gap-2 rounded border-[1.5px] px-3 text-left text-[14px] font-medium transition-colors ${
                  isActive ? "border-teal bg-teal text-navy" : "border-line-strong text-body hover:border-teal hover:text-teal"
                }`}
              >
                <span className={`tabular-nums ${isActive ? "text-navy" : "text-muted"}`}>
                  {formatTime(chapter.at)}
                </span>
                {chapter.label}
              </button>
            );
          })}
        </div>
      </div>
      {caption ? <figcaption className="mt-3 text-[15px] leading-relaxed text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
