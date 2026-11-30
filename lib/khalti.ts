export function getKhaltiConfiguration() {
  const secretKey = process.env.KHALTI_SECRET_KEY;
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const environment = process.env.KHALTI_ENV || "sandbox";

  if (!secretKey) return { error: "KHALTI_SECRET_KEY is not configured." } as const;
  if (!configuredSiteUrl) return { error: "NEXT_PUBLIC_SITE_URL is not configured." } as const;
  if (environment !== "sandbox" && environment !== "production") {
    return { error: "KHALTI_ENV must be sandbox or production." } as const;
  }

  let siteUrl: URL;
  try {
    siteUrl = new URL(configuredSiteUrl);
  } catch {
    return { error: "NEXT_PUBLIC_SITE_URL must be a valid URL." } as const;
  }

  if (
    (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") ||
    siteUrl.username ||
    siteUrl.password ||
    siteUrl.search ||
    siteUrl.hash
  ) {
    return { error: "NEXT_PUBLIC_SITE_URL must be an HTTP(S) site origin." } as const;
  }
  if (environment === "production" && siteUrl.protocol !== "https:") {
    return { error: "Production Khalti payments require an HTTPS site URL." } as const;
  }

  return {
    secretKey,
    siteUrl: siteUrl.origin,
    apiBaseUrl:
      environment === "production"
        ? "https://khalti.com/api/v2"
        : "https://dev.khalti.com/api/v2",
  } as const;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function readJsonResponse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
