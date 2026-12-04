import {
  ComponentProps,
  ComponentType,
  SyntheticEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Separator } from "../Separator";
import { Slider } from "../Slider/Slider";
import { Spinner } from "../Spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../Tooltips/Tooltips";
import { useMediaQuery } from "../../hooks";
import { cn } from "../../lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Maximize,
  Minimize,
  PauseIcon,
  PlayIcon,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeOff,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import ReactPlayer from "react-player";
import screenfull from "screenfull";

import { VideoPlayerGestures } from "./components/VideoPlayerGestures";
import {
  VideoPlayerProduct,
  VideoPlayerProductCard,
} from "./components/VideoPlayerProductCard";
import {
  getPrecisePixelsPerSecond,
  VideoPlayerSeekPreview,
} from "./components/VideoPlayerSeekPreview";
import {
  VideoPlayerSegments,
  VideoSegment,
} from "./components/VideoPlayerSegments";
import { useSeekScrub } from "./thumbnails/useSeekScrub";
import { useVideoThumbnails } from "./thumbnails/useVideoThumbnails";

export type VideoPlayerControlsVariant = "default" | "left";

function formatViewerCount(count: number) {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(count);
}

export type VideoPlayerControlAction = {
  id: string;
  label: string;
  icon: ComponentType<{ size?: number }>;
  onClick: () => void;
  dataTestId?: string;
};

const NO_CONTROL_ACTIONS: VideoPlayerControlAction[] = [];

interface VideoPlayerProps extends Omit<
  ComponentProps<typeof ReactPlayer>,
  "src"
> {
  src: string | undefined | null;
  onPlay?: () => void;
  onPause?: () => void;
  /** Fired synchronously wherever a seek is initiated, before the jump — native
   * `seeked`/`seeking` DOM events fire after `currentTime` already moved, so they
   * can't report the pre-seek position. */
  onSeek?: (fromSeconds: number, toSeconds: number) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  className?: string;
  playerClassName?: string;
  dataTestId?: string;
  thumbnail?: string;
  hideSeekButtons?: boolean;
  orientation?: "landscape" | "portrait";
  seekSegments?: VideoSegment[];
  onSegmentClick?: (segment: VideoSegment) => void;
  startTime?: number;
  hideControls?: boolean;
  controlsVariant?: VideoPlayerControlsVariant;
  persistCentralPlayButton?: boolean;
  isLive?: boolean;
  viewerCount?: number | null;
  featuredProduct?: VideoPlayerProduct | null;
  productActionLabel?: string;
  onProductAction?: (product: VideoPlayerProduct) => void;
  thumbnailsVtt?: string | null;
  seekPreview?: boolean;
  preciseSeeking?: boolean;
  controlActions?: VideoPlayerControlAction[];
}

