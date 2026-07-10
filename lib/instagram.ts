// ============================================================================
// Instagram Graph API – Publishing Service
// Publishes Reels (9:16 video) and Feed posts with AI-generated captions
// using user-uploaded original media only.
// ============================================================================

const GRAPH_API_BASE = "https://graph.facebook.com/v21.0";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface InstagramPublishParams {
  accessToken: string;
  igUserId: string; // Instagram Professional account ID
  mediaUrl: string; // Public URL of the user-uploaded asset
  caption: string; // AI-generated caption
  mediaType: "IMAGE" | "VIDEO"; // VIDEO = Reels (9:16)
  coverUrl?: string; // Optional cover image for Reels
}

interface ContainerResponse {
  id: string;
}

interface PublishResponse {
  id: string;
}

interface StatusResponse {
  status_code: "EXPIRED" | "ERROR" | "FINISHED" | "IN_PROGRESS" | "PUBLISHED";
  status?: string;
}

// ─── OAuth ──────────────────────────────────────────────────────────────────

/**
 * Build the Instagram/Facebook OAuth authorization URL.
 */
export function getInstagramAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/instagram/callback`,
    scope: [
      "instagram_basic",
      "instagram_content_publish",
      "instagram_manage_comments",
      "pages_show_list",
      "pages_read_engagement",
    ].join(","),
    response_type: "code",
    state,
  });

  return `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`;
}

/**
 * Exchange the short-lived code for a long-lived access token.
 */
export async function exchangeInstagramCode(code: string): Promise<{
  accessToken: string;
  expiresIn: number;
}> {
  // Step 1: Short-lived token
  const shortRes = await fetch(`${GRAPH_API_BASE}/oauth/access_token`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  const shortParams = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!,
    client_secret: process.env.FACEBOOK_APP_SECRET!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/instagram/callback`,
    code,
  });

  const shortTokenRes = await fetch(
    `${GRAPH_API_BASE}/oauth/access_token?${shortParams.toString()}`
  );
  const shortData = (await shortTokenRes.json()) as {
    access_token: string;
    token_type: string;
  };

  // Step 2: Exchange for long-lived token (60 days)
  const longParams = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: process.env.FACEBOOK_APP_ID!,
    client_secret: process.env.FACEBOOK_APP_SECRET!,
    fb_exchange_token: shortData.access_token,
  });

  const longTokenRes = await fetch(
    `${GRAPH_API_BASE}/oauth/access_token?${longParams.toString()}`
  );
  const longData = (await longTokenRes.json()) as {
    access_token: string;
    expires_in: number;
  };

  return {
    accessToken: longData.access_token,
    expiresIn: longData.expires_in,
  };
}

/**
 * Fetch the Instagram Professional Account ID linked to the user's page.
 */
export async function getInstagramAccountId(
  accessToken: string
): Promise<string> {
  // Get user's pages
  const pagesRes = await fetch(`${GRAPH_API_BASE}/me/accounts`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const pagesData = (await pagesRes.json()) as {
    data: { id: string; name: string; access_token: string }[];
  };

  if (!pagesData.data?.length) {
    throw new Error("No Facebook Pages found. An IG Professional account requires a linked Page.");
  }

  const pageId = pagesData.data[0].id;

  // Get the IG account connected to the page
  const igRes = await fetch(
    `${GRAPH_API_BASE}/${pageId}?fields=instagram_business_account`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const igData = (await igRes.json()) as {
    instagram_business_account?: { id: string };
  };

  if (!igData.instagram_business_account) {
    throw new Error("No Instagram Professional account linked to this Page.");
  }

  return igData.instagram_business_account.id;
}

// ─── Publishing ─────────────────────────────────────────────────────────────

/**
 * Publish a post (image or Reel) to Instagram using the Content Publishing API.
 *
 * Flow:
 * 1. Create a media container with the asset URL + caption
 * 2. Wait for the container to finish processing (video)
 * 3. Publish the container
 */
export async function publishToInstagram(
  params: InstagramPublishParams
): Promise<string> {
  const { accessToken, igUserId, mediaUrl, caption, mediaType, coverUrl } =
    params;

  // Step 1: Create media container
  const containerBody: Record<string, string> = {
    caption,
    access_token: accessToken,
  };

  if (mediaType === "VIDEO") {
    containerBody.media_type = "REELS";
    containerBody.video_url = mediaUrl;
    if (coverUrl) containerBody.cover_url = coverUrl;
  } else {
    containerBody.image_url = mediaUrl;
  }

  const containerRes = await fetch(`${GRAPH_API_BASE}/${igUserId}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(containerBody),
  });

  const container = (await containerRes.json()) as ContainerResponse;
  if (!container.id) {
    throw new Error(
      `Failed to create IG media container: ${JSON.stringify(container)}`
    );
  }

  // Step 2: Poll for video processing (skip for images)
  if (mediaType === "VIDEO") {
    await waitForContainerReady(container.id, accessToken);
  }

  // Step 3: Publish
  const publishRes = await fetch(
    `${GRAPH_API_BASE}/${igUserId}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: container.id,
        access_token: accessToken,
      }),
    }
  );

  const published = (await publishRes.json()) as PublishResponse;
  if (!published.id) {
    throw new Error(
      `Failed to publish IG media: ${JSON.stringify(published)}`
    );
  }

  return published.id; // The published Instagram post ID
}

// ─── Helpers ────────────────────────────────────────────────────────────────

async function waitForContainerReady(
  containerId: string,
  accessToken: string,
  maxAttempts = 30,
  delayMs = 5000
): Promise<void> {
  for (let i = 0; i < maxAttempts; i++) {
    const res = await fetch(
      `${GRAPH_API_BASE}/${containerId}?fields=status_code&access_token=${accessToken}`
    );
    const data = (await res.json()) as StatusResponse;

    if (data.status_code === "FINISHED") return;
    if (data.status_code === "ERROR" || data.status_code === "EXPIRED") {
      throw new Error(`IG container processing failed: ${data.status_code}`);
    }

    // Still IN_PROGRESS, wait and retry
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  throw new Error("IG container processing timed out");
}
