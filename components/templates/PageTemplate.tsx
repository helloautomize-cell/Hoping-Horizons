// Plain template for the service/condition pages. Renders every section
// server-side (FAQ/tabs land in initial HTML).
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Accent } from "@/components/ui/Accent";
import { Lede } from "@/components/ui/Lede";
import { Card } from "@/components/ui/Card";
import { ConfirmChip } from "@/components/ui/ConfirmChip";
import { Steps } from "@/components/ui/Steps";
import { Tabs } from "@/components/ui/Tabs";
import { Checklist } from "@/components/ui/Checklist";
import { Faq } from "@/components/ui/Faq";
import { EmergencyBox } from "@/components/ui/EmergencyBox";
import { ReviewerBox } from "@/components/ui/ReviewerBox";
import { CtaBand } from "@/components/ui/CtaBand";
import { RelatedLinks } from "@/components/ui/RelatedLinks";
import { H2 } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { SignatureModule } from "@/components/ui/SignatureModule";
import { Reveal } from "@/components/ui/Reveal";
import { PageToc } from "@/components/ui/PageToc";
import { FeelIcon } from "@/components/ui/FeelIcon";
import { SocialVideo } from "@/components/ui/SocialVideo";
import { approvedVideos, clock, PLATFORM_LABEL, watchUrl } from "@/lib/social";
import altText from "@/public/images/alt-text.json";
import { Inline, plainText } from "@/lib/content/inline";
import { parsePageSections, type SectionKey } from "@/lib/content/sections";
import { getDoc, getDocBySlug, type Doc } from "@/lib/content/load";
import { IMAGES, type ImageKey } from "@/lib/images";
import { whatsappUrl } from "@/lib/whatsapp";
import type { PageFrontmatter } from "@/lib/content/schema";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  physicianNode,
  medicalWebPageNode,
  conditionNode,
  serviceNode,
  citationNodes,
  faqPageNode,
  videoObjectNode,
  doctorKeysFor,
  reviewerKey,
} from "@/lib/jsonld";
import { siteConfig } from "@/lib/site-config";

const DOCTOR_AVATAR: Record<string, string> = {
  pallavi: "/images/clinic/dr-pallavi-headshot-square.jpg",
  anish: "/images/doctors/avatar-anish.jpg",
};

// heroImage keys live under /images/{dir}/{key}.jpg (a-/p- doctors, b- scenes,
// t- team, hero- page heroes). Clinic-photo keys resolve through IMAGES.
// Alt text comes from public/images/alt-text.json.
const HERO_DIR: Record<string, string> = {
  a: "doctors",
  b: "scenes",
  p: "doctors",
  t: "team",
  hero: "heroes",
};
function imgFor(key?: string) {
  if (!key) return undefined;
  const dir = HERO_DIR[key.split("-")[0]];
  if (dir) {
    const rel = `${dir}/${key}.jpg`;
    return {
      src: `/images/${rel}`,
      alt: (altText as Record<string, string>)[rel] ?? "",
    };
  }
  const site = (IMAGES as Record<string, { src: string; alt: string }>)[key];
  return site ? { src: site.src, alt: site.alt } : undefined;
}

function h2Lines(h2: string): React.ReactNode[] {
  // A trailing *accent* gets its own line for the heading reveal; an accent
  // inside the line renders inline via <Inline>.
  const m = h2.match(/\*([^*]+)\*/);
  if (!m) return [h2];
  const end = (m.index ?? 0) + m[0].length;
  if (end === h2.length)
    return [h2.slice(0, m.index).trimEnd(), <Accent key="a">{m[1]}</Accent>];
  return [<Inline key="l" text={h2} />];
}

// TOC default labels by section key (the section's own kicker wins).
const TOC_LABEL: Record<SectionKey, string> = {
  feel: "How it feels",
  kinds: "Types and causes",
  signature: "Check",
  understand: "In depth",
  practical: "Practical details",
  visit: "Your visit",
  help: "What can help",
  bring: "What to bring",
  urgent: "Get help now",
  faq: "Questions",
};

