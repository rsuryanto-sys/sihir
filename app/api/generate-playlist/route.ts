import { NextResponse } from "next/server";
import { analyzeImageVibe, fallbackAnalysis } from "@/lib/openai";
import type { PlaylistTrack } from "@/types/playlist";
import type { PlaylistResponse } from "@/types/playlist";

export const runtime = "nodejs";

function getNineTracks(tracks: PlaylistTrack[]) {
  const normalized = tracks.slice(0, 9);

  for (const fallbackTrack of fallbackAnalysis.tracks) {
    if (normalized.length >= 9) {
      break;
    }

    const exists = normalized.some(
      (track) => track.title === fallbackTrack.title && track.artist === fallbackTrack.artist
    );

    if (!exists) {
      normalized.push(fallbackTrack);
    }
  }

  return normalized;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }

    const bytes = Buffer.from(await image.arrayBuffer());
    const imageDataUrl = `data:${image.type};base64,${bytes.toString("base64")}`;
    const analysis = (await analyzeImageVibe(imageDataUrl)) || fallbackAnalysis;

    const response: PlaylistResponse = {
      title: analysis.title,
      subtitle: analysis.subtitle,
      profile: analysis.profile,
      tracks: getNineTracks(analysis.tracks),
      usingFallback: !process.env.OPENAI_API_KEY
    };

    return NextResponse.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to generate playlist.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
