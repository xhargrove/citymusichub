/** Placeholder MP3s — rotate so each route has distinct boarding audio. */
const AUDIO = [
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
];

let audioIndex = 0;
function nextAudio() {
  const u = AUDIO[audioIndex % AUDIO.length];
  audioIndex += 1;
  return u;
}

export const CITY_KEYS = ["ATL", "CHI", "NYC", "LA", "HOU"];

export const CITIES = {
  ATL: {
    key: "ATL",
    name: "Atlanta",
    color: "#FF3B3B",
    accent: "#FFB800",
    line: "Red Line",
    neighborhood: "East Atlanta Village",
    genres: ["Trap soul", "Dirty South", "R&B"],
    ticker: "RED LINE — LOCAL ONLY — STOPS: LITTLE FIVE — WEST END — CASCADE",
  },
  CHI: {
    key: "CHI",
    name: "Chicago",
    color: "#003F91",
    accent: "#E8C84A",
    line: "Blue Line",
    neighborhood: "Logan Square",
    genres: ["Drill", "House", "Alt-R&B"],
    ticker: "BLUE LINE — LOCAL ONLY — STOPS: WICKER — HYDE PARK — PILSEN",
  },
  NYC: {
    key: "NYC",
    name: "New York",
    color: "#FF6B00",
    accent: "#00C2FF",
    line: "A Train",
    neighborhood: "Bed-Stuy",
    genres: ["Boom bap", "Jazz rap", "Club"],
    ticker: "A TRAIN — LOCAL ONLY — STOPS: HARLEM — LES — FLATBUSH",
  },
  LA: {
    key: "LA",
    name: "Los Angeles",
    color: "#7B2FFF",
    accent: "#FF9F1C",
    line: "Gold Line",
    neighborhood: "Leimert Park",
    genres: ["G-funk", "Beat scene", "Latin club"],
    ticker: "GOLD LINE — LOCAL ONLY — STOPS: ARTS DIST — INGLEWOOD — PASADENA",
  },
  HOU: {
    key: "HOU",
    name: "Houston",
    color: "#00A86B",
    accent: "#FF4FA3",
    line: "Purple Line",
    neighborhood: "Third Ward",
    genres: ["Chopped & screwed", "H-town bounce", "Trap"],
    ticker: "PURPLE LINE — LOCAL ONLY — STOPS: MO CITY — HEIGHTS — EADO",
  },
};

/** City-scoped mock artists — never duplicated across hubs. */
export const ARTISTS_BY_CITY = {
  ATL: [
    {
      id: "ATL-art-1",
      name: "MARTA Mirage",
      hood: "Decatur",
      verified: true,
      bio: "Red Line regular. Trap soul with MARTA midnight energy — local only, no transfers.",
    },
    {
      id: "ATL-art-2",
      name: "Peachtree Static",
      hood: "West End",
      verified: true,
      bio: "Boarded on the east side. Analog grit, 808s, and BeltLine walks after last train.",
    },
    {
      id: "ATL-art-3",
      name: "Five Points Echo",
      hood: "Little Five",
      verified: false,
      bio: "Indie duo routing through Cabbagetown basements. Working on LOCAL verification.",
    },
  ],
  CHI: [
    {
      id: "CHI-art-1",
      name: "Blue Line Bleu",
      hood: "Logan Square",
      verified: true,
      bio: "Drill-adjacent with house pockets — stays on the Blue, never switches to Loop hype.",
    },
    {
      id: "CHI-art-2",
      name: "L Platform",
      hood: "Pilsen",
      verified: true,
      bio: "Cumbia-influenced beats for late rides home from rehearsal — city-locked drops.",
    },
    {
      id: "CHI-art-3",
      name: "O'Hare Overture",
      hood: "Rogers Park",
      verified: false,
      bio: "Jazz trio recording live at intimate stops. Aiming for verified LOCAL status.",
    },
  ],
  NYC: [
    {
      id: "NYC-art-1",
      name: "A-Train Annex",
      hood: "Washington Heights",
      verified: true,
      bio: "Boom bap with subway tile reverb — express mindset, local route discipline.",
    },
    {
      id: "NYC-art-2",
      name: "Brooklyn Local",
      hood: "Bed-Stuy",
      verified: true,
      bio: "Club tracks for borough nights; never appears on out-of-city playlists.",
    },
    {
      id: "NYC-art-3",
      name: "Lex Ave Lull",
      hood: "Harlem",
      verified: false,
      bio: "Soul samples and swing. Pending LOCAL verification — still riding the line.",
    },
  ],
  LA: [
    {
      id: "LA-art-1",
      name: "Gold Line Ghost",
      hood: "Highland Park",
      verified: true,
      bio: "Beat scene veteran — Gold Line only, no Hollywood transfer fiction.",
    },
    {
      id: "LA-art-2",
      name: "Crenshaw Cadence",
      hood: "Leimert Park",
      verified: true,
      bio: "G-funk nods with modern low end. Stays south of the hill — local route honor code.",
    },
    {
      id: "LA-art-3",
      name: "Pasadena Pulse",
      hood: "Altadena",
      verified: false,
      bio: "Indie pop with Metro-adjacent storytelling. Working toward LOCAL badge.",
    },
  ],
  HOU: [
    {
      id: "HOU-art-1",
      name: "Screw Stop",
      hood: "Third Ward",
      verified: true,
      bio: "Chopped hooks for late-night METRO rides — Purple Line pride, no interstate cosplay.",
    },
    {
      id: "HOU-art-2",
      name: "Beltway Bloom",
      hood: "Mo City",
      verified: true,
      bio: "H-town bounce with Gulf humidity — city-locked, slab-adjacent, transfer-free.",
    },
    {
      id: "HOU-art-3",
      name: "East End Etude",
      hood: "Eado",
      verified: false,
      bio: "Jazz guitar over trap drums. LOCAL verification in progress.",
    },
  ],
};

