'use client';

import { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import MorphLoader from './MorphLoader';

type Player = ReturnType<typeof videojs>;

type TrainingTrack = {
  kind: 'subtitles' | 'captions';
  label: string;
  language: string;
  srclang: string;
  src: string;
  default?: boolean;
};

type TrainingPlayerProps = {
  id: string;
  src: string;
  tracks?: TrainingTrack[];
};

type TrainingPlayerBridge = {
  setSource: (src: string) => void;
  pause: () => void;
  resetTo: (src: string) => void;
};

declare global {
  interface Window {
    __voispeechPlayer?: TrainingPlayerBridge;
  }
}

const EMPTY_TRACKS: TrainingTrack[] = [];

function sourceType(src: string) {
  const path = src.split('?')[0].toLowerCase();
  if (path.endsWith('.webm')) return 'video/webm';
  if (path.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

export default function TrainingPlayer({ id, src, tracks = EMPTY_TRACKS }: TrainingPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || playerRef.current) return;

    const isSamsung = /SamsungBrowser/i.test(navigator.userAgent);
    const player = videojs(video, {
      controls: true,
      fluid: true,
      responsive: true,
      aspectRatio: '16:9',
      preload: 'metadata',
      userActions: { doubleClick: false },
      html5: { nativeTextTracks: isSamsung },
      sources: [{ src, type: sourceType(src) }],
      tracks: tracks.length ? tracks : undefined,
    });
    playerRef.current = player;

    // Single-ownership bridge: vanilla training-demo.js must not touch the
    // player DOM directly (video.js moves #lesson-video onto its own DIV
    // wrapper, so $('#lesson-video').pause() throws). It talks only via this.
    const bridge: TrainingPlayerBridge = {
      setSource: (nextSrc: string) => {
        if (!nextSrc || player.currentSrc() === nextSrc) return;
        player.src({ src: nextSrc, type: sourceType(nextSrc) });
      },
      pause: () => {
        player.pause();
      },
      resetTo: (nextSrc: string) => {
        bridge.setSource(nextSrc);
        player.pause();
        try {
          player.currentTime(0);
        } catch {
          // ignore: metadata not ready yet
        }
      },
    };
    window.__voispeechPlayer = bridge;

    const applySource = () => {
      const nextSrc = video.getAttribute('src');
      if (!nextSrc || nextSrc === player.currentSrc()) return;
      player.src({ src: nextSrc, type: sourceType(nextSrc) });
      player.load();
    };
    const sourceObserver = new MutationObserver(applySource);
    sourceObserver.observe(video, { attributes: true, attributeFilter: ['src'] });

    const playerElement = player.el() as HTMLElement;
    const loadingOn = () => setIsLoading(true);
    const loadingOff = () => setIsLoading(false);
    player.on('loadstart', loadingOn);
    player.on('waiting', loadingOn);
    player.on('playing', loadingOff);
    player.on('canplay', loadingOff);
    player.on('error', loadingOff);

    player.ready(() => {
      const techElement = player.tech().el() as HTMLVideoElement | undefined;
      techElement?.setAttribute('controlsList', 'nodownload');
      techElement?.addEventListener('contextmenu', preventContextMenu);
      if (isSamsung && tracks.length) {
        tracks.forEach((track) => player.addRemoteTextTrack(track, false));
      }
    });

    const applyVideoRatio = () => {
      const techElement = player.tech().el() as HTMLVideoElement | undefined;
      const width = techElement?.videoWidth || player.videoWidth();
      const height = techElement?.videoHeight || player.videoHeight();
      if (!width || !height) return;
      const vertical = width < height;
      playerElement.classList.toggle('vjs-vertical-video', vertical);
      const container = playerElement.closest('.training-watch-player');
      if (container instanceof HTMLElement && vertical) {
        container.style.aspectRatio = `${width} / ${height}`;
      } else if (container instanceof HTMLElement) {
        container.style.removeProperty('aspect-ratio');
      }
    };
    player.on('loadedmetadata', applyVideoRatio);
    player.on('loadeddata', applyVideoRatio);

    const indicator = document.createElement('div');
    indicator.className = 'training-seek-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    playerElement.appendChild(indicator);
    let indicatorTimer: number | undefined;
    const seekBy = (seconds: number) => {
      const duration = player.duration();
      if (!duration || Number.isNaN(duration)) return;
      const current = player.currentTime() || 0;
      player.currentTime(Math.min(Math.max(current + seconds, 0), duration));
      indicator.textContent = seconds > 0 ? `+${seconds}초` : `${seconds}초`;
      indicator.classList.toggle('seek-forward', seconds > 0);
      indicator.classList.toggle('seek-back', seconds < 0);
      indicator.classList.add('is-visible');
      if (indicatorTimer !== undefined) window.clearTimeout(indicatorTimer);
      indicatorTimer = window.setTimeout(() => indicator.classList.remove('is-visible'), 700);
    };
    const seekZone = (x: number, width: number) => {
      if (x < width / 3) return -1;
      if (x > (width * 2) / 3) return 1;
      return 0;
    };
    const toggleFullscreen = () => {
      if (player.isFullscreen()) player.exitFullscreen();
      else player.requestFullscreen();
    };
    let lastTap: { time: number; x: number } | null = null;
    let lastTouchSeekAt = 0;
    const ignoredTarget = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('.vjs-control-bar, .vjs-menu, .vjs-modal-dialog, .vjs-big-play-button, input, textarea, select'));
    const onTouchEnd = (event: TouchEvent) => {
      if (ignoredTarget(event.target)) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const rect = playerElement.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const now = Date.now();
      if (lastTap && now - lastTap.time < 300 && Math.abs(x - lastTap.x) < 60) {
        lastTap = null;
        const zone = seekZone(x, rect.width);
        if (zone) {
          seekBy(zone * 10);
          lastTouchSeekAt = Date.now();
        } else {
          toggleFullscreen();
        }
      } else {
        lastTap = { time: now, x };
      }
    };
    const onDoubleClick = (event: MouseEvent) => {
      if (Date.now() - lastTouchSeekAt < 600 || ignoredTarget(event.target)) return;
      const rect = playerElement.getBoundingClientRect();
      const zone = seekZone(event.clientX - rect.left, rect.width);
      if (zone) seekBy(zone * 10);
      else toggleFullscreen();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (ignoredTarget(event.target)) return;
      event.preventDefault();
      seekBy(event.key === 'ArrowLeft' ? -10 : 10);
    };

    playerElement.addEventListener('touchend', onTouchEnd);
    playerElement.addEventListener('dblclick', onDoubleClick);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      if (window.__voispeechPlayer === bridge) delete window.__voispeechPlayer;
      sourceObserver.disconnect();
      playerElement.removeEventListener('touchend', onTouchEnd);
      playerElement.removeEventListener('dblclick', onDoubleClick);
      document.removeEventListener('keydown', onKeyDown);
      if (indicatorTimer !== undefined) window.clearTimeout(indicatorTimer);
      indicator.remove();
      player.off('loadstart', loadingOn);
      player.off('waiting', loadingOn);
      player.off('playing', loadingOff);
      player.off('canplay', loadingOff);
      player.off('error', loadingOff);
      player.off('loadedmetadata', applyVideoRatio);
      player.off('loadeddata', applyVideoRatio);
      const techElement = player.tech().el() as HTMLVideoElement | undefined;
      techElement?.removeEventListener('contextmenu', preventContextMenu);
      player.dispose();
      playerRef.current = null;
    };
  }, [src, tracks]);

  return (
    <div className="training-watch-player">
      <div data-vjs-player>
        <video ref={videoRef} id={id} className="video-js vjs-big-play-centered" playsInline src={src} />
      </div>
      {isLoading ? (
        <div className="player-loading" role="status" aria-label="영상을 불러오는 중">
          <MorphLoader />
          <div className="player-loading-track"><div className="player-loading-fill" /></div>
          <span className="player-loading-text">영상을 불러오는 중…</span>
        </div>
      ) : null}
    </div>
  );
}

function preventContextMenu(event: Event) {
  event.preventDefault();
}
