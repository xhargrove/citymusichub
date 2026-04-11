import { Howl } from "howler";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { incrementPlayCount } from "../utils/trackPlays";

/**
 * City-scoped player: queue is track IDs in hub order; audio via Howler.
 * @param {() => void} [onPlayCounted] — optional; called after a play increments DB count (success only).
 */
export function usePlayer(onPlayCounted) {
  const onPlayCountedRef = useRef(onPlayCounted);
  useEffect(() => {
    onPlayCountedRef.current = onPlayCounted;
  }, [onPlayCounted]);
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const howlRef = useRef(null);
  const rafRef = useRef(null);
  const tracksByIdRef = useRef(new Map());
  const queueRef = useRef([]);
  const queueIndexRef = useRef(-1);
  const playIndexRef = useRef(null);
  const [registeredTracks, setRegisteredTracks] = useState([]);
  /** User-visible failure for the current load/play attempt (cleared on a new track or dismiss). */
  const [playbackError, setPlaybackError] = useState(null);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);
  useEffect(() => {
    queueIndexRef.current = queueIndex;
  }, [queueIndex]);

  const currentTrackId = queueIndex >= 0 && queueIndex < queue.length ? queue[queueIndex] : null;

  const stopRaf = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const unloadHowl = useCallback(() => {
    stopRaf();
    if (howlRef.current) {
      howlRef.current.stop();
      howlRef.current.unload();
      howlRef.current = null;
    }
  }, [stopRaf]);

  const startRaf = useCallback(() => {
    stopRaf();
    const loop = () => {
      const h = howlRef.current;
      if (!h || !h.playing()) return;
      setCurrentTime(h.seek() || 0);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, [stopRaf]);

  const registerTracks = useCallback((tracks) => {
    setRegisteredTracks(tracks);
    const m = new Map();
    tracks.forEach((t) => m.set(t.id, t));
    tracksByIdRef.current = m;
  }, []);

  const clearPlaybackError = useCallback(() => {
    setPlaybackError(null);
  }, []);

  const playIndex = useCallback(
    (qIds, index, shouldPlay = true) => {
      if (index < 0 || index >= qIds.length) return;
      const id = qIds[index];
      const meta = tracksByIdRef.current.get(id);

      const fail = (message) => {
        stopRaf();
        setIsPlaying(false);
        setDuration(0);
        setCurrentTime(0);
        if (howlRef.current) {
          try {
            howlRef.current.stop();
            howlRef.current.unload();
          } catch {
            /* ignore */
          }
          howlRef.current = null;
        }
        setPlaybackError(message);
      };

      setPlaybackError(null);

      if (!meta) {
        unloadHowl();
        fail("This track is not available in the current player queue.");
        setQueueIndex(index);
        queueIndexRef.current = index;
        return;
      }

      if (!meta.audioUrl) {
        unloadHowl();
        fail(meta.title ? `"${meta.title}": no audio file URL for this track.` : "No audio URL for this track.");
        setQueueIndex(index);
        queueIndexRef.current = index;
        return;
      }

      unloadHowl();
      setQueueIndex(index);
      queueIndexRef.current = index;
      setCurrentTime(0);
      setDuration(0);

      const titleLabel = meta.title ? `"${meta.title}"` : "This track";

      const h = new Howl({
        src: [meta.audioUrl],
        html5: true,
        volume: 0.95,
        onload: () => {
          setDuration(h.duration() || 0);
        },
        onplay: () => {
          setIsPlaying(true);
          startRaf();
          void incrementPlayCount(id).then((did) => {
            if (did) onPlayCountedRef.current?.();
          });
        },
        onpause: () => {
          setIsPlaying(false);
          stopRaf();
        },
        onstop: () => {
          setIsPlaying(false);
          stopRaf();
        },
        onend: () => {
          setIsPlaying(false);
          stopRaf();
          setCurrentTime(0);
          const qi = queueIndexRef.current;
          const q = queueRef.current;
          const next = qi + 1;
          if (next < q.length) {
            playIndexRef.current?.(q, next, true);
          }
        },
        onloaderror: (_hid, err) => {
          fail(`${titleLabel}: could not load audio (${String(err)})`);
        },
        onplayerror: (_hid, err) => {
          fail(`${titleLabel}: playback failed (${String(err)})`);
        },
      });

      howlRef.current = h;
      if (shouldPlay) h.play();
    },
    [unloadHowl, startRaf, stopRaf]
  );

  useEffect(() => {
    playIndexRef.current = playIndex;
  }, [playIndex]);

  const setQueueFromTracks = useCallback(
    (tracks, startTrackIdOrOpts = null, maybeOpts = { autostart: true }) => {
      const startTrackId =
        typeof startTrackIdOrOpts === "string" || typeof startTrackIdOrOpts === "number"
          ? String(startTrackIdOrOpts)
          : null;
      const opts =
        startTrackIdOrOpts && typeof startTrackIdOrOpts === "object"
          ? startTrackIdOrOpts
          : maybeOpts;
      setPlaybackError(null);
      const ids = tracks.map((t) => t.id);
      queueRef.current = ids;
      setQueue(ids);
      registerTracks(tracks);
      const startIdxFromId = startTrackId ? ids.indexOf(startTrackId) : 0;
      const startIdxFromOpts =
        Number.isInteger(opts?.startIndex) && opts.startIndex >= 0 ? opts.startIndex : null;
      if (ids.length === 0) {
        unloadHowl();
        setQueueIndex(-1);
        queueIndexRef.current = -1;
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
        setPlaybackError(null);
        return;
      }
      const i =
        startIdxFromOpts != null
          ? Math.min(startIdxFromOpts, ids.length - 1)
          : startIdxFromId >= 0
            ? startIdxFromId
            : 0;
      if (opts?.autostart) {
        playIndex(ids, i, true);
      } else {
        unloadHowl();
        setQueueIndex(i);
        queueIndexRef.current = i;
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
      }
    },
    [registerTracks, unloadHowl, playIndex]
  );

  const playTrack = useCallback(
    (trackId) => {
      const q = queueRef.current;
      const idx = q.indexOf(trackId);
      if (idx >= 0) playIndex(q, idx, true);
    },
    [playIndex]
  );

  const togglePlay = useCallback(() => {
    const h = howlRef.current;
    if (h) {
      if (h.playing()) h.pause();
      else h.play();
      return;
    }
    const q = queueRef.current;
    const qi = queueIndexRef.current;
    if (q.length > 0 && qi >= 0) playIndex(q, qi, true);
  }, [playIndex]);

  const seekToFraction = useCallback(
    (fraction) => {
      const h = howlRef.current;
      if (!h || !duration) return;
      const clamped = Math.min(1, Math.max(0, fraction));
      h.seek(clamped * duration);
      setCurrentTime(clamped * duration);
    },
    [duration]
  );

  const seekToTime = useCallback(
    (seconds) => {
      const h = howlRef.current;
      if (!h || !duration) return;
      const t = Math.min(duration, Math.max(0, seconds));
      h.seek(t);
      setCurrentTime(t);
    },
    [duration]
  );

  const playNext = useCallback(() => {
    const q = queueRef.current;
    const qi = queueIndexRef.current;
    if (qi < 0 || qi >= q.length - 1) return;
    playIndex(q, qi + 1, true);
  }, [playIndex]);

  const playPrev = useCallback(() => {
    const h = howlRef.current;
    const q = queueRef.current;
    const qi = queueIndexRef.current;
    if (qi > 0) {
      const t = h?.seek() ?? 0;
      if (t > 3) {
        h?.seek(0);
        setCurrentTime(0);
        return;
      }
      playIndex(q, qi - 1, true);
    } else if (h) {
      h.seek(0);
      setCurrentTime(0);
    }
  }, [playIndex]);

  useEffect(() => () => unloadHowl(), [unloadHowl]);

  const currentTrack = useMemo(() => {
    if (!currentTrackId) return null;
    return registeredTracks.find((t) => t.id === currentTrackId) ?? null;
  }, [currentTrackId, registeredTracks]);

  return {
    queue,
    queueIndex,
    currentTrackId,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    playbackError,
    clearPlaybackError,
    registerTracks,
    setQueueFromTracks,
    playTrack,
    togglePlay,
    seekToFraction,
    seekToTime,
    playNext,
    playPrev,
    unloadHowl,
  };
}
