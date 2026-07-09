import { playlistSystemPrompt, playlistUserPrompt } from "@/lib/playlistPrompt";
import type { PlaylistTrack, VibeProfile } from "@/types/playlist";

export type VisionAnalysis = {
  title: string;
  subtitle: string;
  profile: VibeProfile;
  tracks: PlaylistTrack[];
};

export async function analyzeImageVibe(imageDataUrl: string): Promise<VisionAnalysis | null> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: playlistSystemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: playlistUserPrompt },
            { type: "image_url", image_url: { url: imageDataUrl } }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed: ${response.status}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content;

  if (!raw) {
    throw new Error("OpenAI returned an empty analysis.");
  }

  return JSON.parse(raw) as VisionAnalysis;
}

export const fallbackAnalysis: VisionAnalysis = {
  title: "Soft Room Weather",
  subtitle: "A warm, slow-burning playlist for quiet corners, muted daylight, and the feeling of staying in a little longer.",
  profile: {
    scene: "A personal indoor scene with gentle light, soft surfaces, and a calm lived-in mood.",
    mood: ["cozy", "hazy", "introspective", "sun-warmed", "quietly romantic"],
    lighting: "soft window light with warm shadows",
    palette: ["cream", "dusty peach", "sage", "warm brown"],
    aesthetic: "analog bedroom postcard",
    musicDirection: {
      genres: ["bedroom pop", "dream pop", "soft indie", "alternative r&b", "warm folk"],
      tags: ["cozy", "hazy", "soft vocals", "golden hour", "indoor daydream"],
      era: "2010s to 2020s",
      popularity: "familiar with a few hidden-gem edges",
      lyricalThemes: ["small moments", "memory", "domestic quiet", "longing", "slow affection"]
    }
  },
  tracks: [
    { title: "Sweet", artist: "Cigarettes After Sex", reason: "Soft vocals and blurred romance match the cozy, hazy, soft vocals direction from the image." },
    { title: "Space Song", artist: "Beach House", reason: "Dream-pop haze gives the photo a floating, late-afternoon glow." },
    { title: "Japanese Denim", artist: "Daniel Caesar", reason: "Warm alternative R&B keeps the playlist intimate and close-up." },
    { title: "Myth", artist: "Beach House", reason: "A cinematic texture for soft light, memory, and slow movement." },
    { title: "Pink + White", artist: "Frank Ocean", reason: "Sun-washed production connects with the warmer color palette." },
    { title: "Nothing", artist: "Bruno Major", reason: "A domestic, low-stakes love song for calm indoor scenes." },
    { title: "Garden Song", artist: "Phoebe Bridgers", reason: "Folk-adjacent storytelling adds quiet detail without breaking the mood." },
    { title: "Show Me How", artist: "Men I Trust", reason: "Gentle bass and soft vocals fit the cozy, hazy metadata tags." },
    { title: "Moon Song", artist: "Phoebe Bridgers", reason: "A tender lyrical center for introspective, private surroundings." }
  ]
};
