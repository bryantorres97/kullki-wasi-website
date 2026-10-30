"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Video } from "@/types/domain/shared";

/**
 * Video de YouTube sin iframe hasta el clic: ni el reproductor (≈1 MB de JS) ni una
 * petición a Google al cargar la página. Al pulsar se monta `youtube-nocookie.com` en
 * reproducción automática. Sin póster del CMS, una superficie de marca con el título.
 */
export function YouTubeEmbed({ video, className }: { video: Video; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const title = video.title ?? "Video institucional";

  return (
    <div
      className={`relative aspect-video overflow-hidden rounded-xl bg-brand-900 ${className ?? ""}`}
    >
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 flex size-full flex-col items-center justify-center gap-4 text-white focus-visible:focus-ring focus-visible:outline-none"
        >
          {video.poster ? (
            <>
              <Image
                src={video.poster.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
              <span aria-hidden className="absolute inset-0 bg-brand-900/45" />
            </>
          ) : (
            <span aria-hidden className="absolute inset-0 pattern-chumbi-dark opacity-60" />
          )}
          <span className="relative flex size-18 items-center justify-center rounded-full bg-accent-500 text-ink shadow-seal transition-transform duration-200 group-hover:scale-110">
            <Play aria-hidden className="ml-1 size-8 fill-current" />
          </span>
          <span className="relative max-w-md px-6 text-center font-display text-lg font-semibold">
            <span className="sr-only">Reproducir: </span>
            {title}
          </span>
        </button>
      )}
    </div>
  );
}
