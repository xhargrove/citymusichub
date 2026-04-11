import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  /** Set only when the profiles query fails (network/RLS/etc.), not when the row is simply missing. */
  const [profileFetchError, setProfileFetchError] = useState(null);
  const [repairingProfile, setRepairingProfile] = useState(false);

  const fetchProfile = useCallback(async (userId) => {
    setLoading(true);
    setProfileFetchError(null);
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    if (error) {
      console.error("[useAuth] profiles fetch:", error.message);
      setProfileFetchError(error.message);
      setProfile(null);
    } else {
      setProfile(data ?? null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setProfileFetchError(null);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (event === "TOKEN_REFRESHED") return;
      if (event === "INITIAL_SESSION") return;

      setUser(session?.user ?? null);
      if (!session?.user) {
        setProfile(null);
        setProfileFetchError(null);
        setLoading(false);
        return;
      }
      fetchProfile(session.user.id);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const refetchProfile = useCallback(() => {
    if (user?.id) fetchProfile(user.id);
  }, [user, fetchProfile]);

  const canRepairProfileFromMetadata = useMemo(() => {
    const m = user?.user_metadata;
    const city = m?.city_id;
    const name = typeof m?.artist_name === "string" ? m.artist_name.trim() : "";
    return Boolean(city && name);
  }, [user]);

  const repairProfileFromMetadata = useCallback(async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const u = sessionData?.session?.user;
    if (!u?.id) return { error: new Error("Not signed in") };

    const m = u.user_metadata || {};
    const city_id = m.city_id;
    const artist_name = typeof m.artist_name === "string" ? m.artist_name.trim() : "";
    if (!city_id || !artist_name) {
      return { error: new Error("Signup metadata is missing city or artist name.") };
    }

    setRepairingProfile(true);
    const { error } = await supabase.from("profiles").insert({
      id: u.id,
      city_id: String(city_id),
      artist_name,
      genre: typeof m.genre === "string" ? m.genre : null,
      avatar: typeof m.avatar === "string" ? m.avatar : null,
      role: typeof m.role === "string" ? m.role : "artist",
    });

    if (error) {
      if (error.code === "23505") {
        await fetchProfile(u.id);
        setRepairingProfile(false);
        return { error: null };
      }
      console.error("[useAuth] profile repair insert:", error.message);
      setRepairingProfile(false);
      return { error };
    }

    await fetchProfile(u.id);
    setRepairingProfile(false);
    return { error: null };
  }, [fetchProfile]);

  async function signUp({ email, password, artistName, genre, cityId }) {
    const trimmed = String(artistName ?? "").trim();
    const avatar = trimmed
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          city_id: cityId,
          artist_name: trimmed,
          genre: genre ?? "",
          avatar: avatar || "?",
          role: "artist",
        },
      },
    });
    return { error };
  }

  async function signIn({ email, password }) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return {
    user,
    profile,
    loading,
    profileFetchError,
    refetchProfile,
    canRepairProfileFromMetadata,
    repairingProfile,
    repairProfileFromMetadata,
    signUp,
    signIn,
    signOut,
  };
}