export const VideoPlayer = ({
  src,
  onMouseEnter = () => {},
  onMouseLeave = () => {},
  onPlay,
  onPause,
  onSeek,
  dataTestId,
  className,
  thumbnail,
  hideSeekButtons = false,
  orientation = "landscape",
  seekSegments = [],
  onSegmentClick = () => {},
  startTime,
  playerClassName,
  hideControls = false,
  controlsVariant = "default",
  persistCentralPlayButton = true,
  isLive,
  viewerCount,
  featuredProduct,
  productActionLabel = "View",
  onProductAction = () => {},
  thumbnailsVtt,
  seekPreview = true,
  preciseSeeking = true,
  controlActions = NO_CONTROL_ACTIONS,
  ...props
}: VideoPlayerProps) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const FLASH_DURATION = 500;
  const SEEK_SECONDS = 10;
  const PAUSE_DEBOUNCE_MS = 250;
  const CONTROLS_HIDE_DELAY = 3000;
  const SEEK_SLIDER_MAX = 0.999999;

  const playerRef = useRef<HTMLVideoElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pausePendingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const seekFromRef = useRef<number | null>(null);

  const [playPauseFlash, setPlayPauseFlash] = useState<"play" | "pause" | null>(
    null,
  );
  const [showSeekFlash, setShowSeekFlash] = useState<
    "backward" | "forward" | null
  >(null);

  useEffect(() => {
    if (!playPauseFlash) return;
    const timeout = setTimeout(() => setPlayPauseFlash(null), FLASH_DURATION);
    return () => clearTimeout(timeout);
  }, [playPauseFlash]);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVolumeHovered, setIsVolumeHovered] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);

  const {
    muted,
    playing,
    autoPlay,
    onEnded: onEndedProp,
    onTimeUpdate: onTimeUpdateProp,
    onProgress: onProgressProp,
    onWaiting: onWaitingProp,
    onPlaying: onPlayingProp,
    onSeeking: onSeekingProp,
    onCanPlay: onCanPlayProp,
    ...restProps
  } = props;
  const [state, setState] = useState({
    playing: playing ?? autoPlay ?? false,
    muted: muted ?? false,
    volume: muted ? 0 : 0.5,
    previousVolume: 0.5,
    played: 0,
    buffered: 0,
    duration: 0,
    seeking: false,
    playedSeconds: 0,
    ready: false,
    hasStarted: false,
    hideControls: false,
    // True whenever the browser doesn't have enough data to keep playing right
    // now (initial load, network stall, or seeking into an unbuffered spot).
    isBuffering: false,
  });

  const isLiveStream = isLive ?? !Number.isFinite(state.duration);

  const thumbnailCues = useVideoThumbnails(isLive ? null : thumbnailsVtt);
  const hasThumbnails = thumbnailCues.length > 0 && !isLiveStream;
  const previewTileSize = isFullscreen ? 200 : 120;
  const preciseTileSize = isFullscreen ? 120 : 72;
  const precisePixelsPerSecond =
    hasThumbnails && preciseSeeking
      ? getPrecisePixelsPerSecond(thumbnailCues[0], preciseTileSize)
      : null;

  const handlePreciseSeek = useCallback(
    (seconds: number) => {
      const player = playerRef.current;
      if (!player || !player.duration) return;
      seekFromRef.current ??= player.currentTime;
      player.currentTime = seconds;
      setState((prev) => ({
        ...prev,
        seeking: true,
        playedSeconds: seconds,
        played: Math.min(SEEK_SLIDER_MAX, seconds / player.duration),
      }));
    },
    [SEEK_SLIDER_MAX],
  );

  const seekScrub = useSeekScrub({
    duration: state.duration,
    precisePixelsPerSecond,
    onPreciseSeek: handlePreciseSeek,
  });
  const { getPreciseSeconds } = seekScrub;

  const manageControlsVisibility = useCallback(
    (show: boolean) => {
      if (hideControls) return;

      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
        hideControlsTimeoutRef.current = null;
      }
      setControlsVisible(show);
      if (show && state.hasStarted) {
        hideControlsTimeoutRef.current = setTimeout(() => {
          setControlsVisible(false);
        }, CONTROLS_HIDE_DELAY);
      }
    },
    [state.hasStarted, hideControls],
  );

  const handleControlInteraction = useCallback(() => {
    manageControlsVisibility(true);
  }, [manageControlsVisibility]);

  const setPlayerRef = useCallback((player: HTMLVideoElement) => {
    if (player) playerRef.current = player;
  }, []);

  const handleReady = useCallback(() => {
    setState((prev) => ({ ...prev, ready: true }));
  }, []);

  const handleStart = useCallback(() => {
    setState((prev) => ({ ...prev, hasStarted: true, ready: true }));
    handleControlInteraction();
  }, [handleControlInteraction]);

  const handlePlay = useCallback(() => {
    if (pausePendingTimeoutRef.current) {
      clearTimeout(pausePendingTimeoutRef.current);
      pausePendingTimeoutRef.current = null;
    }
    setState((prev) => ({ ...prev, playing: true }));
    handleControlInteraction();
  }, [handleControlInteraction]);

  const handlePause = useCallback(() => {
    pausePendingTimeoutRef.current = setTimeout(() => {
      pausePendingTimeoutRef.current = null;
      setState((prev) => ({ ...prev, playing: false }));
      manageControlsVisibility(true);
    }, PAUSE_DEBOUNCE_MS);
  }, [manageControlsVisibility]);

  const handleEnded = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      setState((prev) => ({ ...prev, playing: false }));
      manageControlsVisibility(true);
      onEndedProp?.(event);
    },
    [manageControlsVisibility, onEndedProp],
  );

  const handleTimeUpdate = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      const player = playerRef.current;
      if (player && !state.seeking && player.duration) {
        setState((prev) => ({
          ...prev,
          duration: player.duration,
          playedSeconds: player.currentTime,
          played: player.currentTime / player.duration,
        }));
      }
      onTimeUpdateProp?.(event);
    },
    [state.seeking, onTimeUpdateProp],
  );

  const handleProgress = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      const player = playerRef.current;
      if (player && player.duration) {
        setState((prev) => ({
          ...prev,
          buffered: getBufferedEnd(player) / player.duration,
        }));
      }
      onProgressProp?.(event);
    },
    [onProgressProp],
  );

  const handleDurationChange = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      const { duration } = event.currentTarget;
      setState((prev) => ({ ...prev, duration }));
    },
    [],
  );

  // `waiting`/`seeking` both mean "no usable frame right now" — seeking fires
  // first (instant feedback), waiting covers the general stall case (initial
  // load, network hiccup). `playing`/`canplay` both clear it: canplay covers a
  // seek-while-paused, where `playing` never fires since nothing resumed.
  const handleWaiting = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      setState((prev) => ({ ...prev, isBuffering: true }));
      onWaitingProp?.(event);
    },
    [onWaitingProp],
  );

  const handleSeeking = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      setState((prev) => ({ ...prev, isBuffering: true }));
      onSeekingProp?.(event);
    },
    [onSeekingProp],
  );

  const handlePlaying = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      setState((prev) => ({ ...prev, isBuffering: false }));
      onPlayingProp?.(event);
    },
    [onPlayingProp],
  );

  const handleCanPlay = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      setState((prev) => ({ ...prev, isBuffering: false }));
      onCanPlayProp?.(event);
    },
    [onCanPlayProp],
  );

  const togglePlayback = useCallback(() => {
    const newPlaying = !(playing ?? state.playing);

    if (newPlaying) {
      onPlay?.();
    } else {
      onPause?.();
    }

    if (playing === undefined) {
      setState((prev) => ({ ...prev, playing: newPlaying }));
    }

    return newPlaying;
  }, [state.playing, playing, onPlay, onPause]);

  const startPlayback = useCallback(() => {
    onPlay?.();
    if (playing === undefined) {
      setState((prev) => ({ ...prev, playing: true }));
    }
  }, [playing, onPlay]);

  const handlePlayPause = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      const newPlaying = togglePlayback();
      setPlayPauseFlash(newPlaying ? "play" : "pause");

      handleControlInteraction();
    },
    [handleControlInteraction, togglePlayback],
  );

  const handleVideoAreaClick = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (thumbnail && !state.hasStarted) {
        startPlayback();
        setState((prev) => ({ ...prev, hasStarted: true }));
        return;
      }
      handlePlayPause(e as React.MouseEvent);
    },
    [handlePlayPause, thumbnail, state.hasStarted, startPlayback],
  );

  const handleToggleMuted = useCallback(() => {
    setState((prev) => ({
      ...prev,
      muted: !prev.muted,
      volume: prev.muted ? prev.previousVolume || 0.5 : 0,
      previousVolume: prev.muted ? prev.previousVolume : prev.volume,
    }));
    handleControlInteraction();
  }, [handleControlInteraction]);

  const handleVolumeChange = useCallback(
    (value: number[]) => {
      setState((prev) => ({
        ...prev,
        volume: value[0],
        muted: value[0] === 0,
        previousVolume: value[0] > 0 ? value[0] : prev.previousVolume,
      }));
      handleControlInteraction();
    },
    [handleControlInteraction],
  );

  const handleSeekChange = useCallback(
    (value: number[]) => {
      if (getPreciseSeconds() !== null) return;
      setState((prev) => ({ ...prev, played: value[0], seeking: true }));
    },
    [getPreciseSeconds],
  );

  const handleSeekMouseUp = useCallback(
    (value: number[]) => {
      setState((prev) => ({ ...prev, seeking: false }));

      const player = playerRef.current;
      if (player) {
        const fromSeconds = seekFromRef.current ?? player.currentTime;
        const toSeconds = getPreciseSeconds() ?? value[0] * player.duration;
        seekFromRef.current = null;
        player.currentTime = toSeconds;
        onSeek?.(fromSeconds, toSeconds);
      }

      handleControlInteraction();
    },
    [handleControlInteraction, onSeek, getPreciseSeconds],
  );

  const seekBySeconds = useCallback(
    (seconds: number) => (e: React.MouseEvent) => {
      e.stopPropagation();
      const player = playerRef.current;
      if (
        !player ||
        isLiveStream ||
        !Number.isFinite(state.duration) ||
        state.duration <= 0
      )
        return;

      const fromSeconds = player.currentTime;
      const newTime = Math.max(
        0,
        Math.min(state.duration, fromSeconds + seconds),
      );
      player.currentTime = newTime;
      setState((prev) => ({
        ...prev,
        playedSeconds: newTime,
        played: newTime / player.duration,
      }));
      onSeek?.(fromSeconds, newTime);
      handleControlInteraction();
    },
    [state.duration, handleControlInteraction, onSeek, isLiveStream],
  );

  const performSeek = useCallback(
    (seconds: number) => {
      const player = playerRef.current;
      if (
        !player ||
        isLiveStream ||
        !Number.isFinite(state.duration) ||
        state.duration <= 0
      )
        return;

      const fromSeconds = player.currentTime;
      const newTime = Math.max(
        0,
        Math.min(state.duration, fromSeconds + seconds),
      );
      player.currentTime = newTime;
      setState((prev) => ({
        ...prev,
        playedSeconds: newTime,
        played: newTime / player.duration,
      }));
      onSeek?.(fromSeconds, newTime);
    },
    [state.duration, onSeek, isLiveStream],
  );

  const handlePictureInPicture = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture();
    } else if (player.requestPictureInPicture) {
      player.requestPictureInPicture();
    }
    handleControlInteraction();
  }, [handleControlInteraction]);

  const seekBackward = seekBySeconds(-SEEK_SECONDS);
  const seekForward = seekBySeconds(SEEK_SECONDS);

  const handleFullscreen = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();

      if (!wrapperRef.current || !screenfull.isEnabled) return;

      if (screenfull.isFullscreen) {
        screenfull.exit();
      } else {
        screenfull.request(wrapperRef.current);
      }
      handleControlInteraction();
    },
    [handleControlInteraction],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case " ":
        case "Spacebar": {
          e.preventDefault();
          const newPlaying = togglePlayback();

          setPlayPauseFlash(newPlaying ? "play" : "pause");

          handleControlInteraction();
          break;
        }

        case "ArrowLeft":
          e.preventDefault();
          if (isLiveStream) break;
          performSeek(-SEEK_SECONDS);
          setShowSeekFlash("backward");
          setTimeout(() => setShowSeekFlash(null), 500);
          handleControlInteraction();
          break;

        case "ArrowRight":
          e.preventDefault();
          if (isLiveStream) break;
          performSeek(SEEK_SECONDS);
          setShowSeekFlash("forward");
          setTimeout(() => setShowSeekFlash(null), 500);
          handleControlInteraction();
          break;

        case "ArrowUp":
          e.preventDefault();
          setIsVolumeHovered(true);
          handleVolumeChange([Math.min(1, state.volume + 0.1)]);
          break;

        case "ArrowDown":
          setIsVolumeHovered(true);
          e.preventDefault();
          handleVolumeChange([Math.max(0, state.volume - 0.1)]);
          break;

        case "m":
          e.preventDefault();
          handleToggleMuted();
          break;

        case "p":
          e.preventDefault();
          handlePictureInPicture();
          break;

        case "f":
          e.preventDefault();
          if (!wrapperRef.current || !screenfull.isEnabled) break;
          if (screenfull.isFullscreen) {
            screenfull.exit();
          } else {
            screenfull.request(wrapperRef.current);
          }
          handleControlInteraction();
          break;

        default:
          break;
      }
    },
    [
      performSeek,
      handleControlInteraction,
      handleVolumeChange,
      state.volume,
      handleToggleMuted,
      handlePictureInPicture,
      togglePlayback,
      isLiveStream,
    ],
  );

  useEffect(() => {
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
        hideControlsTimeoutRef.current = null;
      }
      if (pausePendingTimeoutRef.current) {
        clearTimeout(pausePendingTimeoutRef.current);
        pausePendingTimeoutRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!screenfull.isEnabled) return;

    const handleFullscreenChange = () => {
      setIsFullscreen(screenfull.isFullscreen);
    };

    screenfull.on("change", handleFullscreenChange);

    return () => {
      screenfull.off("change", handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    if (playing !== undefined && playing !== state.playing) {
      setState((prev) => ({ ...prev, playing }));
    }
  }, [playing, state.playing]);

  const handleSegmentClick = useCallback(
    (segment: VideoSegment) => {
      const player = playerRef.current;
      if (!player) return;
      const fromSeconds = player.currentTime;
      player.currentTime = segment.start;

      startPlayback();
      setState((prev) => ({
        ...prev,
        playedSeconds: segment.start,
        played: segment.start / player.duration,
      }));

      onSeek?.(fromSeconds, segment.start);
      onSegmentClick(segment);
      handleControlInteraction();
    },
    [onSegmentClick, handleControlInteraction, startPlayback, onSeek],
  );

  useEffect(() => {
    if (startTime != null) {
      const player = playerRef.current;
      if (player) {
        player.currentTime = startTime;

        startPlayback();
        setState((prev) => ({
          ...prev,
          playedSeconds: startTime,
          played: startTime / player.duration,
        }));
      }
    }
  }, [startTime, startPlayback]);

  const previewSeconds =
    seekScrub.preciseSeconds ??
    (seekScrub.hover ? seekScrub.hover.ratio * state.duration : 0);

  const thumbnailVisible = thumbnail && !state.hasStarted;
  const showCentralPlayButton =
    !thumbnailVisible &&
    !state.isBuffering &&
    (playPauseFlash !== null ||
      (persistCentralPlayButton && !(playing ?? state.playing)));

  const showControls =
    !hideControls && state.hasStarted && (controlsVisible || state.seeking);

  const showDuration =
    controlsVariant === "left" ||
    (orientation !== "portrait" && controlsVariant === "default");
  const centerPill = controlsVariant === "default";

  return (
    <div
      ref={wrapperRef}
      className={cn(
        className,
        "relative h-full w-full cursor-pointer overflow-hidden rounded-3xl focus:outline-none",
      )}
      onMouseEnter={() => manageControlsVisibility(true)}
      onMouseLeave={() => {
        manageControlsVisibility(true);
        onMouseLeave();
      }}
      onMouseMove={() => {
        manageControlsVisibility(true);
        onMouseEnter();
      }}
      onClick={handleVideoAreaClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      data-testid={dataTestId}
    >
      <ReactPlayer
        {...restProps}
        ref={setPlayerRef}
        className={cn(
          "video h-full w-full rounded-3xl bg-black object-cover backdrop-blur-2xl",
          "transition-opacity duration-500",
          playerClassName,
        )}
        src={src ?? undefined}
        playing={playing ?? state.playing}
        muted={state.muted}
        volume={state.volume}
        light={false}
        controls={false}
        width="100%"
        height="100%"
        onReady={handleReady}
        onStart={handleStart}
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onTimeUpdate={handleTimeUpdate}
        onProgress={handleProgress}
        onDurationChange={handleDurationChange}
        onWaiting={handleWaiting}
        onSeeking={handleSeeking}
        onPlaying={handlePlaying}
        onCanPlay={handleCanPlay}
      />

      {thumbnail && (
        <div
          className={cn(
            "absolute inset-0 z-10 transition-opacity duration-500 ease-out",
            state.hasStarted ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <img
            src={thumbnail}
            alt="video-player-thumbnail"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="rounded-full bg-black/60 p-4 text-white">
              <PlayIcon size={16} fill="currentColor" aria-label="Play video" />
            </div>
          </div>
        </div>
      )}

      {isLiveStream && !isFullscreen && typeof viewerCount === "number" && (
        <div
          className="absolute top-3 left-3 z-20 flex h-9 items-center gap-2 rounded-full bg-black/40 px-3 text-xs font-medium text-white backdrop-blur-md"
          data-testid="viewer-count-badge"
        >
          <Eye className="size-3.5" />
          <span className="tabular-nums">{formatViewerCount(viewerCount)}</span>
        </div>
      )}

      <VideoPlayerGestures
        playerRef={playerRef}
        duration={state.duration}
        isFullscreen={isFullscreen}
        isPlaying={state.playing}
        disableSeek={isLiveStream}
        seekSeconds={SEEK_SECONDS}
        showSeekFlash={showSeekFlash}
        onSeek={performSeek}
        onTogglePlay={togglePlayback}
        onShowPlayPauseFlash={setPlayPauseFlash}
        onShowSeekFlash={setShowSeekFlash}
        onControlInteraction={handleControlInteraction}
      />

      {state.isBuffering && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Spinner className="size-8 text-white" />
        </div>
      )}

      <AnimatePresence>
        {showCentralPlayButton && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center border-none bg-none p-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              role="button"
              aria-label={state.playing ? "Pause" : "Play"}
              onClick={handlePlayPause}
              className={cn(
                "rounded-full bg-black/60 text-white",
                isFullscreen ? "p-6" : "p-4",
              )}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ duration: 0.25 }}
            >
              {playPauseFlash === "pause" ? (
                <PauseIcon size={isFullscreen ? 24 : 16} fill="currentColor" />
              ) : (
                <PlayIcon size={isFullscreen ? 24 : 16} fill="currentColor" />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <VideoPlayerProductCard
        product={featuredProduct}
        actionLabel={productActionLabel}
        isFullscreen={isFullscreen}
        controlsVisible={showControls}
        onAction={onProductAction}
      />

      {showControls && (
        <div
          className={cn(
            "absolute right-0 bottom-0 left-0 rounded-b-2xl px-2.5 duration-300",
            "items-center bg-linear-to-t from-black/70 via-black/50 to-transparent pt-10",
          )}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={(e) => {
            e.stopPropagation();
            if (hideControlsTimeoutRef.current) {
              clearTimeout(hideControlsTimeoutRef.current);
              hideControlsTimeoutRef.current = null;
            }
            setControlsVisible(true);
          }}
          onMouseLeave={(e) => {
            e.stopPropagation();
            if (state.hasStarted) {
              hideControlsTimeoutRef.current = setTimeout(() => {
                setControlsVisible(false);
              }, CONTROLS_HIDE_DELAY);
            }
          }}
          onMouseMove={(e) => {
            e.stopPropagation();
            setControlsVisible(true);
          }}
        >
          {!isLiveStream && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <div className={cn("relative w-full px-1.5")}>
                  <VideoPlayerSegments
                    segments={seekSegments}
                    duration={state.duration}
                    isFullscreen={isFullscreen}
                    onSegmentClick={handleSegmentClick}
                  />
                </div>
              </div>
              <div className="mb-1 flex items-center justify-between">
                <div
                  className={cn("relative w-full px-0.5")}
                  {...seekScrub.barHandlers}
                >
                  {hasThumbnails && seekScrub.hover ? (
                    <VideoPlayerSeekPreview
                      cues={thumbnailCues}
                      seconds={previewSeconds}
                      timeLabel={formatTime(previewSeconds)}
                      x={seekScrub.hover.x}
                      barWidth={seekScrub.hover.width}
                      previewSize={previewTileSize}
                      preciseSize={preciseTileSize}
                      isPrecise={seekScrub.preciseSeconds !== null}
                      showCard={seekPreview}
                      showHint={
                        seekScrub.isDragging && precisePixelsPerSecond !== null
                      }
                    />
                  ) : null}
                  <Slider
                    aria-label="Seek slider"
                    min={0}
                    max={SEEK_SLIDER_MAX}
                    step={0.01}
                    value={[state.played]}
                    secondaryValue={state.buffered}
                    onValueChange={handleSeekChange}
                    onValueCommit={handleSeekMouseUp}
                    className={cn(
                      "h-1 w-full cursor-pointer rounded bg-white/10 outline-none",
                    )}
                    dataTestId="seek-slider"
                  />
                </div>
              </div>
            </>
          )}
          <div
            className={cn(
              "relative mx-auto flex w-full items-center px-1.5",
              "min-h-9",
              isFullscreen && "h-12 gap-4 px-3",
            )}
          >
            {!hideSeekButtons && !isLiveStream && orientation !== "portrait" ? (
              <div
                className={cn(
                  "border-border flex h-7 w-fit items-center justify-start gap-1 rounded-4xl border bg-transparent px-2",
                  isFullscreen && "h-12 gap-2",
                )}
              >
                <div
                  role="button"
                  aria-label={`Seek backward ${SEEK_SECONDS} seconds`}
                  onClick={seekBackward}
                  title={`Seek backward ${SEEK_SECONDS}s`}
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-full p-1 text-white transition-colors hover:rounded-full hover:bg-white/10",
                    isFullscreen && "p-3",
                  )}
                  data-testid="seek-backward"
                >
                  <Tooltip>
                    <TooltipTrigger>
                      <SkipBack
                        size={isFullscreen ? 20 : 15}
                        fill="currentColor"
                      />
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      {" "}
                      <div className="flex items-center gap-1">
                        Back 10s
                        <div className="rounded-md border-white bg-white/10 p-1">
                          <ArrowLeft size={12} />
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </div>

                <div className={cn("h-3", isFullscreen && "h-5")}>
                  <Separator orientation="vertical" className="bg-white" />
                </div>

                <div
                  role="button"
                  aria-label={`Seek forward ${SEEK_SECONDS} seconds`}
                  onClick={seekForward}
                  title={`Seek forward ${SEEK_SECONDS}s`}
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-full p-1 text-white transition-colors hover:rounded-full hover:bg-white/10",
                    isFullscreen && "p-3",
                  )}
                  data-testid="seek-forward"
                >
                  <Tooltip>
                    <TooltipTrigger>
                      <SkipForward
                        size={isFullscreen ? 20 : 15}
                        fill="currentColor"
                      />
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <div className="flex items-center gap-1">
                        Forward 10s
                        <div className="rounded-md border-white bg-white/10 p-1">
                          <ArrowRight size={12} />
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ) : orientation === "portrait" && controlsVariant !== "left" ? (
              <div className="flex-1" aria-hidden="true" />
            ) : (
              <div
                className={cn(
                  "pointer-events-none h-7 opacity-0",
                  isFullscreen && "h-12",
                  !showDuration && "hidden",
                )}
                aria-hidden="true"
              >
                {/* invisible spacer */}
              </div>
            )}

            <div
              className={cn(
                isLiveStream
                  ? "flex w-full items-center"
                  : centerPill
                    ? "absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                    : "flex items-center",
              )}
            >
              <div
                className={cn(
                  "flex h-8 items-center gap-1 bg-transparent",
                  isLiveStream
                    ? "w-full"
                    : "border-border w-fit rounded-4xl border px-2",
                  isFullscreen && "h-12 gap-2",
                )}
              >
                <div
                  role="button"
                  aria-label={state.playing ? "Pause" : "Play"}
                  onClick={handlePlayPause}
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-full p-1 text-white transition-colors hover:rounded-full hover:bg-white/10",
                    isFullscreen && "p-3",
                  )}
                  data-testid="play-button"
                >
                  {state.playing ? (
                    <Tooltip>
                      <TooltipTrigger>
                        <PauseIcon
                          size={isFullscreen ? 20 : 15}
                          fill="currentColor"
                        />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <div className="flex items-center gap-1">
                          Pause
                          <div className="rounded-md border-white bg-white/10 p-1">
                            Space
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Tooltip>
                      <TooltipTrigger>
                        <PlayIcon
                          size={isFullscreen ? 20 : 15}
                          fill="currentColor"
                        />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <div className="flex items-center gap-1">
                          Play
                          <div className="rounded-md border-white bg-white/10 p-1">
                            Space
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>

                {!isLiveStream && (
                  <div className={cn("h-3", isFullscreen && "h-5")}>
                    <Separator orientation="vertical" className="bg-white" />
                  </div>
                )}

                <div
                  className={cn("flex items-center gap-1 overflow-hidden")}
                  onMouseEnter={() => setIsVolumeHovered(true)}
                  onMouseLeave={() => setIsVolumeHovered(false)}
                >
                  <div
                    aria-label={state.muted ? "Unmute" : "Mute"}
                    onClick={handleToggleMuted}
                    className={cn(
                      "flex cursor-pointer items-center justify-center rounded-full p-1 text-white transition-colors hover:rounded-full hover:bg-white/10",
                      isFullscreen && "p-3",
                    )}
                    data-testid="volume-button"
                  >
                    {state.muted ? (
                      <Tooltip>
                        <TooltipTrigger>
                          <VolumeOff size={isFullscreen ? 20 : 15} />
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          <div className="flex items-center gap-1">
                            Volume
                            <div className="rounded-md border-white bg-white/10 p-1">
                              M
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger>
                          <Volume2 size={isFullscreen ? 20 : 15} />
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          <div className="flex items-center gap-1">
                            Volume
                            <div className="rounded-md border-white bg-white/10 p-1">
                              M
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                  {!isMobile && (
                    <div
                      className={cn(
                        "transition-all duration-300 ease-in-out",
                        isVolumeHovered
                          ? isFullscreen
                            ? "w-24"
                            : "w-20"
                          : "w-0",
                      )}
                    >
                      <Slider
                        aria-label="Volume slider"
                        min={0}
                        max={1}
                        step={0.01}
                        value={[state.volume]}
                        onValueChange={handleVolumeChange}
                        className={cn(
                          "z-10 cursor-pointer rounded bg-white/30",
                          isFullscreen ? "w-24" : "w-20",
                        )}
                        title="Volume"
                        dataTestId="volume-slider"
                      />
                    </div>
                  )}
                </div>

                {isLiveStream && (
                  <div
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-2 py-1",
                      isFullscreen && "gap-2 px-3",
                    )}
                    data-testid="live-badge"
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full bg-red-500",
                        isFullscreen && "size-2",
                      )}
                    />
                    <span
                      className={cn(
                        "text-xs font-medium tracking-wide text-white",
                        isFullscreen && "text-base",
                      )}
                    >
                      LIVE
                    </span>
                  </div>
                )}

                {!isLiveStream && (
                  <div className={cn("h-3", isFullscreen && "h-5")}>
                    <Separator orientation="vertical" className="bg-white" />
                  </div>
                )}

                {controlActions.map((action, index) => (
                  <Tooltip key={action.id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={action.label}
                        data-testid={action.dataTestId}
                        onClick={action.onClick}
                        className={cn(
                          "flex cursor-pointer items-center justify-center rounded-full p-1 text-white transition-colors hover:bg-white/10",
                          isFullscreen && "p-3",
                          isLiveStream && index === 0 && "ml-auto",
                        )}
                      >
                        <action.icon size={isFullscreen ? 20 : 15} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">{action.label}</TooltipContent>
                  </Tooltip>
                ))}

                <div
                  role="button"
                  aria-label={
                    isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"
                  }
                  onClick={handleFullscreen}
                  title="Fullscreen"
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-full p-1 text-white transition-colors hover:rounded-full hover:bg-white/10",
                    isFullscreen && "p-3",
                    isLiveStream && controlActions.length === 0 && "ml-auto",
                  )}
                  data-testid="fullscreen-button"
                >
                  {isFullscreen ? (
                    <Tooltip>
                      <TooltipTrigger>
                        <Minimize size={isFullscreen ? 20 : 15} />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <div className="flex items-center gap-1">
                          Fullscreen
                          <div className="rounded-md border-white bg-white/10 p-1">
                            F
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Tooltip>
                      <TooltipTrigger>
                        <Maximize size={isFullscreen ? 20 : 15} />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <div className="flex items-center gap-1">
                          Fullscreen
                          <div className="rounded-md border-white bg-white/10 p-1">
                            F
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </div>
            </div>

            {showDuration && !isLiveStream && (
              <div
                className={cn(
                  "border-border ml-auto flex h-7 items-center justify-end gap-1 rounded-4xl border bg-transparent px-2",
                  isFullscreen && "h-9 gap-2 px-4 text-base",
                )}
              >
                <div
                  className={cn(
                    "text-xs whitespace-nowrap text-white",
                    isFullscreen && "text-base",
                  )}
                  data-testid="current-time"
                >
                  {formatTime(state.playedSeconds)}
                </div>

                <div className={cn("h-3 rotate-12", isFullscreen && "h-5")}>
                  <Separator orientation="vertical" className="bg-white" />
                </div>

                <div
                  className={cn(
                    "text-xs whitespace-nowrap text-white",
                    isFullscreen && "text-base",
                  )}
                  data-testid="duration-time"
                >
                  {formatTime(state.duration)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default VideoPlayer;

/** End of the buffered range containing (or nearest to) the current position. */
export function getBufferedEnd(player: HTMLVideoElement): number {
  const { buffered, currentTime } = player;
  if (buffered.length === 0) return 0;

  for (let i = 0; i < buffered.length; i++) {
    if (currentTime >= buffered.start(i) && currentTime <= buffered.end(i)) {
      return buffered.end(i);
    }
  }
  return buffered.end(buffered.length - 1);
}

export const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";

  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }

  return `${mins}:${secs.toString().padStart(2, "0")}`;
};
