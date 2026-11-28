import Link from "next/link";

// "Who looks after what": built from Dr. Pallavi's Venn diagram (Nov 2026).
// Both specialities carry equal weight; the shared column sits between.
// Solid colours only: three columns with thin rules, sand for the shared one.
const COLS: {
  k: string;
  who: string;
  h: string;
  items: [string, string][];
  shared?: boolean;
}[] = [
  {
    k: "psy",
    who: "Dr. Pallavi Rajhans",
    h: "Psychiatry",
    items: [
      ["Anxiety", "/psychiatry/anxiety/"],
      ["Depression", "/psychiatry/depression/"],
      ["OCD", "/psychiatry/ocd/"],
      ["ADHD", "/psychiatry/adhd/"],
      ["Mood disorders", "/psychiatry/bipolar-disorder/"],
    ],
  },
  {
    k: "both",
    who: "Both doctors",
    h: "Shared areas",
    shared: true,
    items: [
      ["Sleep disorders", "/psychiatry/insomnia/"],
      ["Breathlessness", "/mind-and-lungs/"],
      ["Tobacco dependence", "/quit-smoking/"],
    ],
  },
  {
    k: "pulm",
    who: "Dr. Anish Kumar",
    h: "Pulmonology",
    items: [
      ["Asthma", "/pulmonology/asthma/"],
      ["COPD", "/pulmonology/copd/"],
      ["Chronic cough", "/pulmonology/chronic-cough/"],
      ["Lung infections", "/pulmonology/chest-infections/"],
      ["Lung diseases", "/pulmonology/interstitial-lung-disease/"],
    ],
  },
];

const ARR = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export function WhoLooksAfter({
  showFact = true,
  className = "",
  kicker = "kicker",
}: {
  showFact?: boolean;
  className?: string;
  kicker?: string; // the page's eyebrow class ("kicker" on home, "eyebrow" elsewhere)
}) {
  return (
    <section
      className={["wlw", className].join(" ").trim()}
      aria-labelledby="wlw-h"
    >
      <div className="w">
        <div className="wlw-h rv">
          <span className={kicker}>Who looks after what</span>
          <h2 className="h2" id="wlw-h">
            Two specialities, <span className="it">side by side.</span>
          </h2>
        </div>
        <div className="wlw-g rv">
          {COLS.map((c) => (
            <div className={c.shared ? "wlw-c wlw-mid" : "wlw-c"} key={c.k}>
              <small>{c.who}</small>
              <h3>{c.h}</h3>
              <ul>
                {c.items.map(([t, href]) => (
                  <li key={t}>
                    <Link href={href}>
                      {t} {ARR}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="wlw-tag rv">Independent expertise. Collaborative care.</p>
        {showFact ? (
          <p className="wlw-fact rv">
            Dr. Pallavi&apos;s MD thesis at AIIMS studied the mental health of
            children and teenagers with asthma.
          </p>
        ) : null}
      </div>
    </section>
  );
}
