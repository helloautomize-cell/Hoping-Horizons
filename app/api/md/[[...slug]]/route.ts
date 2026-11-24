import { getDoc } from "@/lib/content/load";
import { pageMarkdown } from "@/lib/llms";

// Markdown mirror: proxy.ts rewrites /page.md requests here. Every public
// page is also readable as plain Markdown at its URL plus a .md suffix.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug } = await params;
  const url = `/${slug?.join("/") ?? ""}/`.replace(/\/{2,}/g, "/");
  const doc = getDoc(url);
  if (!doc) return new Response("Not found", { status: 404 });
  return new Response(pageMarkdown(doc), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      // Alternate representation of the canonical HTML page.
      "X-Robots-Tag": "noindex",
    },
  });
}
