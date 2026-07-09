import { NextResponse } from "next/server";
import { getTokenCookie } from "@/lib/authCookies";
import { createYouTubeDemoPlaylist } from "@/lib/musicExport";

export const runtime = "nodejs";

export async function POST() {
  try {
    const token = await getTokenCookie("youtube_token");

    if (!token?.accessToken) {
      return NextResponse.json({ error: "YouTube authentication required." }, { status: 401 });
    }

    const result = await createYouTubeDemoPlaylist(token.accessToken);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "YouTube export failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
