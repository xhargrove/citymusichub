import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

/**
 * @param {string | undefined} currentUserId — profiles.id for the signed-in user
 * @param {string} cityId — active hub city (follow rows are scoped by city_id)
 * @param {{ onFollowChange?: () => void }} [options] — e.g. refetch artists for updated follower counts
 */
export function useFollows(currentUserId, cityId, options = {}) {
  const { onFollowChange } = options;
  const onFollowChangeRef = useRef(onFollowChange);
  useEffect(() => {
    onFollowChangeRef.current = onFollowChange;
  }, [onFollowChange]);

  const [following, setFollowing] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const latestCityRef = useRef(cityId);
  useEffect(() => {
    latestCityRef.current = cityId;
  }, [cityId]);

  const fetchFollowing = useCallback(async () => {
    await Promise.resolve();
    if (!currentUserId || !cityId) {
      setFollowing(new Set());
      setLoading(false);
      return;
    }
    const requestedCity = cityId;
    setLoading(true);

    const { data, error } = await supabase
      .from("follows")
      .select("artist_id")
      .eq("follower_id", currentUserId)
      .eq("city_id", cityId);

    if (requestedCity !== latestCityRef.current) return;

    if (error) {
      console.error("[useFollows]", error.message);
      setFollowing(new Set());
    } else {
      setFollowing(new Set((data ?? []).map((f) => f.artist_id)));
    }
    setLoading(false);
  }, [currentUserId, cityId]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      await fetchFollowing();
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchFollowing]);

  const follow = useCallback(
    async (artistId) => {
      if (!currentUserId || !cityId || artistId === currentUserId) return;

      setFollowing((prev) => new Set([...prev, artistId]));

      const { error } = await supabase.from("follows").insert({
        follower_id: currentUserId,
        artist_id: artistId,
        city_id: cityId,
      });

      if (error) {
        console.warn("[useFollows] follow:", error.message);
        setFollowing((prev) => {
          const next = new Set(prev);
          next.delete(artistId);
          return next;
        });
        return;
      }
      onFollowChangeRef.current?.();
    },
    [currentUserId, cityId]
  );

  const unfollow = useCallback(
    async (artistId) => {
      if (!currentUserId || !cityId) return;

      setFollowing((prev) => {
        const next = new Set(prev);
        next.delete(artistId);
        return next;
      });

      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", currentUserId)
        .eq("artist_id", artistId)
        .eq("city_id", cityId);

      if (error) {
        console.warn("[useFollows] unfollow:", error.message);
        setFollowing((prev) => new Set([...prev, artistId]));
        return;
      }
      onFollowChangeRef.current?.();
    },
    [currentUserId, cityId]
  );

  const toggleFollow = useCallback(
    async (artistId) => {
      if (!currentUserId || artistId === currentUserId) return;
      if (following.has(artistId)) await unfollow(artistId);
      else await follow(artistId);
    },
    [currentUserId, following, follow, unfollow]
  );

  const isFollowing = useCallback((artistId) => following.has(artistId), [following]);

  return { following, loading, follow, unfollow, toggleFollow, isFollowing, refetch: fetchFollowing };
}
