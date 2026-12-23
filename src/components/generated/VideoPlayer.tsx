import { useEffect, useRef } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import type VideoJsPlayer from "video.js/dist/types/player";

type PlayerWithControls = VideoJsPlayer & {
  controlBar?: {
    progressControl?: { disable: () => void };
    getChild: (name: string) => { hide: () => void } | undefined;
  };
};

export interface VideoSource {
  src: string;
  type?: string;
}

interface VideoPlayerProps {
  sources: VideoSource[];
  poster?: string;
  ariaLabel?: string;
  onEnded?: () => void;
}

export function VideoPlayer({ sources, poster, ariaLabel, onEnded }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<VideoJsPlayer | null>(null);
  const onEndedRef = useRef(onEnded);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    if (playerRef.current || !containerRef.current) return;

    const videoElement = document.createElement("video-js");
    videoElement.classList.add("vjs-big-play-centered");
    videoElement.setAttribute("playsinline", "true");
    if (ariaLabel) videoElement.setAttribute("aria-label", ariaLabel);
    containerRef.current.appendChild(videoElement);

    const player = videojs(videoElement, {
      sources,
      poster: poster ?? undefined,
      controls: true,
      fluid: true,
      preload: "metadata",
      playbackRates: [1],
      playsinline: true,
      language: "zh-CN",
    });

    playerRef.current = player;
    let lastTime = 0;
    let restoring = false;

    const rememberTime = () => {
      const current = player.currentTime();
      if (typeof current === "number" && Number.isFinite(current)) {
        lastTime = current;
      }
    };

    player.on("timeupdate", rememberTime);
    player.on("seeking", () => {
      if (restoring) return;
      const current = player.currentTime();
      if (typeof current !== "number" || !Number.isFinite(current)) return;
      if (Math.abs(current - lastTime) <= 1.5) return;
      restoring = true;
      player.currentTime(lastTime);
      window.setTimeout(() => {
        restoring = false;
      }, 0);
    });
    player.on("ratechange", () => {
      if (player.playbackRate() !== 1) player.playbackRate(1);
    });
    player.on("ended", () => onEndedRef.current?.());

    const controlBar = (player as PlayerWithControls).controlBar;
    if (typeof controlBar?.progressControl?.disable === "function") {
      controlBar.progressControl.disable();
    }
    const rateButton = controlBar?.getChild("playbackRateMenuButton");
    if (typeof rateButton?.hide === "function") rateButton.hide();

    return () => {
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (player && !player.isDisposed()) {
      player.src(sources);
      if (poster) player.poster(poster);
    }
  }, [JSON.stringify(sources), poster]);

  return <div data-vjs-player ref={containerRef} className="w-full" />;
}
