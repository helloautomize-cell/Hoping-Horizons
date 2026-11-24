import { notFound } from "next/navigation";
import { CONTENT, getDoc } from "@/lib/content/load";
import { renderOg } from "@/lib/og";

export function generateStaticParams() {
  return CONTENT.map((d) => ({
    slug: d.data.url.split("/").filter(Boolean),
  }));
}

const HUB_LABEL: Record<string, string> = {
  psychiatry: "Psychiatry",
  pulmonology: "Pulmonology",
  shared: "Mind and lungs",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await params;
  const doc = getDoc(`/${slug.join("/")}/`);
  if (!doc) notFound();
  const d = doc.data;
  const eyebrow =
    "eyebrow" in d && d.eyebrow
      ? d.eyebrow
      : "hub" in d && d.hub
        ? HUB_LABEL[d.hub]
        : undefined;
  return renderOg({
    eyebrow: eyebrow?.replace(/\[CONFIRM(?::[^\]]*)?\]/g, "").trim(),
    title: ("h1" in d && d.h1 ? d.h1 : d.title).replace(/\*\*/g, ""),
  });
}
