"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Converts a YouTube URL in any form to the embeddable URL.
 * Supports: youtu.be, youtube.com/watch, youtube.com/embed
 */
function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);

    // youtu.be/<id>
    if (u.hostname === "youtu.be") {
      return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    }

    // youtube.com/watch?v=<id>
    if (
      (u.hostname === "www.youtube.com" || u.hostname === "youtube.com") &&
      u.pathname === "/watch"
    ) {
      const videoId = u.searchParams.get("v");
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }

    // Already an embed URL
    if (
      (u.hostname === "www.youtube.com" || u.hostname === "youtube.com") &&
      u.pathname.startsWith("/embed/")
    ) {
      return url;
    }

    return null;
  } catch {
    return null;
  }
}

function isYouTubeUrl(url: string): boolean {
  return getYouTubeEmbedUrl(url) !== null;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface VideoPlayerProps {
  videoUrl?: string | null;
  title?: string;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function VideoPlayer({ videoUrl, title, className }: VideoPlayerProps) {
  const [showPlaceholder, setShowPlaceholder] = React.useState(false);

  if (!videoUrl) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl bg-gray-900",
          "flex items-center justify-center",
          "aspect-video",
          className,
        )}
        aria-label={title ? `Video player: ${title}` : "Video player"}
      >
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <div className="h-16 w-16 rounded-full bg-gray-800 flex items-center justify-center">
            <Play className="h-8 w-8 text-gray-600 ml-1" aria-hidden="true" />
          </div>
          <p className="text-sm">Video belum tersedia</p>
        </div>
      </div>
    );
  }

  const embedUrl = getYouTubeEmbedUrl(videoUrl);

  // YouTube embed
  if (embedUrl) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl bg-black aspect-video",
          className,
        )}
      >
        <iframe
          src={`${embedUrl}?rel=0&modestbranding=1`}
          title={title ?? "Video pelajaran"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
          loading="lazy"
        />
      </div>
    );
  }

  // Direct video file (mp4, etc.)
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl bg-black aspect-video",
        className,
      )}
    >
      <video
        src={videoUrl}
        title={title}
        controls
        preload="metadata"
        className="absolute inset-0 h-full w-full"
        onError={() => setShowPlaceholder(true)}
      >
        <track kind="captions" label="Bahasa Indonesia" />
        Browser Anda tidak mendukung tag video HTML.
      </video>

      {showPlaceholder && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <div className="flex flex-col items-center gap-2 text-gray-500">
            <Play className="h-10 w-10 text-gray-600" aria-hidden="true" />
            <p className="text-sm">Gagal memuat video</p>
          </div>
        </div>
      )}
    </div>
  );
}
