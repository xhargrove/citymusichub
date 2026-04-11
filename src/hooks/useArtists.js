import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { formatPlaysDisplay } from "../utils/formatPlays";

function mapProfile(p, followerCount = 0) {
  const trackRows = Array.isArray(p.tracks) ? p.tracks : [];
  const trackCount = trackRows.length;
  const playsSum = trackRows.reduce((sum, t) => sum + (Number(t.plays) || 0), 0);
  const genre = p.genre?.trim() ? p.genre : "Local";
  const name = String(p.artist_name ?? "").trim() || "Artist";
  const av = p.avatar?.trim();
  const initials = av || (name.length >= 2 ? name.slice(0, 2).toUpperCase() : name.toUpperCase());

  return {
    id: p.id,
    name,
    genre,
    avatar: initials,
    verified: Boolean(p.verified),
    hood: genre,
    bio: `${trackCount} track${trackCount === 1 ? "" : "s"} on this line · ${formatPlaysDisplay(playsSum)} total plays`,
    trackCount,
    tracks: trackCount,
    plays: playsSum,
    followers: followerCount,
  };
}

export function useArtists(cityId) {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const latestCityIdRef = useRef(cityId);
  useEffect(() => {
    latestCityIdRef.current = cityId;
  }, [cityId]);

  const fetchArtists = useCallback(async () => {
    await Promise.resolve();
    if (!cityId) {
      setArtists([]);
      setLoading(false);
      return;
    }
    const requestedCity = cityId;
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select(
        `
        id,
        artist_name,
        genre,
        avatar,
        verified,
        city_id,
        tracks ( plays )
      `
      )
      .eq("city_id", cityId)
      .eq("role", "artist");

    if (requestedCity !== latestCityIdRef.current) return;

    if (error) {
      console.error("[useArtists]", error.message);
      setArtists([]);
      setLoading(false);
      return;
    }

    const profiles = data ?? [];
    const withFollowers = await Promise.all(
      profiles.map(async (p) => {
        const { data: fc, error: rpcErr } = await supabase.rpc("get_follower_count", {
          artist_uuid: p.id,
        });
        const n = rpcErr ? 0 : Number(fc ?? 0);
        return mapProfile(p, n);
      })
    );

    if (requestedCity !== latestCityIdRef.current) return;

    setArtists(withFollowers);
    setLoading(false);
  }, [cityId]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      await fetchArtists();
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchArtists]);

  return { artists, loading, refetch: fetchArtists };
}
