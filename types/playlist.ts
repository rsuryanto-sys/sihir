export type VibeProfile = {
  scene: string;
  mood: string[];
  lighting: string;
  palette: string[];
  aesthetic: string;
  musicDirection: {
    genres: string[];
    tags: string[];
    era: string;
    popularity: string;
    lyricalThemes: string[];
  };
};

export type PlaylistTrack = {
  title: string;
  artist: string;
  album?: string;
  url?: string;
  reason: string;
};

export type PlaylistResponse = {
  title: string;
  subtitle: string;
  profile: VibeProfile;
  tracks: PlaylistTrack[];
  usingFallback: boolean;
};
