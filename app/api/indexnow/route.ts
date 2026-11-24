import { CONTENT } from "@/lib/content/load";
import { siteConfig } from "@/lib/site-config";

// IndexNow push endpoint. A Vercel cron (see vercel.json) hits this after
// each day's deploy window so Bing and partner engines recrawl promptly.
// Guarded by CRON_SECRET; refuses to run while the site is not indexable.
export async function GET(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const secret = process.env.CRON_SECRET;
  if (secret && auth !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!siteConfig.siteIndexable) {
    return Response.json({ skipped: "site not indexable" });
  }

  const urlList = [
    `${siteConfig.url}/`,
    ...CONTENT.map((d) => `${siteConfig.url}${d.data.url}`),
  ];
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(siteConfig.url).host,
      key: siteConfig.indexNowKey,
      keyLocation: `${siteConfig.url}/${siteConfig.indexNowKey}.txt`,
      urlList,
    }),
  });
  return Response.json({
    status: res.status,
    submitted: urlList.length,
  });
}
