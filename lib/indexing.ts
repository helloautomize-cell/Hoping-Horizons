// The canonical domain goes live only when DNS is pointed at the deployment.
// Until then the production *.vercel.app URL stays reachable and noindexed.
// Set CANONICAL_HOST_LIVE=true in Vercel env vars at domain-shift, then
// redeploy — proxy.ts then 308s every non-canonical host to siteConfig.url.
export const canonicalHostLive =
  process.env.CANONICAL_HOST_LIVE === "true";

// Indexing switch: production is indexable once the canonical domain is live;
// previews and local builds stay noindexed unless explicitly allowed.
export const isIndexable =
  (process.env.VERCEL_ENV === "production" && canonicalHostLive) ||
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
