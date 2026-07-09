import { NextRequest, NextResponse } from "next/server";
import { setTokenCookie } from "@/lib/authCookies";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

  if (!code) {
    return NextResponse.redirect(`${appUrl}/?exportError=youtube_auth_denied`);
  }

  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json({ error: "YouTube OAuth is not configured." }, { status: 500 });
  }

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri
    })
  });

  if (!response.ok) {
    return NextResponse.redirect(`${appUrl}/?exportError=youtube_token_failed`);
  }

  const data = await response.json();
  await setTokenCookie("youtube_token", {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_in ? Date.now() + data.expires_in * 1000 : undefined
  });

  return NextResponse.redirect(`${appUrl}/?exportReady=youtube`);
}
