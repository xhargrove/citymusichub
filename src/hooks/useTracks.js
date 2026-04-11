import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { formatPlaysDisplay } from "../utils/formatPlays";

function mapRow(t) {
  return {
    id: t.id,
    cityKey: t.city_id,
    artistId: t.artist_id,
    artistName: t.artist_name,
    title: t.title,
    genre: t.genre?.trim() ? t.genre : "Unsigned",
    duration: t.duration || "?:??",
    plays: formatPlaysDisplay(Number(t.plays) || 0),
    audioUrl: t.audio_url || null,
    isNew: Boolean(t.is_new),
  };
}

export function useTracks(cityId) {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const latestCityIdRef = useRef(cityId);
  useEffect(() => {
    latestCityIdRef.current = cityId;
  }, [cityId]);

  const fetchTracks = useCallback(async () => {
    await Promise.resolve();
    if (!cityId) {
      setTracks([]);
      setLoading(false);
      return;
    }
    const requestedCity = cityId;
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from("tracks")
      .select("*")
      .eq("city_id", cityId)
      .order("created_at", { ascending: false });

    if (requestedCity !== latestCityIdRef.current) return;

    if (fetchError) {
      setError(fetchError.message);
      setTracks([]);
    } else {
      setTracks((data ?? []).map(mapRow));
    }
    setLoading(false);
  }, [cityId]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      await fetchTracks();
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchTracks]);

  return { tracks, loading, error, refetch: fetchTracks };
}
