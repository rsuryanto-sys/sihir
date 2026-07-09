import { NextRequest, NextResponse } from "next/server";
import { setTokenCookie } from "@/lib/authCookies";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

  if (!code) {
    return NextResponse.redirect(`${appUrl}/?exportError=spotify_auth_denied`);
  }

  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json({ error: "Spotify OAuth is not configured." }, { status: 500 });
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri
    })
  });

  if (!response.ok) {
    return NextResponse.redirect(`${appUrl}/?exportError=spotify_token_failed`);
  }

  const data = await response.json();
  await setTokenCookie("spotify_token", {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_in ? Date.now() + data.expires_in * 1000 : undefined
  });

  return NextResponse.redirect(`${appUrl}/?exportReady=spotify`);
}
