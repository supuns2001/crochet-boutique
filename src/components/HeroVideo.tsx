"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";

const HERO_VIDEOS = [
  "/videos/b38e88834dd6751986c847137dbb2946.mp4",
  "/videos/1aaa37f538c04a2006d92a705bb5daf3.mp4",
  "/videos/4e50b778d995934bcd8361ad1a1503a5.mp4",
] as const;

const HERO_POSTER = "/images/48f92b2d9d821503985aa83a49735b8c.jpg";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function HeroVideo() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const [activeIndex, setActiveIndex] = useState(0);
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
      if (prefersReducedMotion) return;
      const nextIndex = (endedIndex + 1) % HERO_VIDEOS.length;
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);

      const nextVideo = videoRefs.current[nextIndex];
      if (!nextVideo) return;
      nextVideo.currentTime = 0;
      attemptPlay(nextVideo);
    },
    [attemptPlay, prefersReducedMotion],
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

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
  }, [attemptPlay, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <Image
        src={HERO_POSTER}
        alt=""
        fill
        preload
        sizes="100vw"
        aria-hidden="true"
        className="object-cover"
      />
    );
  }

  return (
    <>
      <Image
        src={HERO_POSTER}
        alt=""
        fill
        preload
        sizes="100vw"
        aria-hidden="true"
        className="hidden object-cover motion-reduce:block"
      />

      {HERO_VIDEOS.map((src, index) => (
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
          onEnded={() => handleEnded(index)}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[600ms] motion-reduce:hidden ${
            activeIndex === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </>
  );
}
