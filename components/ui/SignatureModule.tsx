// Renders a page's signature module (frontmatter `signature.module`) from the
// authored "## Signature" config lines. SelfCheck maps to the interactive
// screener; other modules render as clean structured blocks.
import Link from "next/link";
import { Inline, plainText } from "@/lib/content/inline";
import {
  SelfCheck,
  type SelfCheckBand,
  type SelfCheckQuestion,
} from "@/components/ui/SelfCheck";
import { Steps } from "@/components/ui/Steps";
import { Card } from "@/components/ui/Card";
import {
  TriggerFinder,
  type TriggerChip,
} from "@/components/ui/TriggerFinder";
import { HotIcon, hotspotValue } from "@/components/ui/HotIcon";
import type { Item } from "@/lib/content/sections";

type Line = { kind: string; fields: string[] };

const BOOK_RE = /\(book\)/i;
const stripBook = (s: string) => s.replace(/\(book\)/gi, "").trim();
const stripResult = (s: string) => s.replace(/^Result:\s*/i, "");

/** "Not at all (0)" -> { label: "Not at all", score: 0 } */
function option(s: string) {
  const m = s.match(/^(.*?)\s*\((-?\d+)\)\s*$/);
  return m ? { label: m[1], score: Number(m[2]) } : { label: s, score: 0 };
}

/** Lowest score the band covers: "Band 3 to 6" -> 3, "Band over 2" -> 3. */
function bandMin(kind: string): number {
  if (/below|under/i.test(kind)) return 0;
  const over = kind.match(/over\s*(\d+)/i);
  if (over) return Number(over[1]) + 1;
  const m = kind.match(/(\d+)/);
  return m ? Number(m[1]) : 0;
}

function CheckMod({ lines }: { lines: Line[] }) {
  const questions: SelfCheckQuestion[] = lines
    .filter((l) => l.kind === "Q")
    .map((l) => ({
      text: plainText(l.fields[0] ?? ""),
      options: (l.fields[1] ?? "")
        .split("·")
        .map((s) => s.trim())
        .filter(Boolean)
        .map(option),
    }));
  const bands: SelfCheckBand[] = lines
    .filter((l) => l.kind.startsWith("Band"))
    .map((l) => ({
      min: bandMin(l.kind),
      title: plainText(l.fields[0] ?? ""),
      body: plainText(stripBook(l.fields.slice(1).join(" "))),
      showCta: BOOK_RE.test(l.fields.join(" ")),
    }));
  const note = lines.find((l) => l.kind === "Source" || l.kind === "Note");
  return (
    <SelfCheck
      questions={questions}
      bands={bands}
      note={note ? plainText(note.fields.join(" ")) : undefined}
      cta={{ href: "/book/", label: "Book a visit" }}
    />
  );
}

