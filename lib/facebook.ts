// ============================================================================
// Facebook Pages API – OAuth & Page Publishing
// ============================================================================

const GRAPH_API_BASE = "https://graph.facebook.com/v21.0";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface FacebookPublishParams {
  accessToken: string;
  pageId: string;
  message: string;
  imageUrl?: string;
  link?: string;
}

interface PageTokenResponse {
  data: { id: string; name: string; access_token: string; category: string }[];
}

// ─── OAuth ──────────────────────────────────────────────────────────────────

/**
 * Build the Facebook OAuth authorization URL for Pages management.
 */
export function getFacebookAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/facebook/callback`,
    scope: [
      "pages_show_list",
      "pages_read_engagement",
      "pages_manage_posts",
      "pages_manage_metadata",
    ].join(","),
    response_type: "code",
    state,
  });

  return `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`;
}

/**
 * Exchange the authorization code for a long-lived user token,
 * then fetch page tokens (which are inherently long-lived).
 */
export async function exchangeFacebookCode(code: string): Promise<{
  userAccessToken: string;
  expiresIn: number;
}> {
  // Step 1: Short-lived user token
  const shortParams = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!,
    client_secret: process.env.FACEBOOK_APP_SECRET!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/facebook/callback`,
    code,
  });

  const shortRes = await fetch(
    `${GRAPH_API_BASE}/oauth/access_token?${shortParams.toString()}`
  );
  const shortData = (await shortRes.json()) as {
    access_token: string;
    token_type: string;
  };

  // Step 2: Exchange for long-lived user token (60 days)
  const longParams = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: process.env.FACEBOOK_APP_ID!,
    client_secret: process.env.FACEBOOK_APP_SECRET!,
    fb_exchange_token: shortData.access_token,
  });

  const longRes = await fetch(
    `${GRAPH_API_BASE}/oauth/access_token?${longParams.toString()}`
  );
  const longData = (await longRes.json()) as {
    access_token: string;
    expires_in: number;
  };

  return {
    userAccessToken: longData.access_token,
    expiresIn: longData.expires_in,
  };
}

/**
 * Get the user's Facebook Pages and their page-level access tokens.
 */
export async function getFacebookPages(userAccessToken: string): Promise<
  { pageId: string; pageName: string; pageAccessToken: string; category: string }[]
> {
  const res = await fetch(
    `${GRAPH_API_BASE}/me/accounts?fields=id,name,access_token,category`,
    { headers: { Authorization: `Bearer ${userAccessToken}` } }
  );
  const data = (await res.json()) as PageTokenResponse;

  if (!data.data?.length) {
    throw new Error("No Facebook Pages found for this account.");
  }

  return data.data.map((page) => ({
    pageId: page.id,
    pageName: page.name,
    pageAccessToken: page.access_token,
    category: page.category,
  }));
}

// ─── Publishing ─────────────────────────────────────────────────────────────

/**
 * Publish a post to a Facebook Page (text, image, or link).
 */
export async function publishToFacebookPage(
  params: FacebookPublishParams
): Promise<string> {
  const { accessToken, pageId, message, imageUrl, link } = params;

  let endpoint = `${GRAPH_API_BASE}/${pageId}/feed`;
  const body: Record<string, string> = {
    message,
    access_token: accessToken,
  };

  if (imageUrl) {
    // Photo post
    endpoint = `${GRAPH_API_BASE}/${pageId}/photos`;
    body.url = imageUrl;
  } else if (link) {
    body.link = link;
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Facebook publish failed (${res.status}): ${err}`);
  }

  const data = (await res.json()) as { id: string; post_id?: string };
  return data.post_id || data.id;
}
