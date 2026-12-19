"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { getBlurDataUrl } from "@/lib/blur-placeholders";

interface VideoSourcePair {
  desktop: string;
  mobile: string;
}

const HERO_VIDEOS: readonly VideoSourcePair[] = [
  {
    desktop: "/videos/b38e88834dd6751986c847137dbb2946.mp4",
    mobile: "/videos/b38e88834dd6751986c847137dbb2946-720p.mp4",
  },
  {
    desktop: "/videos/1aaa37f538c04a2006d92a705bb5daf3.mp4",
    mobile: "/videos/1aaa37f538c04a2006d92a705bb5daf3-720p.mp4",
  },
  {
    desktop: "/videos/4e50b778d995934bcd8361ad1a1503a5.mp4",
    mobile: "/videos/4e50b778d995934bcd8361ad1a1503a5-720p.mp4",
  },
];

const HERO_POSTER = "/images/48f92b2d9d821503985aa83a49735b8c.jpg";
const HERO_POSTER_BLUR = getBlurDataUrl(HERO_POSTER);

interface NetworkInformationLike {
  saveData?: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

type PlaybackMode = "poster" | "mobile" | "desktop";

function getClientPlaybackMode(): PlaybackMode {
  if (typeof window === "undefined") return "poster";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "poster";
  }

  const conn = (navigator as NavigatorWithConnection).connection;
  if (conn?.saveData === true) {
    return "poster";
  }

  return window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
}

function subscribePlaybackMode(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const reducedMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileMedia = window.matchMedia("(max-width: 767px)");
  const conn = (navigator as NavigatorWithConnection).connection;

  reducedMedia.addEventListener("change", callback);
  mobileMedia.addEventListener("change", callback);
  conn?.addEventListener?.("change", callback);

  return () => {
    reducedMedia.removeEventListener("change", callback);
    mobileMedia.removeEventListener("change", callback);
    conn?.removeEventListener?.("change", callback);
  };
}

function getServerPlaybackMode(): PlaybackMode {
  return "poster";
}

export function HeroVideo() {
  const mode = useSyncExternalStore(
    subscribePlaybackMode,
    getClientPlaybackMode,
    getServerPlaybackMode,
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [firstPlaying, setFirstPlaying] = useState(false);

  const activeIndexRef = useRef(0);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([null, null, null]);
  const retryTimerRef = useRef<number | null>(null);

  const attemptPlay = useCallback(
    (video: HTMLVideoElement | null, maxRetries = 2) => {
      if (!video) return;

      const tryPlay = (retriesLeft: number) => {
        video.muted = true;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            if (retriesLeft <= 0) return;
            if (retryTimerRef.current !== null) {
              window.clearTimeout(retryTimerRef.current);
            }
            retryTimerRef.current = window.setTimeout(() => {
              tryPlay(retriesLeft - 1);
            }, 600);
          });
        }
      };

      tryPlay(maxRetries);
    },
    [],
  );

  const handleEnded = useCallback(
    (endedIndex: number) => {
      if (mode === "poster") return;
      const nextIndex = (endedIndex + 1) % HERO_VIDEOS.length;
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);

      const nextVideo = videoRefs.current[nextIndex];
      if (!nextVideo) return;
      nextVideo.currentTime = 0;
      attemptPlay(nextVideo);
    },
    [attemptPlay, mode],
  );

  useEffect(() => {
    if (mode === "poster") return;

    const ensurePlaying = () => {
      const current = videoRefs.current[activeIndexRef.current];
      if (!current) return;
      current.muted = true;
      if (current.paused) {
        attemptPlay(current, 1);
      }
    };

    ensurePlaying();
    const intervalId = window.setInterval(ensurePlaying, 1500);
    const stopIntervalId = window.setTimeout(() => {
      window.clearInterval(intervalId);
    }, 9000);

    const onInteract = () => ensurePlaying();
    window.addEventListener("pointerdown", onInteract, { once: true });
    window.addEventListener("scroll", onInteract, {
      once: true,
      capture: true,
    });

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(stopIntervalId);
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("scroll", onInteract, { capture: true });
    };
  }, [attemptPlay, mode]);

  const videosToRender =
    mode === "poster"
      ? []
      : firstPlaying
        ? HERO_VIDEOS
        : HERO_VIDEOS.slice(0, 1);

  return (
    <>
      <Image
        src={HERO_POSTER}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        placeholder="blur"
        blurDataURL={HERO_POSTER_BLUR}
        aria-hidden="true"
        className="object-cover"
      />

      {videosToRender.map((pair, index) => {
        const src = mode === "mobile" ? pair.mobile : pair.desktop;
        return (
          <video
            key={src}
            ref={(el) => {
              videoRefs.current[index] = el;
            }}
            src={src}
            poster={index === 0 ? HERO_POSTER : undefined}
            autoPlay={index === 0}
            muted
            playsInline
            preload={index === 0 ? "auto" : "metadata"}
            onPlaying={
              index === 0
                ? () => {
                    setFirstPlaying(true);
                  }
                : undefined
            }
            onEnded={() => handleEnded(index)}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[600ms] motion-reduce:hidden ${
              activeIndex === index && firstPlaying
                ? "opacity-100"
                : "opacity-0"
            }`}
          />
        );
      })}
    </>
  );
}
