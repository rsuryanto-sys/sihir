export const playlistSystemPrompt = `You are Sihir, an expert music metadata curator. Analyze a user's environment photo and convert the visual vibe into a playlist strategy. Do not claim to hear audio. Favor metadata: genres, artist tags, era, popularity, lyrical themes, cultural associations, and listening context. Return strict JSON only.`;

export const playlistUserPrompt = `Analyze this image as a music metadata brief. Return JSON with this exact shape. The tracks array must contain exactly 9 songs:
{
  "title": "short evocative playlist title",
  "subtitle": "one sentence playlist concept",
  "profile": {
    "scene": "concise scene description",
    "mood": ["3-6 mood tags"],
    "lighting": "lighting description",
    "palette": ["3-5 color words"],
    "aesthetic": "visual aesthetic label",
    "musicDirection": {
      "genres": ["4-7 searchable music genres"],
      "tags": ["5-8 music discovery tags"],
      "era": "preferred era range",
      "popularity": "mainstream/medium/obscure preference",
      "lyricalThemes": ["3-6 lyrical themes"]
    }
  },
  "tracks": [
    {
      "title": "song title",
      "artist": "artist name",
      "album": "album name if known",
      "reason": "one sentence explaining why it matches the image"
    }
  ]
}`;
