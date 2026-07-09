"use client";

import { ChangeEvent, useEffect, useState } from "react";
import type { PlaylistResponse } from "@/types/playlist";

type ExportProvider = "spotify" | "youtube";

export default function Home() {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<PlaylistResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState<ExportProvider | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  useEffect(() => {
    setExportMessage(null);
    setExportUrl(null);
  }, [playlist]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ready = params.get("exportReady");
    const exportError = params.get("exportError");

    if (ready === "spotify") {
      setExportMessage("Spotify connected. Click Export to Spotify to create the demo playlist.");
    }

    if (ready === "youtube") {
      setExportMessage("YouTube connected. Click Export to YouTube Music to create the demo playlist.");
    }

    if (exportError) {
      setExportMessage("Music account connection failed. Try connecting again.");
    }
  }, []);

  function buildPlaylistText() {
    if (!playlist) {
      return "";
    }

    const tracks = playlist.tracks
      .map((track, index) => `${index + 1}. ${track.title} - ${track.artist}${track.album ? ` (${track.album})` : ""}`)
      .join("\n");

    return `${playlist.title}\n${playlist.subtitle}\n\n${tracks}`;
  }

  function downloadPlaylist() {
    if (!playlist) {
      return;
    }

    const blob = new Blob([buildPlaylistText()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${playlist.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "sihir-playlist"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setExportMessage("Downloaded a text version of the playlist.");
    setExportUrl(null);
  }

  async function exportDemoPlaylist(provider: ExportProvider) {
    if (!playlist) {
      return;
    }

    if (provider === "spotify") {
      setExportMessage("Spotify export is coming soon.");
      setExportUrl(null);
      return;
    }

    setExporting(provider);
    setExportMessage("Exporting demo songs to YouTube Music...");
    setExportUrl(null);

    try {
      const response = await fetch(`/api/export/${provider}`, { method: "POST" });

      if (response.status === 401) {
        window.location.href = `/api/auth/${provider}/start`;
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Export failed.");
      }

      setExportUrl(data.url);
      setExportMessage(`Created YouTube Music demo playlist with ${data.addedCount} songs${data.skipped?.length ? ` (${data.skipped.length} skipped)` : ""}.`);
    } catch (caughtError) {
      setExportMessage(caughtError instanceof Error ? caughtError.message : "Export failed.");
    } finally {
      setExporting(null);
    }
  }

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPlaylist(null);
    setExportMessage(null);
    setError(null);
  }

  async function generatePlaylist() {
    if (!photoFile) {
      setError("Capture or upload an image first.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", photoFile);

    try {
      const response = await fetch("/api/generate-playlist", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Playlist generation failed.");
      }

      setPlaylist(data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Playlist generation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <section className="hero">
        <div className="logo-lockup" aria-label="Sihir">
          <span className="logo-symbol" aria-hidden="true" />
          <div className="logo-word">Sihir</div>
          <div className="logo-marquee" aria-label="Turn atmosphere into music">
            <div className="logo-marquee-track">
              <span>turn atmosphere into music · photo to playlist · mood into metadata · surroundings become sound · visual vibes, queued ·</span>
              <span aria-hidden="true">turn atmosphere into music · photo to playlist · mood into metadata · surroundings become sound · visual vibes, queued ·</span>
            </div>
          </div>
        </div>
        <p className="eyebrow">Photo to playlist</p>
        <h1>Let your surroundings shape the queue.</h1>
        <p className="lede">
          Sihir reads the colors, light, setting, and atmosphere around you, then turns that visual mood into a music metadata profile.
        </p>
      </section>

      <section className="flow" aria-label="How Sihir works">
        <article className="flow-card">
          <span>01</span>
          <h2>Capture the room</h2>
          <p>Take a photo with your camera or upload an image that has a clear mood.</p>
        </article>
        <article className="flow-card">
          <span>02</span>
          <h2>Read the vibe</h2>
          <p>Sihir identifies scene, palette, lighting, texture, weather, and emotional tone.</p>
        </article>
        <article className="flow-card">
          <span>03</span>
          <h2>Map to music</h2>
          <p>The image becomes genres, tags, eras, popularity range, and lyrical themes.</p>
        </article>
        <article className="flow-card">
          <span>04</span>
          <h2>Receive a mix</h2>
          <p>Sihir returns tracks that feel like the image you shared.</p>
        </article>
      </section>

      <section className="studio">
        <div className="camera-card">
          <div className="section-heading">
            <p className="eyebrow">The lens</p>
            <h2>Show Sihir your surroundings.</h2>
          </div>
          <div className="viewfinder">
            {photoPreview ? (
              <img src={photoPreview} alt="Selected vibe reference" />
            ) : (
              <div className="empty-frame">
                <span>Point the lens at a room, street, sky, desk, car, or any place with a feeling.</span>
              </div>
            )}
          </div>

          <div className="controls">
            <label className="button secondary file-button">
              Take Photo
              <input type="file" accept="image/*" capture="environment" onChange={handleUpload} />
            </label>
            <label className="button secondary file-button">
              Upload Photo
              <input type="file" accept="image/*" onChange={handleUpload} />
            </label>
            <button onClick={generatePlaylist} className="button primary" disabled={!photoFile || loading}>
              {loading ? "Reading the room..." : "Make my playlist"}
            </button>
          </div>

          <p className="camera-hint">Take a new photo or upload one from your gallery. Sihir works best with scenes that have strong light, color, or atmosphere.</p>

          {error ? <p className="error">{error}</p> : null}
        </div>
      </section>

      {playlist ? (
        <section className="results">
          <div className="playlist-cover">
            <div className="cover-orb" />
            <p className="eyebrow">Sihir found</p>
            <h2>{playlist.title}</h2>
            <p>{playlist.subtitle}</p>
          </div>

          <div className="playlist-header">
            {playlist.usingFallback ? <span className="fallback-pill">Demo fallback</span> : null}
          </div>

          <div className="tracks">
            {playlist.tracks.map((track, index) => (
              <article className="track" key={`${track.title}-${track.artist}`}>
                <span className="track-art">{String(index + 1).padStart(2, "0")}</span>
                <div className="track-content">
                  <h3>{track.url ? <a href={track.url} target="_blank" rel="noreferrer">{track.title}</a> : track.title}</h3>
                  <p>{track.artist}{track.album ? ` · ${track.album}` : ""}</p>
                  <small className="track-reason">{track.reason}</small>
                </div>
              </article>
            ))}
          </div>

          <div className="export-card">
            <div>
              <p className="panel-kicker">Export playlist</p>
              <h3>{playlist.title}</h3>
              <p>{playlist.subtitle}</p>
            </div>
            <div className="export-actions">
              <button className="button primary" onClick={() => exportDemoPlaylist("spotify")} disabled={Boolean(exporting)}>
                {exporting === "spotify" ? "Exporting Spotify..." : "Export to Spotify"}
              </button>
              <button className="button secondary" onClick={() => exportDemoPlaylist("youtube")} disabled={Boolean(exporting)}>
                {exporting === "youtube" ? "Exporting YouTube..." : "Export to YouTube Music"}
              </button>
              <button className="button secondary" onClick={downloadPlaylist} disabled={Boolean(exporting)}>Download .txt</button>
            </div>
            {exportMessage ? <p className="export-message">{exportMessage}</p> : null}
            {exportUrl ? <a className="export-link" href={exportUrl} target="_blank" rel="noreferrer">Open created playlist</a> : null}
          </div>
        </section>
      ) : null}
    </main>
  );
}
