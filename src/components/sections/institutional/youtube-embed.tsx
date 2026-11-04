"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Video } from "@/types/domain/shared";

/**
 * Video de YouTube sin iframe hasta el clic: el reproductor (≈1 MB de JS) no se carga hasta
 * que la persona pulsa play; entonces se monta `youtube-nocookie.com` en reproducción
 * automática. La portada es el póster del CMS o, sin él, la miniatura del propio video.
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
          className="group absolute inset-0 flex size-full items-center justify-center text-white focus-visible:focus-ring focus-visible:outline-none"
        >
          <Image
            src={video.poster?.src ?? youtubeThumbnail(video.youtubeId)}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-105"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-brand-900/80 via-brand-900/30 to-brand-900/10"
          />
          <span className="relative flex size-18 items-center justify-center rounded-full bg-accent-500 text-ink shadow-seal transition-transform duration-200 group-hover:scale-110">
            <span
              aria-hidden
              className="absolute inset-0 animate-pulse-ring rounded-full bg-accent-500"
            />
            <Play aria-hidden className="relative ml-1 size-8 fill-current" />
          </span>
          <span className="absolute inset-x-0 bottom-0 px-6 pb-5 text-left font-display text-lg font-semibold">
            <span className="sr-only">Reproducir: </span>
            {title}
          </span>
        </button>
      )}
    </div>
  );
}

/** `hqdefault` existe para todo video (`maxresdefault` no siempre); 4:3 con bandas que `object-cover` recorta. */
function youtubeThumbnail(id: string) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}
