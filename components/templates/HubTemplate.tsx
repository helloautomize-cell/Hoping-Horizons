// Plain template for /psychiatry/ and /pulmonology/ hub pages: lists the
// hub's service and condition pages plus the doctor card.
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Accent } from "@/components/ui/Accent";
import { CtaBand } from "@/components/ui/CtaBand";
import { ReviewerBox } from "@/components/ui/ReviewerBox";
import { Card } from "@/components/ui/Card";
import { MdBody } from "@/lib/content/md";
import { getHubDocs, type Doc } from "@/lib/content/load";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  physicianNode,
  medicalWebPageNode,
  itemListNode,
} from "@/lib/jsonld";

export function HubTemplate({ doc }: { doc: Doc }) {
  if (doc.kind !== "hub") return null;
  const hub = doc.data.hub as "psychiatry" | "pulmonology";
  const pages = getHubDocs(hub);
  const services = pages.filter((p) => p.data.type === "service");
  const conditions = pages.filter((p) => p.data.type === "condition");
  const doctor = hub === "psychiatry" ? "pallavi" : "anish";

  const list = (items: typeof services) => (
    <div className="cgrid">
      {items.map((p) => (
        <Card key={p.data.url} variant="cream">
          <b>
            <Link href={p.data.url}>{p.data.title}</Link>
          </b>
          <p>{p.data.description}</p>
        </Card>
      ))}
    </div>
  );

  return (
    <article className="sec pg">
      <div className="w">
        <JsonLd
          data={graph([
            webSiteNode(),
            clinicNode(),
            physicianNode(doctor),
            medicalWebPageNode({
              path: doc.data.url,
              name: doc.data.seoTitle,
              description: doc.data.description,
              type: "CollectionPage",
            }),
            itemListNode(
              doc.data.url,
              [...services, ...conditions].map((p) => ({
                url: p.data.url,
                name: p.data.title,
              })),
            ),
          ])}
        />
        <Eyebrow>
          {hub === "psychiatry" ? "Mental health" : "Lung health"}
        </Eyebrow>
        <h1 className="h1p">{doc.data.title}</h1>
        <div className="std-body">
          <MdBody body={doc.body} />
        </div>
        <h2 className="h2">Services</h2>
        {list(services)}
        <h2 className="h2">Conditions</h2>
        {list(conditions)}
        <ReviewerBox
          doctor={doctor}
          avatarSrc={
            doctor === "pallavi"
              ? "/images/clinic/dr-pallavi-headshot-square.jpg"
              : "/images/doctors/avatar-anish.jpg"
          }
        />
        <CtaBand lines={[<Accent key="a">Book a visit.</Accent>]} />
      </div>
    </article>
  );
}
