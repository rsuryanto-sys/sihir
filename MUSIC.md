Spotify Playlist Creation
1. 
Authenticate user with Spotify OAuth.
Required scopes:
playlist-modify-public playlist-modify-private
2. 
Get the user profile to obtain userId.
GET https://api.spotify.com/v1/me
Authorization: Bearer ACCESS_TOKEN
3. 
Search each song and collect Spotify track URIs.
GET https://api.spotify.com/v1/search?q=track%3ASong%20artist%3AArtist&type=track&limit=1
Authorization: Bearer ACCESS_TOKEN
Track URI format:
spotify:track:TRACK_ID
4. 
Create the playlist.
POST https://api.spotify.com/v1/users/{userId}/playlists
Authorization: Bearer ACCESS_TOKEN
Content-Type: application/json
{
  "name": "My Playlist",
  "public": true,
  "description": "Created by My App"
}
5. 
Add tracks to the playlist.
POST https://api.spotify.com/v1/playlists/{playlistId}/tracks
Authorization: Bearer ACCESS_TOKEN
Content-Type: application/json
{
  "uris": [
    "spotify:track:abc123",
    "spotify:track:def456"
  ]
}
YouTube Music / YouTube Playlist Creation
YouTube Music does not have a separate public playlist API here. Use the YouTube Data API v3. The playlist will appear as a YouTube playlist and may also be visible in YouTube Music depending on content.
1. 
Authenticate user with Google OAuth.
Required scope:
https://www.googleapis.com/auth/youtube.force-ssl
2. 
Create the playlist.
POST https://www.googleapis.com/youtube/v3/playlists?part=snippet,status
Authorization: Bearer ACCESS_TOKEN
Content-Type: application/json
{
  "snippet": {
    "title": "My Playlist",
    "description": "Created by My App"
  },
  "status": {
    "privacyStatus": "public"
  }
}
Valid privacyStatus values:
public
private
unlisted
3. 
Add videos to the playlist one at a time.
POST https://www.googleapis.com/youtube/v3/playlistItems?part=snippet
Authorization: Bearer ACCESS_TOKEN
Content-Type: application/json
{
  "snippet": {
    "playlistId": "PLAYLIST_ID",
    "resourceId": {
      "kind": "youtube#video",
      "videoId": "YOUTUBE_VIDEO_ID"
    }
  }
}
Implementation Pattern
Use your own backend route as a proxy so provider tokens stay server-side.
Frontend sends:
{
  "playlistName": "My Playlist",
  "songs": [
    {
      "title": "Song Title",
      "artist": "Artist Name",
      "videoId": "YouTubeVideoId"
    }
  ],
  "privacy": "public"
}
Backend does:
Spotify:
songs -> search Spotify -> collect track URIs -> create playlist -> add URIs
YouTube:
songs -> collect videoIds -> create playlist -> insert videos one by one
Core difference:
Spotify adds tracks using spotify:track URIs.
YouTube adds videos using YouTube video IDs.