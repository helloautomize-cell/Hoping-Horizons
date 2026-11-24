import type { Metadata } from "next";
import HomePage from "@/components/pages/HomePage";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  physicianNode,
  medicalWebPageNode,
  faqPageNode,
} from "@/lib/jsonld";

export function generateMetadata(): Metadata {
  return {
    title: {
      absolute: "Psychiatrist and Pulmonologist in East of Kailash, New Delhi",
    },
    description:
      "Hoping Horizons Clinic: psychiatry and lung care under one roof in East of Kailash, New Delhi. Dr. Pallavi Rajhans and Dr. Anish Kumar.",
    alternates: { canonical: "/" },
    openGraph: {
      title:
        "Psychiatrist and Pulmonologist in East of Kailash, New Delhi",
      description:
        "Hoping Horizons Clinic: psychiatry and lung care under one roof in East of Kailash, New Delhi. Dr. Pallavi Rajhans and Dr. Anish Kumar.",
      url: "/",
    },
  };
}

const HOME_FAQS = [
  {
    q: "What happens at my first psychiatry visit?",
    a: "Dr. Pallavi asks about your concerns, your health history and your daily life. The first visit usually takes 30 to 60 minutes. You leave with a clear plan, which may include therapy, medicine or both.",
  },
  {
    q: "Will I be given medicine at the first visit?",
    a: "Not always. Your doctor decides after examining you, explains why, and talks through every option with you before anything is prescribed.",
  },
  {
    q: "Is my treatment confidential?",
    a: "Yes. Consultations and records are confidential. The only exception is when the law requires us to act, for example if someone is at risk of harm.",
  },
  {
    q: "When should I see a lung specialist?",
    a: "If you have a cough lasting more than three weeks, breathlessness, wheezing, chest tightness, loud snoring with daytime tiredness, or a history of smoking.",
  },
  {
    q: "Can I see both doctors on the same day?",
    a: "Ask when you book and we will try to arrange it.",
  },
  {
    q: "Do you accept insurance?",
    a: "Not at the moment. We can provide bills and prescriptions for your own claims.",
  },
];

export default function Home() {
  return (
    <>
      <JsonLd
        data={graph([
          webSiteNode(),
          clinicNode(),
          physicianNode("pallavi"),
          physicianNode("anish"),
          medicalWebPageNode({
            path: "/",
            name: "Psychiatrist and Pulmonologist in East of Kailash, New Delhi",
            description:
              "Hoping Horizons Clinic: psychiatry and lung care under one roof in East of Kailash, New Delhi.",
          }),
          faqPageNode("/", HOME_FAQS),
        ])}
      />
      <HomePage />
    </>
  );
}
