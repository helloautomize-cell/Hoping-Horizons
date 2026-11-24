// Shared opengraph-image renderer: sand panel, amber edge, the supplied logo
// mark, the page title in Figtree with the same serif-italic accent the site
// headings use. Fonts are the same families next/font serves (OFL-licensed
// woff files vendored in resources/fonts for satori).
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOGO_MARK } from "./brand";
import { siteConfig } from "./site-config";

export const OG_SIZE = { width: 1200, height: 630 };

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" | "italic" }[]> | null = null;

function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), "resources/fonts/figtree-700.woff")).then(
      (data) =>
        ({ name: "Figtree", data, weight: 700, style: "normal" }) as const,
    ),
    readFile(
      join(process.cwd(), "resources/fonts/instrument-serif-italic.woff"),
    ).then(
      (data) =>
        ({
          name: "Instrument Serif",
          data,
          weight: 400,
          style: "italic",
        }) as const,
    ),
  ]);
  return fonts;
}

const INK = "#2B2620";
const STONE = "#5E5A4E";
const GREY = "#7C786A";
const SAND = "#FAF0DC";
const AMBER = "#F29D0F";

export async function renderOg(opts: { title: string; eyebrow?: string }) {
  const title = opts.title.replace(/\[CONFIRM(?::[^\]]*)?\]/g, "").trim();
  const parts = title.split(/\*([^*]+)\*/g); // odd indexes: serif accent words
  const plain = title.replace(/\*/g, "");
  const size = plain.length > 60 ? 54 : plain.length > 36 ? 64 : 78;
  const mark = `data:image/svg+xml;base64,${Buffer.from(LOGO_MARK).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: SAND,
          fontFamily: "Figtree",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 18,
            background: AMBER,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: "64px 84px 56px 100px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mark} width={58} height={58} alt="" />
            <div style={{ fontSize: 27, fontWeight: 700, color: INK }}>
              {siteConfig.name}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: "auto",
              marginBottom: "auto",
            }}
          >
            {opts.eyebrow ? (
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 600,
                  letterSpacing: 4,
                  textTransform: "uppercase",
                  color: GREY,
                  marginBottom: 22,
                }}
              >
                {opts.eyebrow}
              </div>
            ) : null}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                fontSize: size,
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: -2,
                color: INK,
              }}
            >
              {parts.map((p, i) => {
                // satori lays div children out as flex items, which trims
                // edge spaces; non-breaking spaces keep the gaps.
                const fixed = p.replace(/^ /, " ").replace(/ $/, " ");
                return i % 2 === 1 ? (
                  <span
                    key={i}
                    style={{
                      fontFamily: "Instrument Serif",
                      fontStyle: "italic",
                      fontWeight: 400,
                      color: STONE,
                    }}
                  >
                    {fixed}
                  </span>
                ) : (
                  <span key={i}>{fixed}</span>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: STONE }}>
            {siteConfig.address.area}, {siteConfig.address.city} ·{" "}
            {siteConfig.phone.display}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  );
}
