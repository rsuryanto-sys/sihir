import { NextResponse } from "next/server";
import { getTokenCookie } from "@/lib/authCookies";
import { createSpotifyDemoPlaylist } from "@/lib/musicExport";

export const runtime = "nodejs";

export async function POST() {
  try {
    const token = await getTokenCookie("spotify_token");

    if (!token?.accessToken) {
      return NextResponse.json({ error: "Spotify authentication required." }, { status: 401 });
    }

    const result = await createSpotifyDemoPlaylist(token.accessToken);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Spotify export failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
