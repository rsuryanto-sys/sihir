export type DemoSong = {
  title: string;
  artist: string;
};

type SpotifyUser = {
  id: string;
};

type SpotifyPlaylist = {
  id: string;
  external_urls?: { spotify?: string };
};

type SpotifySearchTrack = {
  uri?: string;
};

type YouTubePlaylist = {
  id: string;
};

type YouTubeSearchItem = {
  id?: { videoId?: string };
};

export const demoSongs: DemoSong[] = [
  { title: "Sweet", artist: "Cigarettes After Sex" },
  { title: "Space Song", artist: "Beach House" },
  { title: "Japanese Denim", artist: "Daniel Caesar" },
  { title: "Myth", artist: "Beach House" },
  { title: "Pink + White", artist: "Frank Ocean" },
  { title: "Nothing", artist: "Bruno Major" },
  { title: "Garden Song", artist: "Phoebe Bridgers" },
  { title: "Show Me How", artist: "Men I Trust" },
  { title: "Moon Song", artist: "Phoebe Bridgers" },
  { title: "The Most Beautiful Thing", artist: "Bruno Major" },
  { title: "Apocalypse", artist: "Cigarettes After Sex" },
  { title: "Intro", artist: "The xx" }
];

async function readJsonResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${fallbackMessage}: ${response.status}${text ? ` ${text}` : ""}`);
  }

  return response.json() as Promise<T>;
}

export async function createSpotifyDemoPlaylist(accessToken: string) {
  const user = await readJsonResponse<SpotifyUser>(
    await fetch("https://api.spotify.com/v1/me", {
      headers: { Authorization: `Bearer ${accessToken}` }
    }),
    "Spotify profile request failed"
  );

  const uris: string[] = [];
  const skipped: DemoSong[] = [];

  for (const song of demoSongs) {
    const url = new URL("https://api.spotify.com/v1/search");
    url.searchParams.set("q", `track:${song.title} artist:${song.artist}`);
    url.searchParams.set("type", "track");
    url.searchParams.set("limit", "1");

    const data = await readJsonResponse<{ tracks?: { items?: SpotifySearchTrack[] } }>(
      await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } }),
      "Spotify track search failed"
    );
    const uri = data.tracks?.items?.[0]?.uri;

    if (uri) {
      uris.push(uri);
    } else {
      skipped.push(song);
    }
  }

  const playlist = await readJsonResponse<SpotifyPlaylist>(
    await fetch(`https://api.spotify.com/v1/users/${user.id}/playlists`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Sihir Demo Playlist",
        public: false,
        description: "Created by Sihir from demo songs."
      })
    }),
    "Spotify playlist creation failed"
  );

  if (uris.length) {
    await readJsonResponse<unknown>(
      await fetch(`https://api.spotify.com/v1/playlists/${playlist.id}/tracks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ uris })
      }),
      "Spotify track insert failed"
    );
  }

  return {
    url: playlist.external_urls?.spotify || `https://open.spotify.com/playlist/${playlist.id}`,
    addedCount: uris.length,
    skipped
  };
}

export async function createYouTubeDemoPlaylist(accessToken: string) {
  const playlist = await readJsonResponse<YouTubePlaylist>(
    await fetch("https://www.googleapis.com/youtube/v3/playlists?part=snippet,status", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        snippet: {
          title: "Sihir Demo Playlist",
          description: "Created by Sihir from demo songs."
        },
        status: { privacyStatus: "private" }
      })
    }),
    "YouTube playlist creation failed"
  );

  let addedCount = 0;
  const skipped: DemoSong[] = [];

  for (const song of demoSongs) {
    const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("maxResults", "1");
    searchUrl.searchParams.set("q", `${song.title} ${song.artist}`);

    const searchData = await readJsonResponse<{ items?: YouTubeSearchItem[] }>(
      await fetch(searchUrl, { headers: { Authorization: `Bearer ${accessToken}` } }),
      "YouTube video search failed"
    );
    const videoId = searchData.items?.[0]?.id?.videoId;

    if (!videoId) {
      skipped.push(song);
      continue;
    }

    await readJsonResponse<unknown>(
      await fetch("https://www.googleapis.com/youtube/v3/playlistItems?part=snippet", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          snippet: {
            playlistId: playlist.id,
            resourceId: {
              kind: "youtube#video",
              videoId
            }
          }
        })
      }),
      "YouTube playlist item insert failed"
    );
    addedCount += 1;
  }

  return {
    url: `https://www.youtube.com/playlist?list=${playlist.id}`,
    addedCount,
    skipped
  };
}
