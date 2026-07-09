# Sihir

Sihir is a web prototype that turns a device camera capture or uploaded environment photo into a music playlist concept using visual vibe analysis and music metadata.

## Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example`:

```env
OPENAI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000

SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REDIRECT_URI=http://localhost:3000/api/auth/spotify/callback

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/youtube/callback

AUTH_COOKIE_SECRET=
OPENAI_MODEL=gpt-4o-mini
```

`AUTH_COOKIE_SECRET` must be at least 32 bytes. OAuth access tokens are stored in encrypted HTTP-only cookies for the prototype.

Run the prototype:

```bash
npm run dev
```

Open `http://localhost:3000`.

## API Flow

`POST /api/generate-playlist` accepts an image file as multipart form data.

The server route:

1. Converts the image to a base64 data URL.
2. Sends it to the OpenAI vision model for scene, palette, lighting, mood, and music metadata extraction.
3. Converts the profile into Spotify search queries.
4. Uses Spotify client credentials to search track metadata.
5. Returns playlist title, explanation, vibe profile, tags, and track candidates.

If credentials are missing, the app returns fallback demo analysis and tracks so the UI remains testable.

## Export Flow

The app exposes three export actions: Spotify, YouTube Music, and `.txt` download.

Spotify and YouTube exports currently create playlists from fixed demo songs for testing. If a provider token is missing, the app redirects through OAuth, stores the returned token in an encrypted HTTP-only cookie, and returns to the app so the export can be retried.