function track(cityKey, id, artistId, title, genre, plays) {
  return {
    id: `${cityKey}-tr-${id}`,
    cityKey,
    artistId,
    title,
    genre,
    plays,
    audioUrl: nextAudio(),
  };
}

export const TRACKS_BY_CITY = {
  ATL: [
    track("ATL", 1, "ATL-art-1", "Last Train Decatur", "Trap soul", "12.4K"),
    track("ATL", 2, "ATL-art-1", "Connector (No Transfer)", "R&B", "890"),
    track("ATL", 3, "ATL-art-2", "BeltLine After Dark", "Dirty South", "5.1K"),
    track("ATL", 4, "ATL-art-2", "West End Signal", "Hip-hop", "2.2K"),
    track("ATL", 5, "ATL-art-3", "Five Points Freestyle", "Indie", "420"),
  ],
  CHI: [
    track("CHI", 1, "CHI-art-1", "O'Hare Anxiety", "Drill", "44K"),
    track("CHI", 2, "CHI-art-1", "Blue Hour", "House", "9.3K"),
    track("CHI", 3, "CHI-art-2", "18th Street Swing", "Latin club", "3.7K"),
    track("CHI", 4, "CHI-art-2", "Pilsen Platform", "Alt", "1.1K"),
    track("CHI", 5, "CHI-art-3", "Rogers Park Night", "Jazz", "612"),
  ],
  NYC: [
    track("NYC", 1, "NYC-art-1", "Express Disqualified", "Boom bap", "128K"),
    track("NYC", 2, "NYC-art-1", "A Train Amen", "Jazz rap", "22K"),
    track("NYC", 3, "NYC-art-2", "Bed-Stuy Local", "Club", "67K"),
    track("NYC", 4, "NYC-art-2", "Atlantic Ave", "Hip-hop", "15K"),
    track("NYC", 5, "NYC-art-3", "Lexington Lullaby", "Soul", "4.4K"),
  ],
  LA: [
    track("LA", 1, "LA-art-1", "Highland Park Loop", "Beat scene", "8.9K"),
    track("LA", 2, "LA-art-1", "Gold Line Only", "Electronic", "3.3K"),
    track("LA", 3, "LA-art-2", "Crenshaw Cruise", "G-funk", "19K"),
    track("LA", 4, "LA-art-2", "Leimert Late", "R&B", "6.6K"),
    track("LA", 5, "LA-art-3", "Altadena Altitude", "Indie pop", "990"),
  ],
  HOU: [
    track("HOU", 1, "HOU-art-1", "Purple Line Patience", "Chopped & screwed", "31K"),
    track("HOU", 2, "HOU-art-1", "Third Ward Wait", "Trap", "11K"),
    track("HOU", 3, "HOU-art-2", "Beltway Bloom", "H-town bounce", "7.2K"),
    track("HOU", 4, "HOU-art-2", "Mo City Mosaic", "Southern rap", "2.9K"),
    track("HOU", 5, "HOU-art-3", "Eado Etude", "Jazz fusion", "1.4K"),
  ],
};

export function getCityData(cityKey) {
  const city = CITIES[cityKey];
  return {
    city,
    artists: ARTISTS_BY_CITY[cityKey] ?? [],
    tracks: TRACKS_BY_CITY[cityKey] ?? [],
  };
}

/** Fresh mutable hub state: metadata + shallow-copied tracks & artists per city. */
export function createInitialCitiesState() {
  const o = {};
  for (const k of CITY_KEYS) {
    o[k] = {
      ...CITIES[k],
      tracks: (TRACKS_BY_CITY[k] ?? []).map((t) => ({ ...t })),
      artists: (ARTISTS_BY_CITY[k] ?? []).map((a) => ({ ...a })),
    };
  }
  return o;
}

export function getPlaceholderAudioUrl(seed = 0) {
  return AUDIO[Math.abs(seed) % AUDIO.length];
}