export function PageTemplate({ doc }: { doc: Doc }) {
  if (doc.kind !== "page") return null;
  const d = doc.data as PageFrontmatter;
  const s = parsePageSections(doc.body, {
    order: d.order,
    type: d.type,
    file: doc.file,
  });
  const doctor = d.doctor === "both" ? "pallavi" : (d.doctor ?? "pallavi");
  const related = (d.related ?? [])
    .map((slug) => getDocBySlug(slug))
    .filter((x): x is Doc => Boolean(x))
    .map((x) => ({
      href: x.data.url,
      label: x.data.title,
      type:
        x.kind === "page" && x.data.type === "service"
          ? "Service"
          : "Condition",
    }));

  const hero = imgFor(d.heroImage);
  // helperCard "link" scrolls to the first in-depth section on the page.
  const helperAnchor =
    s.order.find((k) => k === "practical" || k === "understand") ?? "faq";
  const visitImg = d.visitImage ? IMAGES[d.visitImage as ImageKey] : undefined;
  const helpImg = d.helpImage ? IMAGES[d.helpImage as ImageKey] : undefined;
  const bandImg = d.bandImage ? IMAGES[d.bandImage as ImageKey] : undefined;

  const hasContent = (k: SectionKey): boolean => {
    switch (k) {
      case "feel":
        return s.feel.items.length > 0;
      case "kinds":
        return s.kinds.items.length > 0;
      case "signature":
        return Boolean(
          d.signature &&
          (s.signature.lines.length > 0 || s.signature.items.length > 0),
        );
      case "understand":
        return s.understand.blocks.length > 0;
      case "practical":
        return s.practical.items.length > 0;
      case "visit":
        return s.visit.steps.length > 0;
      case "help":
        return s.help.tabs.length > 0;
      case "bring":
        return s.bring.items.length > 0;
      case "urgent":
        return s.urgent.bullets.length > 0;
      case "faq":
        return s.faq.items.length > 0;
    }
  };
  const headOf = (k: SectionKey) =>
    (s[k] as { head?: { kicker?: string } }).head;

  // The mindLungs band renders after kinds, or after feel without kinds.
  const mlbAfter = s.order.includes("kinds") ? "kinds" : "feel";
  // Who-you-will-see slots after help (or visit when a page has no help).
  const whoSeeAfter = s.order.includes("help")
    ? "help"
    : s.order.includes("visit")
      ? "visit"
      : undefined;

  // Short videos: after the main explanation, before when-to-seek-help.
  const vids = approvedVideos(d.videos);
  const videosAfter: SectionKey | undefined = vids.embeds.length
    ? (["understand", "kinds", "feel"] as SectionKey[]).find((k) =>
        s.order.includes(k),
      )
    : undefined;

  const toc = s.order.flatMap((k) => {
    if (!hasContent(k)) return [];
    const items: { id: string; label: string }[] = [
      { id: k, label: headOf(k)?.kicker ?? TOC_LABEL[k] },
    ];
    if (k === videosAfter) items.push({ id: "videos", label: "Short videos" });
    if (k === whoSeeAfter && d.psychTeam)
      items.push({ id: "who-see", label: "Who you will see" });
    return items;
  });

  const waFees = whatsappUrl(
    `Hello ${siteConfig.name}, I would like to request an appointment.\n\n*For:* ${d.title}`,
  );

  // Authored kicker + H2 + optional lede (nothing rendered when unauthored).
  const secHead = (head: { kicker?: string; h2: string; lede?: string }) => (
    <>
      {head.kicker ? <Eyebrow>{head.kicker}</Eyebrow> : null}
      {head.h2 ? <H2 lines={h2Lines(head.h2)} /> : null}
      {head.lede ? (
        <Lede>
          <Inline text={head.lede} />
        </Lede>
      ) : null}
    </>
  );

  // Mind and lungs band: night panel after kinds (or feel when no kinds).
  // A3 part 4: never sit two dark panels next to each other — the only dark
  // card in the section flow is the optional kinds Feature, so when the band
  // would follow it directly the band takes the lighter variant.
  const mlbLight = mlbAfter === "kinds" && !!s.kinds.feature;
  const mindLungsBand = d.mindLungs ? (
    <div className={mlbLight ? "mlb mlb--light" : "mlb"}>
      <div className="mlb-faces" aria-hidden="true">
        <img src={DOCTOR_AVATAR.pallavi} alt="" loading="lazy" />
        <img src={DOCTOR_AVATAR.anish} alt="" loading="lazy" />
      </div>
      <div className="mlb-t">
        <b>
          <Inline text={d.mindLungs.title} />
        </b>
        <p>
          <Inline text={d.mindLungs.text} />
        </p>
      </div>
      <Link className="mlb-link" href={d.mindLungs.link}>
        {getDoc(d.mindLungs.link)?.data.title ?? "Read more"}
      </Link>
    </div>
  ) : null;

  // Who you will see — psychiatrist + psychologists (opt-in).
  const whoSee = d.psychTeam ? (
    <section id="who-see">
      <Eyebrow>Who you will see</Eyebrow>
      <H2
        lines={[
          "One psychiatrist,",
          <Accent key="a">two psychologists.</Accent>,
        ]}
      />
      <Lede>
        Psychologists offer therapy and assessment. They do not prescribe
        medicine; when medicine might help, Dr. Pallavi sees you too.
      </Lede>
      <Reveal>
        <div className="who-list">
          <div className="who-p">
            <img src={DOCTOR_AVATAR.pallavi} alt="" loading="lazy" />
            <span>
              <b>Dr. Pallavi Rajhans</b>
              <small>Psychiatrist · therapy plus medicine</small>
            </span>
          </div>
          <div className="who-p">
            <Image
              src={IMAGES.khushiDuaSquare.src}
              alt=""
              width={96}
              height={96}
              style={{
                objectPosition: IMAGES.khushiDuaSquare.objectPosition,
              }}
            />
            <span>
              <b>{siteConfig.psychologists.khushi.name}</b>
              <small>{siteConfig.psychologists.khushi.title} · therapy</small>
              <small>{siteConfig.psychologists.khushi.credentialLine}</small>
            </span>
          </div>
          <div className="who-p">
            <Image
              src={IMAGES.avleenKaurSquare.src}
              alt=""
              width={96}
              height={96}
              style={{
                objectPosition: IMAGES.avleenKaurSquare.objectPosition,
              }}
            />
            <span>
              <b>{siteConfig.psychologists.avleen.name}</b>
              <small>{siteConfig.psychologists.avleen.title} · therapy</small>
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  ) : null;

  const videosBlock = videosAfter ? (
    <section id="videos" className="pg-vid">
      <Eyebrow>Short videos</Eyebrow>
      <H2 lines={["Dr. Pallavi", <Accent key="a">explains.</Accent>]} />
      <Lede>
        {vids.embeds.length > 1 ? "Two short explainers" : "A short explainer"}{" "}
        from her own channels. Nothing loads until you tap Watch.
      </Lede>
      <div
        className={["svid-row", vids.embeds.length === 1 ? "svid-row-one" : ""]
          .join(" ")
          .trim()}
      >
        {vids.embeds.map((v, i) => (
          <Reveal key={v.id} delay={i as 0 | 1}>
            <SocialVideo video={v} />
          </Reveal>
        ))}
      </div>
      {vids.links.length > 0 ? (
        <ul className="svid-more">
          {vids.links.map((v) => (
            <li key={v.id}>
              <span>Also on {PLATFORM_LABEL[v.platform]}:</span>{" "}
              <a href={watchUrl(v)} target="_blank" rel="noopener noreferrer">
                {v.title}
              </a>{" "}
              <small>({clock(v.durationSec)})</small>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  ) : null;

  function renderSection(k: SectionKey) {
    switch (k) {
      case "feel":
        return s.feel.items.length > 0 ? (
          <section id="feel">
            {secHead(s.feel.head)}
            <div className="flist">
              {s.feel.items.map((it, i) => (
                <Reveal key={i} delay={(i % 3) as 0 | 1 | 2 | 3}>
                  <div className="frow">
                    <FeelIcon icon={it.icon} />
                    <div>
                      <b>
                        <Inline text={it.title} />
                      </b>
                      <p>
                        <Inline text={it.text} />
                      </p>
                      {it.meta ? (
                        <small>
                          <Inline text={it.meta} />
                        </small>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        ) : null;

      case "kinds":
        return s.kinds.items.length > 0 ? (
          <section id="kinds">
            {secHead(s.kinds.head)}
            <div className={`cgrid cgrid-n${s.kinds.items.length}`}>
              {s.kinds.items.map((it, i) => (
                <Reveal key={i} delay={(i % 3) as 0 | 1 | 2 | 3}>
                  <Card variant="sand">
                    <b>
                      <Inline text={it.title} />
                    </b>
                    <p>
                      <Inline text={it.text} />
                    </p>
                    {it.meta ? (
                      <small>
                        <Inline text={it.meta} />
                      </small>
                    ) : null}
                  </Card>
                </Reveal>
              ))}
            </div>
            {s.kinds.feature ? (
              <Reveal>
                <Card variant="night">
                  <b>
                    <Inline text={s.kinds.feature.title} />
                  </b>
                  <p>
                    <Inline text={s.kinds.feature.text} />
                  </p>
                  {s.kinds.feature.link ? (
                    <Link href={s.kinds.feature.link}>
                      See how we can help →
                    </Link>
                  ) : null}
                </Card>
              </Reveal>
            ) : null}
          </section>
        ) : null;

      case "signature":
        return d.signature &&
          (s.signature.lines.length > 0 || s.signature.items.length > 0) ? (
          <section id="signature">
            {secHead(s.signature.head)}
            <Reveal>
              <SignatureModule
                mod={d.signature.module}
                lines={s.signature.lines}
                items={s.signature.items}
              />
            </Reveal>
          </section>
        ) : null;

      case "understand":
        return s.understand.blocks.length > 0 ? (
          <section id="understand">
            <div className="pg-u">
              <div className="pg-u-side">{secHead(s.understand.head)}</div>
              <div className="pg-u-body">
                {s.understand.blocks.map((b, i) => (
                  <div className="pg-u-blk" key={i}>
                    <h3>
                      <Inline text={b.q} />
                    </h3>
                    {b.paras.map((p, j) => (
                      <p key={j}>
                        <Inline text={p} />
                      </p>
                    ))}
                  </div>
                ))}
                {s.understand.pull ? (
                  <aside className="pg-u-pull">
                    <p>
                      <Inline text={s.understand.pull} />
                    </p>
                  </aside>
                ) : null}
              </div>
            </div>
          </section>
        ) : null;

      case "practical":
        return s.practical.items.length > 0 ? (
          <section id="practical">
            {secHead(s.practical.head)}
            <Reveal>
              <div className="pg-p">
                <dl>
                  {s.practical.items.map((it, i) => (
                    <div className="pg-p-row" key={i}>
                      <dt>
                        <Inline text={it.title} />
                      </dt>
                      <dd>
                        <Inline text={it.text} />
                        {/^fees/i.test(it.title.trim()) ? (
                          <Button
                            variant="line"
                            size="sm"
                            href={waFees}
                            external
                            arrow={false}
                          >
                            Ask on WhatsApp
                          </Button>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </section>
        ) : null;

      case "visit":
        return s.visit.steps.length > 0 ? (
          <section id="visit">
            {secHead(s.visit.head)}
            <Reveal>
              <Steps
                items={s.visit.steps.map((st) => ({
                  title: <Inline text={st.title} />,
                  body: (
                    <>
                      <Inline text={st.text} />
                      {st.meta ? (
                        <>
                          {" "}
                          <small>
                            <Inline text={st.meta} />
                          </small>
                        </>
                      ) : null}
                    </>
                  ),
                }))}
              />
            </Reveal>
            {visitImg ? (
              <Reveal>
                <figure className="pg-vfig">
                  <Image
                    src={visitImg.src}
                    alt={visitImg.alt}
                    width={visitImg.width}
                    height={visitImg.height}
                    sizes="(max-width: 1100px) 100vw, 780px"
                    style={{ objectPosition: visitImg.objectPosition }}
                  />
                  {d.visitImageCaption ? (
                    <figcaption>{d.visitImageCaption}</figcaption>
                  ) : null}
                </figure>
              </Reveal>
            ) : null}
          </section>
        ) : null;

      case "help":
        return s.help.tabs.length > 0 ? (
          <section id="help">
            {secHead(s.help.head)}
            <Reveal>
              <Tabs
                items={s.help.tabs.map((t) => {
                  const img = imgFor(t.image);
                  return {
                    label: t.label,
                    panel: (
                      <>
                        <div>
                          {t.text ? (
                            <p>
                              <Inline text={t.text} />
                            </p>
                          ) : null}
                          {t.bullets.length > 0 && (
                            <ul>
                              {t.bullets.map((b, i) => (
                                <li key={i}>
                                  <Inline text={b} />
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        {img ? (
                          <img src={img.src} alt={img.alt} loading="lazy" />
                        ) : null}
                      </>
                    ),
                  };
                })}
              />
            </Reveal>
            {helpImg ? (
              <Reveal>
                <figure className="pg-vfig">
                  <Image
                    src={helpImg.src}
                    alt={helpImg.alt}
                    width={helpImg.width}
                    height={helpImg.height}
                    sizes="(max-width: 1100px) 100vw, 780px"
                    style={{
                      objectPosition: helpImg.objectPosition,
                      aspectRatio: `${helpImg.width}/${helpImg.height}`,
                    }}
                  />
                  {d.helpImageCaption ? (
                    <figcaption>
                      {d.helpImageCaption}
                      {d.helpImageConfirm ? <ConfirmChip /> : null}
                    </figcaption>
                  ) : null}
                </figure>
              </Reveal>
            ) : null}
          </section>
        ) : null;

      case "bring":
        return s.bring.items.length > 0 ? (
          <section id="bring">
            <H2 lines={["What to bring"]} />
            <Reveal>
              <Checklist
                id={`bring-${d.url.replace(/\//g, "-")}`}
                items={s.bring.items.map((b) => ({
                  title: plainText(b.title),
                  sub: plainText(b.text),
                }))}
              />
            </Reveal>
          </section>
        ) : null;

      case "urgent":
        return s.urgent.bullets.length > 0 ? (
          <section id="urgent">
            <Reveal>
              <EmergencyBox
                bullets={s.urgent.bullets.map((b) => plainText(b))}
              />
            </Reveal>
          </section>
        ) : null;

      case "faq":
        return s.faq.items.length > 0 ? (
          <section id="faq">
            <H2 lines={["Common questions"]} />
            <Reveal>
              <Faq
                withJsonLd={false}
                items={s.faq.items.map((f) => ({
                  q: f.q,
                  a: <Inline text={f.a} />,
                  aText: plainText(f.a),
                }))}
              />
            </Reveal>
          </section>
        ) : null;
    }
  }
  const physicians = doctorKeysFor(d);
  // lastReviewed/reviewedBy only when the review date is a real date —
  // while it is [CONFIRM] both stay out of the JSON-LD (A4).
  const reviewedOn = /^\d{4}-\d{2}-\d{2}$/.test(d.lastReviewed ?? "")
    ? d.lastReviewed
    : undefined;
  const aboutId = `${siteConfig.url}${d.url}${d.type === "condition" ? "#condition" : "#service"}`;
  const nodes: object[] = [
    webSiteNode(),
    clinicNode(),
    ...physicians.map(physicianNode),
    d.type === "condition"
      ? conditionNode({
          path: d.url,
          name: d.title,
          description: d.description,
          alternateNames: d.alsoKnownAs,
        })
      : serviceNode({
          path: d.url,
          name: d.title,
          description: d.description,
          alternateNames: d.alsoKnownAs,
          practical: s.practical?.items.map((r) => ({
            title: plainText(r.title),
            text: plainText(r.text),
          })),
        }),
    medicalWebPageNode({
      path: d.url,
      name: d.seoTitle,
      description: d.description,
      reviewedBy: reviewedOn
        ? (reviewerKey(d.reviewer) ?? physicians[0])
        : undefined,
      lastReviewed: reviewedOn,
      about: { "@id": aboutId },
      citation: citationNodes(
        d.sources.map((src) => ({
          org: plainText(src.org),
          title: plainText(src.title),
          year: src.year,
          url: src.url,
        })),
      ),
    }),
  ];
  if (videosAfter)
    nodes.push(...vids.embeds.map((v) => videoObjectNode(d.url, v)));
  if (s.faq.items.length) {
    nodes.push(
      faqPageNode(
        d.url,
        s.faq.items
          .map((f) => ({ q: plainText(f.q), a: plainText(f.a) }))
          .filter((f) => f.q && f.a),
      ),
    );
  }

  return (
    <article className="sec pg">
      <JsonLd data={graph(nodes)} />
      <div className="w">
        {/* Answer */}
        <header>
          <div className={hero ? "pg-hero" : undefined}>
            <div>
              {d.eyebrow ? <Eyebrow>{d.eyebrow}</Eyebrow> : null}
              <h1 className="h1p">
                <Inline text={d.h1 ?? d.title} />
              </h1>
              {d.alsoKnownAs.length > 0 ? (
                <p className="aka">Also called: {d.alsoKnownAs.join(", ")}</p>
              ) : null}
              <Lede>
                <Inline text={s.answer} />
              </Lede>
            </div>
            {hero ? (
              <figure className="pg-fig">
                <img src={hero.src} alt={hero.alt} />
              </figure>
            ) : null}
          </div>
          {d.quickFacts ? (
            <div className={`qf qf-${d.quickFacts.length}`}>
              {d.quickFacts.map((f) => (
                <div key={f.label}>
                  <small>
                    <Inline text={f.label} />
                  </small>
                  <b>
                    <Inline text={f.value} />
                  </b>
                </div>
              ))}
            </div>
          ) : null}
          {d.helperCard?.title ? (
            <Card variant="cream" className="helper">
              {d.helperCard.label ? <small>{d.helperCard.label}</small> : null}
              <b>
                <Inline text={d.helperCard.title} />
              </b>
              {d.helperCard.text ? (
                <p>
                  <Inline text={d.helperCard.text} />
                </p>
              ) : null}
              {d.helperCard.action === "breath" ? (
                <span className="breath" aria-hidden="true">
                  <i />
                </span>
              ) : d.helperCard.action === "check" ? (
                <Link href="#signature">Try it below</Link>
              ) : d.helperCard.action === "link" ? (
                <Link href={`#${helperAnchor}`}>Read more below</Link>
              ) : null}
            </Card>
          ) : null}
        </header>

        <div className="pg-cols">
          <PageToc items={toc} />
          <div className="pg-main">
            {s.order.map((k) => (
              <Fragment key={k}>
                {k === "urgent" && !whoSeeAfter && d.psychTeam ? whoSee : null}
                {renderSection(k)}
                {k === mlbAfter && d.mindLungs ? mindLungsBand : null}
                {k === videosAfter ? videosBlock : null}
                {k === whoSeeAfter && d.psychTeam ? whoSee : null}
              </Fragment>
            ))}
          </div>
        </div>

        {bandImg ? (
          <figure className="pg-band">
            <Image
              src={bandImg.src}
              alt={bandImg.alt}
              width={bandImg.width}
              height={bandImg.height}
              sizes="(max-width: 1240px) 100vw, 1240px"
              style={{ objectPosition: bandImg.objectPosition }}
            />
            {d.bandImageCaption ? (
              <figcaption>{d.bandImageCaption}</figcaption>
            ) : null}
          </figure>
        ) : null}

        {/* Endnote: reviewer, related, CTA */}
        <div className="pg-end">
          <ReviewerBox
            doctor={doctor}
            avatarSrc={DOCTOR_AVATAR[doctor]}
            extra={d.reviewerExtra}
            sources={d.sources}
            reviewedDate={
              d.lastReviewed && !d.lastReviewed.includes("CONFIRM")
                ? d.lastReviewed
                : undefined
            }
          />
          {related.length > 0 && (
            <div className="pg-rel">
              <small className="pg-rel-h">You may also need</small>
              <RelatedLinks items={related} />
            </div>
          )}
          <CtaBand
            lines={[<Inline key="a" text={d.ctaTitle ?? "Book a visit."} />]}
          />
        </div>
      </div>
    </article>
  );
}
