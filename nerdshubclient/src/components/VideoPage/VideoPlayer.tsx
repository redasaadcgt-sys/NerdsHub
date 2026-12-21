import "./VideoPlayer.css";
import { useRef, useState, useEffect } from "react";
import { PlayIcon, PauseIcon } from "../Icons";
import type { Video } from "../../types/Video";
import { formatDuration } from "../../utils/formats";
import { getVideoUrl } from "../../utils/videoUrl";
import { getImageUrl } from "../../utils/imageUrl";
import { startVideoViewProgress, updateVideoViewProgress } from "../../services/videoWatchService";
import Hls from "hls.js";

interface VideoPlayerProps {
    video: Video;
    onVideoUpdate: (video: Video) => void;
}

type SkipDirection = "forward" | "backward" | null;

function VideoPlayer({ video, onVideoUpdate }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [skipDirection, setSkipDirection] = useState<SkipDirection>(null);

    const sessionIdRef = useRef<string | null>(null);
    const startRequestRef = useRef<Promise<void> | null>(null);
    const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const heartbeatInFlightRef = useRef(false);
    const countedRef = useRef(false);
    const videoIdRef = useRef(video.id);
    const isMountedRef = useRef(true);

    const handlePlay = async () => {
        setIsPlaying(true);

        if (sessionIdRef.current || startRequestRef.current) return;

        const currentVideoId = video.id;

        const startRequest = (async () => {
            try {
                const data = await startVideoViewProgress(currentVideoId);

                // Ignore responses belonging to a previous video.
                if (videoIdRef.current !== currentVideoId) return;

                if (data.isCounted || !data.sessionId) {
                    countedRef.current = true;
                    return;
                }

                sessionIdRef.current = data.sessionId;
            } catch (error) {
                console.error("Failed to start playback tracking:", error);
            }
        })();

        startRequestRef.current = startRequest;

        try {
            await startRequest;
        } finally {
            if (startRequestRef.current === startRequest) {
                startRequestRef.current = null;
            }
        }
    };

    const stopHeartbeat = () => {
        if (heartbeatRef.current) {
            clearInterval(heartbeatRef.current);
            heartbeatRef.current = null;
        }
    };

    const startHeartbeat = async () => {
        const currentVideoId = video.id;
        const player = videoRef.current;

        if (!player || player.paused || player.ended) return;

        // Wait for the session to be created.
        if (!sessionIdRef.current && startRequestRef.current) {
            await startRequestRef.current;
        }

        if (
            !isMountedRef.current ||
            videoIdRef.current !== currentVideoId ||
            !sessionIdRef.current ||
            countedRef.current ||
            player.paused ||
            player.ended
        ) {
            return;
        }

        stopHeartbeat();

        heartbeatRef.current = setInterval(async () => {
            const currentPlayer = videoRef.current;
            const sessionId = sessionIdRef.current;

            if (
                !currentPlayer ||
                !sessionId ||
                videoIdRef.current !== currentVideoId ||
                currentPlayer.paused ||
                currentPlayer.ended ||
                currentPlayer.seeking ||
                currentPlayer.readyState < HTMLMediaElement.HAVE_FUTURE_DATA ||
                heartbeatInFlightRef.current
            ) {
                return;
            }

            heartbeatInFlightRef.current = true;

            try {
                const result = await updateVideoViewProgress(
                    currentVideoId,
                    sessionId,
                    currentPlayer.currentTime
                );

                if (
                    !isMountedRef.current ||
                    videoIdRef.current !== currentVideoId
                ) {
                    return;
                }

                if (result.isCounted && !countedRef.current) {
                    countedRef.current = true;
                    stopHeartbeat();

                    onVideoUpdate({
                        ...video,
                        views: result.views
                    });
                }
            } catch (error) {
                console.error("Failed to update playback progress:", error);
            } finally {
                heartbeatInFlightRef.current = false;
            }
        }, 5000);
    };

    const handleEnded = async () => {
        setIsPlaying(false);
        stopHeartbeat();

        const currentVideoId = video.id;

        if (startRequestRef.current) {
            await startRequestRef.current;
        }

        if (
            !isMountedRef.current ||
            videoIdRef.current !== currentVideoId
        ) {
            return;
        }

        const player = videoRef.current;
        const sessionId = sessionIdRef.current;

        if (!player || !sessionId || countedRef.current || heartbeatInFlightRef.current) return;

        try {
            const result = await updateVideoViewProgress(
                currentVideoId,
                sessionId,
                player.currentTime
            );

            if (
                isMountedRef.current &&
                videoIdRef.current === currentVideoId &&
                result.isCounted &&
                !countedRef.current
            ) {
                countedRef.current = true;

                onVideoUpdate({
                    ...video,
                    views: result.views
                });
            }
        } catch (error) {
            console.error("Failed to submit final playback progress:", error);
        }
    };

    const togglePlay = async () => {
        const player = videoRef.current;
        if (!player) return;

        if (player.paused) {
            try {
                await player.play();
            } catch (error) {
                if (error instanceof Error && error.name !== "AbortError") {
                    console.error("Playback failed:", error);
                }
            }
        } else {
            player.pause();
        }
    };

    const handleSkip = (direction: "forward" | "backward") => {
        const player = videoRef.current;
        if (!player) return;

        const change = direction === "forward" ? 10 : -10;
        const maxTime = Number.isFinite(player.duration)
            ? player.duration
            : player.currentTime;

        player.currentTime = Math.max(
            0,
            Math.min(maxTime, player.currentTime + change)
        );

        setSkipDirection(direction);

        if (feedbackTimeout.current) {
            clearTimeout(feedbackTimeout.current);
        }

        feedbackTimeout.current = setTimeout(() => {
            setSkipDirection(null);
            feedbackTimeout.current = null;
        }, 500);
    };

    const updateProgress = () => {
        const player = videoRef.current;
        if (!player) return;

        setCurrentTime(player.currentTime);

        if (Number.isFinite(player.duration)) {
            setDuration(player.duration);
            setProgress(
                player.duration > 0
                    ? (player.currentTime / player.duration) * 100
                    : 0
            );
        }
    };

    const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const player = videoRef.current;
        if (!player || !Number.isFinite(player.duration)) return;

        player.currentTime = (Number(e.target.value) / 100) * player.duration;
        updateProgress();
    };


    // Handle component mounting and unmounting.
    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
            stopHeartbeat();
        };
    }, []);

    // Handle video changes.
    useEffect(() => {
        videoIdRef.current = video.id;

        sessionIdRef.current = null;
        countedRef.current = false;

        stopHeartbeat();

        return () => {
            stopHeartbeat();
        };
    }, [video.id]);

    // HLS setup
    useEffect(() => {
        const player = videoRef.current;

        if (!player || video.status !== "Ready" || !video.playbackId) {
            return;
        }

        const url = getVideoUrl(video.playbackId);
        if (!url) return;

        let hls: Hls | null = null;

        if (Hls.isSupported()) {
            hls = new Hls();
            hls.loadSource(url);
            hls.attachMedia(player);

            hls.on(Hls.Events.ERROR, (_, data) => {
                if (data.fatal) {
                    console.error("HLS playback error:", data);
                }
            });
        } else if (player.canPlayType("application/vnd.apple.mpegurl")) {
            player.src = url;
        }

        return () => {
            hls?.destroy();
            player.pause();
            player.removeAttribute("src");
            player.load();
        };
    }, [video.playbackId, video.status]);

    // Clear timeout on unmount
    useEffect(() => {
        return () => {
            if (feedbackTimeout.current) {
                clearTimeout(feedbackTimeout.current);
            }
        };
    }, []);

    return (
        <div className="w-full">
            <div className="video-container group">
                <video
                    ref={videoRef}
                    poster={getImageUrl(video.thumbnailUrl)}
                    className="video-element"
                    playsInline
                    onTimeUpdate={updateProgress}
                    onLoadedMetadata={updateProgress}
                    onDurationChange={updateProgress}
                    onPlay={handlePlay}
                    onPlaying={startHeartbeat}
                    onWaiting={stopHeartbeat}
                    onStalled={stopHeartbeat}
                    onPause={() => {
                        setIsPlaying(false);
                        stopHeartbeat();
                    }}
                    onEnded={handleEnded}
                    onClick={togglePlay}
                />

                {!isPlaying && (
                    <button
                        onClick={togglePlay}
                        aria-label="Play video"
                        className="video-center-play"
                    >
                        ▶
                    </button>
                )}

                {skipDirection && (
                    <div
                        className={`skip-feedback ${skipDirection === "forward"
                                ? "skip-forward"
                                : "skip-backward"
                            }`}
                    >
                        <span className="skip-arrow">
                            {skipDirection === "forward" ? "↷" : "↶"}
                        </span>
                        <span className="skip-text">10s</span>
                    </div>
                )}

                <div className="video-controls">
                    <div className="video-progress-container">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="0.1"
                            value={progress}
                            onChange={seek}
                            aria-label="Video progress"
                            className="video-progress"
                            style={{
                                "--progress": `${progress}%`,
                            } as React.CSSProperties}
                        />
                    </div>

                    <div className="video-control-actions">
                        <div className="video-control-left">
                            <button
                                onClick={togglePlay}
                                aria-label={isPlaying ? "Pause" : "Play"}
                                className="video-control-button play-button"
                            >
                                {isPlaying ? <PauseIcon /> : <PlayIcon />}
                            </button>

                            <button
                                onClick={() => handleSkip("backward")}
                                aria-label="Skip backward 10 seconds"
                                className="video-control-button skip-button"
                            >
                                <span className="skip-icon">↶</span>
                                <span>10s</span>
                            </button>

                            <button
                                onClick={() => handleSkip("forward")}
                                aria-label="Skip forward 10 seconds"
                                className="video-control-button skip-button"
                            >
                                <span>10s</span>
                                <span className="skip-icon">↷</span>
                            </button>
                        </div>

                        <div className="video-time">
                            <span>{formatDuration(currentTime)}</span>
                            <span className="time-divider">/</span>
                            <span>{formatDuration(duration)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoPlayer;
