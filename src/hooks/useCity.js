import { useCallback, useMemo, useState } from "react";
import { CITY_KEYS, createInitialCitiesState, getPlaceholderAudioUrl } from "../data/cities";

/** Ensures `key` is a valid hub city id, otherwise ATL. */
export function normalizeCityKey(key) {
  if (key != null && CITY_KEYS.includes(String(key).toUpperCase())) {
    return String(key).toUpperCase();
  }
  return "ATL";
}

export function useCity(initialKey = "ATL") {
  const [selectedCity, setSelectedCity] = useState(() => normalizeCityKey(initialKey));
  const [citiesState, setCitiesState] = useState(createInitialCitiesState);

  const setCity = useCallback((key) => {
    if (CITY_KEYS.includes(key)) setSelectedCity(key);
  }, []);

  /**
   * Optimistic local append: prepends track to the hub, adds artist if new (by name).
   * `submitted` comes from SubmitForm: id, title, artist, genre, duration, plays, isNew.
   */
  const addTrackToCity = useCallback((cityKey, submitted) => {
    const artName = String(submitted.artist ?? "").trim();
    const title = String(submitted.title ?? "").trim();
    if (!artName || !title) return;

    setCitiesState((prev) => {
      const hub = prev[cityKey];
      if (!hub) return prev;

      const existing = hub.artists.find((a) => a.name.toLowerCase() === artName.toLowerCase());
      let artistId;
      let artists = hub.artists;

      if (existing) {
        artistId = existing.id;
      } else {
        artistId = `${cityKey}-art-sub-${submitted.id}`;
        artists = [
          ...hub.artists,
          {
            id: artistId,
            name: artName,
            hood: hub.neighborhood ?? "Local",
            verified: false,
            bio: "Boarded on this line — LOCAL verification pending.",
          },
        ];
      }

      const newTrack = {
        id: `${cityKey}-tr-${submitted.id}`,
        cityKey,
        artistId,
        title,
        genre: String(submitted.genre ?? "").trim() || "Unsigned",
        plays: submitted.plays ?? "0",
        duration: submitted.duration ?? "?:??",
        audioUrl: getPlaceholderAudioUrl(Number(submitted.id) || 0),
        isNew: true,
      };

      return {
        ...prev,
        [cityKey]: {
          ...hub,
          artists,
          tracks: [newTrack, ...hub.tracks],
        },
      };
    });
  }, []);

  const cityData = useMemo(() => {
    const hub = citiesState[selectedCity];
    if (!hub) {
      return { city: null, tracks: [], artists: [] };
    }
    const { tracks, artists, ...city } = hub;
    return { city, tracks, artists };
  }, [citiesState, selectedCity]);

  return {
    selectedCity,
    setCity,
    cityData,
    cityKeys: CITY_KEYS,
    addTrackToCity,
  };
}