function CompareMod({ lines }: { lines: Line[] }) {
  const cols = lines.find((l) => l.kind === "Columns")?.fields ?? [];
  const rows = lines.filter(
    (l) => l.kind !== "Columns" && l.kind !== "Note" && l.kind !== "Source",
  );
  const note = lines.find((l) => l.kind === "Note" || l.kind === "Source");
  // Row-label tables (kind = "Training", one field per named column) get an
  // empty corner header; data tables (kind = first column's content) do not.
  const corner =
    rows.length > 0 && rows.every((r) => r.fields.length === cols.length);
  return (
    <>
      <div className="tblwrap">
        <table>
          <thead>
            <tr>
              {corner ? <th scope="col" /> : null}
              {cols.map((c, i) => (
                <th scope="col" key={i}>
                  <Inline text={c} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th scope="row">
                  <Inline text={r.kind} />
                </th>
                {r.fields.map((f, j) => (
                  <td key={j}>
                    <Inline text={f} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note ? (
        <p className="sig-note">
          <Inline text={note.fields.join(" ")} />
        </p>
      ) : null}
    </>
  );
}

// "Step:" / "Stop:" lines -> numbered steps grid.
function StepsMod({ lines }: { lines: Line[] }) {
  const steps = lines.filter(
    (l) => l.kind === "Step" || l.kind === "Stop",
  );
  return (
    <Steps
      items={steps.map((l) => ({
        title: <Inline text={l.fields[0] ?? ""} />,
        body: (
          <>
            <Inline text={l.fields[1] ?? ""} />
            {l.fields[2] ? (
              <>
                {" "}
                <small>
                  <Inline text={l.fields[2]} />
                </small>
              </>
            ) : null}
          </>
        ),
      }))}
    />
  );
}

function CardGrid({
  items,
  variant = "sand",
}: {
  items: { title: string; text: string }[];
  variant?: "cream" | "sand";
}) {
  return (
    <div className="cgrid">
      {items.map((it, i) => (
        <Card key={i} variant={variant}>
          <b>
            <Inline text={it.title} />
          </b>
          <p>
            <Inline text={it.text} />
          </p>
        </Card>
      ))}
    </div>
  );
}

// "Node:" (keeps it going) and "Breaker:" (what breaks it) loops.
function LoopMod({ lines }: { lines: Line[] }) {
  const groups: [string, Line[], "cream" | "sand"][] = [
    ["Keeps it going", lines.filter((l) => l.kind === "Node"), "cream"],
    ["What breaks it", lines.filter((l) => l.kind === "Breaker"), "sand"],
  ];
  return (
    <>
      {groups.map(([label, ls, v]) =>
        ls.length ? (
          <div key={label} className="sig-group">
            <h3 className="sig-sub">{label}</h3>
            <CardGrid
              variant={v}
              items={ls.map((l) => ({
                title: l.fields[0] ?? "",
                text: stripBook(l.fields.slice(1).join(" ")),
              }))}
            />
          </div>
        ) : null,
      )}
    </>
  );
}

// "Chip: when | Result: what it suggests" -> interactive multi-select picker.
function ChipMod({ lines }: { lines: Line[] }) {
  const chips: TriggerChip[] = lines
    .filter((l) => l.kind === "Chip")
    .map((l) => {
      const rest = l.fields.slice(1).join(" ");
      return {
        label: plainText(l.fields[0] ?? ""),
        result: plainText(stripBook(stripResult(rest))),
        book: BOOK_RE.test(rest),
      };
    });
  const note = lines.find((l) => l.kind === "Note" || l.kind === "Source");
  return (
    <TriggerFinder
      chips={chips}
      note={note ? plainText(note.fields.join(" ")) : undefined}
    />
  );
}

// "Option N" + "Result A to B" lines (mMRC-style scale) -> single-pick screener.
function ScaleMod({ lines }: { lines: Line[] }) {
  const options = lines.filter((l) => l.kind.startsWith("Option"));
  const results = lines.filter((l) => l.kind.startsWith("Result"));
  const note = lines.find((l) => l.kind === "Note" || l.kind === "Source");
  const questions: SelfCheckQuestion[] = [
    {
      text: "Pick the step that fits you most closely.",
      options: options.map((l) => ({
        label: plainText(l.fields.join(" ")),
        score: Number(l.kind.match(/\d+/)?.[0] ?? 0),
      })),
    },
  ];
  const bands: SelfCheckBand[] = results.map((l) => ({
    min: bandMin(l.kind),
    title: plainText(l.fields[0] ?? ""),
    body: plainText(stripBook(l.fields.slice(1).join(" "))),
    showCta: BOOK_RE.test(l.fields.join(" ")),
  }));
  return (
    <SelfCheck
      questions={questions}
      bands={bands}
      resultLabel="Your step"
      pendingTitle="Pick your step"
      pendingBody="What that step usually means, and what to do next, will appear here."
      cta={{ href: "/book/", label: "Book a visit" }}
      note={note ? plainText(note.fields.join(" ")) : undefined}
      className="chk-scale"
    />
  );
}

// Calculators render as a readable worksheet until the interactive tool lands.
function CalcMod({ lines }: { lines: Line[] }) {
  const inputs = lines.filter((l) => l.kind === "Input");
  const formula = lines.find((l) => l.kind === "Formula" || l.kind === "Result");
  const bands = lines.filter((l) => l.kind.startsWith("Band"));
  const note = lines.find((l) => l.kind === "Note" || l.kind === "Source");
  return (
    <div className="sig-calc">
      {inputs.length ? (
        <>
          <h3 className="sig-sub">What you enter</h3>
          <ul className="sig-list">
            {inputs.map((l, i) => (
              <li key={i}>
                <Inline text={l.fields.join(" | ")} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {formula ? (
        <p className="sig-formula">
          <Inline text={formula.fields.join(" | ")} />
        </p>
      ) : null}
      {bands.length ? (
        <>
          <h3 className="sig-sub">What your result means</h3>
          <div className="cgrid">
            {bands.map((l, i) => (
              <Card key={i} variant="sand">
                <small className="sig-range">
                  {plainText(l.kind.replace(/^Band\s*/i, ""))}
                </small>
                <b>
                  <Inline text={l.fields[0] ?? ""} />
                </b>
                <p>
                  <Inline text={stripBook(l.fields.slice(1).join(" "))} />
                </p>
              </Card>
            ))}
          </div>
        </>
      ) : null}
      {note ? (
        <p className="sig-note">
          <Inline text={note.fields.join(" ")} />
        </p>
      ) : null}
    </div>
  );
}

// Body hotspot items ("**Airways**: text | hotspot: lungs") -> icon row list.
function BodyMod({ items }: { items: Item[] }) {
  return (
    <div className="flist">
      {items.map((it, i) => (
        <div className="frow" key={i}>
          <HotIcon spot={hotspotValue(it.meta)} />
          <div>
            <b>
              <Inline text={it.title} />
            </b>
            <p>
              <Inline text={it.text} />
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ListMod({ lines }: { lines: Line[] }) {
  return (
    <CardGrid
      variant="sand"
      items={lines.map((l) => ({
        title: l.kind,
        text: stripBook(l.fields.join(" | ")),
      }))}
    />
  );
}

export function SignatureModule({
  mod,
  lines,
  items,
}: {
  mod: string;
  lines: Line[];
  items: Item[];
}) {
  const body = (() => {
    switch (mod) {
      case "SelfCheck":
        return <CheckMod lines={lines} />;
      case "Compare":
        return <CompareMod lines={lines} />;
      case "Timeline":
      case "Stepper":
        return <StepsMod lines={lines} />;
      case "Loop":
        return <LoopMod lines={lines} />;
      case "TriggerFinder":
        return <ChipMod lines={lines} />;
      case "Calculator":
        return lines.some((l) => l.kind.startsWith("Option")) ? (
          <ScaleMod lines={lines} />
        ) : (
          <CalcMod lines={lines} />
        );
      case "BodyMap":
        return <BodyMod items={items} />;
      default:
        return <ListMod lines={lines} />;
    }
  })();
  const interactive =
    mod === "SelfCheck" ||
    mod === "TriggerFinder" ||
    (mod === "Calculator" && lines.some((l) => l.kind.startsWith("Option")));
  const needsBook =
    !interactive && lines.some((l) => BOOK_RE.test(l.fields.join(" ")));
  return (
    <>
      {body}
      {needsBook ? (
        <p className="sig-book">
          <Link href="/book/">Book a visit</Link>
        </p>
      ) : null}
    </>
  );
}
