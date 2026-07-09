import type { PlaylistTrack } from "@/types/playlist";

type SpotifyTrack = {
  name: string;
  external_urls?: { spotify?: string };
  album?: { name?: string };
  artists?: { name: string }[];
};

async function getSpotifyToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return null;
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({ grant_type: "client_credentials" })
  });

  if (!response.ok) {
    throw new Error(`Spotify auth failed: ${response.status}`);
  }

  const data = await response.json();
  return data.access_token as string;
}

export async function searchSpotifyTracks(queries: string[], vibeTags: string[]): Promise<PlaylistTrack[] | null> {
  const token = await getSpotifyToken();

  if (!token) {
    return null;
  }

  const seen = new Set<string>();
  const tracks: PlaylistTrack[] = [];

  for (const query of queries.slice(0, 6)) {
    const url = new URL("https://api.spotify.com/v1/search");
    url.searchParams.set("q", query);
    url.searchParams.set("type", "track");
    url.searchParams.set("limit", "5");
    url.searchParams.set("market", "US");

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error(`Spotify search failed: ${response.status}`);
    }

    const data = await response.json();
    const items = (data.tracks?.items || []) as SpotifyTrack[];

    for (const item of items) {
      const artist = item.artists?.map((entry) => entry.name).join(", ") || "Unknown artist";
      const key = `${item.name}-${artist}`;

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      tracks.push({
        title: item.name,
        artist,
        album: item.album?.name,
        url: item.external_urls?.spotify,
        reason: `Matches the ${vibeTags.slice(0, 3).join(", ")} direction from the image.`
      });

      if (tracks.length >= 18) {
        return tracks;
      }
    }
  }

  return tracks;
}

export function fallbackTracks(vibeTags: string[]): PlaylistTrack[] {
  const vibe = vibeTags.slice(0, 3).join(", ") || "the image vibe";

  return [
    { title: "Sweet", artist: "Cigarettes After Sex", reason: `Soft vocals and blurred romance match the ${vibe} read.` },
    { title: "Space Song", artist: "Beach House", reason: "Dream-pop haze gives the photo a floating, late-afternoon glow." },
    { title: "Japanese Denim", artist: "Daniel Caesar", reason: "Warm alternative R&B keeps the playlist intimate and close-up." },
    { title: "Myth", artist: "Beach House", reason: "A cinematic texture for soft light, memory, and slow movement." },
    { title: "Pink + White", artist: "Frank Ocean", reason: "Sun-washed production connects with the warmer color palette." },
    { title: "Nothing", artist: "Bruno Major", reason: "A domestic, low-stakes love song for calm indoor scenes." },
    { title: "Garden Song", artist: "Phoebe Bridgers", reason: "Folk-adjacent storytelling adds quiet detail without breaking the mood." },
    { title: "Show Me How", artist: "Men I Trust", reason: "Gentle bass and soft vocals fit the cozy, hazy metadata tags." },
    { title: "Moon Song", artist: "Phoebe Bridgers", reason: "A tender lyrical center for introspective, private surroundings." },
    { title: "The Most Beautiful Thing", artist: "Bruno Major", reason: "Warm instrumentation keeps the playlist comfortable and human." },
    { title: "Apocalypse", artist: "Cigarettes After Sex", reason: "Slow-motion atmosphere gives the output a cinematic ending stretch." },
    { title: "Intro", artist: "The xx", reason: "Minimal, spacious production works as a breath between vocal tracks." }
  ];
}
