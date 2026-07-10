// ============================================================================
// Google Business Profile API – Local Post Publishing Service
// Publishes "Offer" and "Update" type local posts with user-uploaded media.
// ============================================================================

const GBP_API_BASE = "https://mybusiness.googleapis.com/v4";
const OAUTH_BASE = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface GoogleLocalPostParams {
  accessToken: string;
  locationName: string; // e.g. "accounts/{accountId}/locations/{locationId}"
  summary: string; // Post text (1500 char max)
  callToAction?: {
    actionType:
      | "BOOK"
      | "ORDER"
      | "SHOP"
      | "LEARN_MORE"
      | "SIGN_UP"
      | "CALL";
    url?: string;
  };
  mediaUrl?: string; // User-uploaded image URL
  offer?: {
    couponCode?: string;
    redeemOnlineUrl?: string;
    termsConditions?: string;
  };
  eventSchedule?: {
    startDate: GoogleDate;
    startTime?: GoogleTime;
    endDate: GoogleDate;
    endTime?: GoogleTime;
  };
  topicType?: "STANDARD" | "EVENT" | "OFFER";
}

interface GoogleDate {
  year: number;
  month: number;
  day: number;
}

interface GoogleTime {
  hours: number;
  minutes: number;
  seconds?: number;
}

interface GooglePostResponse {
  name: string;
  state: string;
  topicType: string;
  createTime: string;
  updateTime: string;
}

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
  token_type: string;
}

interface GoogleAccountsResponse {
  accounts: { name: string; accountName: string; type: string }[];
}

interface GoogleLocationsResponse {
  locations: {
    name: string;
    locationName: string;
    primaryPhone?: string;
    address?: { addressLines: string[] };
  }[];
}

// ─── OAuth ──────────────────────────────────────────────────────────────────

/**
 * Build the Google OAuth2 authorization URL for Business Profile access.
 */
export function getGoogleAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`,
    response_type: "code",
    scope: [
      "https://www.googleapis.com/auth/business.manage",
      "openid",
      "email",
      "profile",
    ].join(" "),
    access_type: "offline",
    prompt: "consent",
    state,
  });

  return `${OAUTH_BASE}?${params.toString()}`;
}

/**
 * Exchange the authorization code for access + refresh tokens.
 */
export async function exchangeGoogleCode(code: string): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}> {
  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });

  const data = (await res.json()) as GoogleTokenResponse;

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || "",
    expiresIn: data.expires_in,
  };
}

/**
 * Refresh an expired access token using the stored refresh token.
 */
export async function refreshGoogleToken(refreshToken: string): Promise<{
  accessToken: string;
  expiresIn: number;
}> {
  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      grant_type: "refresh_token",
    }),
  });

  const data = (await res.json()) as GoogleTokenResponse;

  return {
    accessToken: data.access_token,
    expiresIn: data.expires_in,
  };
}

/**
 * List GBP accounts and their locations for the authenticated user.
 */
export async function getBusinessLocations(accessToken: string): Promise<
  { locationName: string; displayName: string; address?: string }[]
> {
  // Step 1: Get accounts
  const accountsRes = await fetch(`${GBP_API_BASE}/accounts`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const accountsData = (await accountsRes.json()) as GoogleAccountsResponse;

  if (!accountsData.accounts?.length) {
    throw new Error("No Google Business Profile accounts found.");
  }

  // Step 2: Get locations for each account
  const locations: { locationName: string; displayName: string; address?: string }[] = [];

  for (const account of accountsData.accounts) {
    const locRes = await fetch(`${GBP_API_BASE}/${account.name}/locations`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const locData = (await locRes.json()) as GoogleLocationsResponse;

    if (locData.locations) {
      for (const loc of locData.locations) {
        locations.push({
          locationName: loc.name,
          displayName: loc.locationName,
          address: loc.address?.addressLines?.join(", "),
        });
      }
    }
  }

  return locations;
}

// ─── Publishing ─────────────────────────────────────────────────────────────

/**
 * Create a Local Post (Offer or Update) on a Google Business Profile location.
 */
export async function publishLocalPost(
  params: GoogleLocalPostParams
): Promise<string> {
  const { accessToken, locationName, summary, callToAction, mediaUrl, offer, eventSchedule, topicType } = params;

  // Build the post body per GBP API spec
  const postBody: Record<string, unknown> = {
    languageCode: "en",
    summary,
    topicType: topicType || "STANDARD",
  };

  // Attach user-uploaded media (original only)
  if (mediaUrl) {
    postBody.media = [
      {
        mediaFormat: "PHOTO",
        sourceUrl: mediaUrl,
      },
    ];
  }

  // Call-to-action button
  if (callToAction) {
    postBody.callToAction = callToAction;
  }

  // Offer-specific fields
  if (topicType === "OFFER" && offer) {
    postBody.offer = offer;
  }

  // Event schedule
  if (topicType === "EVENT" && eventSchedule) {
    postBody.event = { schedule: eventSchedule };
  }

  const res = await fetch(
    `${GBP_API_BASE}/${locationName}/localPosts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(postBody),
    }
  );

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`GBP publish failed (${res.status}): ${errBody}`);
  }

  const data = (await res.json()) as GooglePostResponse;
  return data.name; // The resource name of the created post
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Convert a JS Date to the GoogleDate format required by the API.
 */
export function toGoogleDate(date: Date): GoogleDate {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

/**
 * Convert a JS Date to the GoogleTime format required by the API.
 */
export function toGoogleTime(date: Date): GoogleTime {
  return {
    hours: date.getHours(),
    minutes: date.getMinutes(),
    seconds: date.getSeconds(),
  };
}
