// FAQ Q/A for designed-page FAQPage JSON-LD.
import { siteConfig } from "./site-config";

export const DESIGNED_FAQS: Record<string, { q: string; a: string }[]> = {
  "/psychiatry/": [
    {
      q: "What is the difference between a psychiatrist and a psychologist?",
      a: "A psychiatrist is a medical doctor who can diagnose, prescribe medicines and offer therapy. A psychologist offers therapy and testing but does not prescribe. Dr. Pallavi is a psychiatrist who has pursued additional professional coursework in Cognitive Behavioural Therapy (CBT) through the Beck Institute, Philadelphia, so both kinds of help are available in one place.",
    },
    {
      q: "Do I need a referral?",
      a: "No. You can book directly by phone, WhatsApp or online.",
    },
    {
      q: "Will I have to take medicine?",
      a: "Not necessarily. Many people do well with therapy and simple skills alone. If medicine could help, Dr. Pallavi will explain why, what to expect and for how long, and you decide together.",
    },
    {
      q: "Can a family member come with me?",
      a: "Yes, if you would like them to. Part of the visit may be just you and the doctor, so you can speak freely.",
    },
    {
      q: "Do you see children and teenagers?",
      a: "Yes, through our child and teen mental health service, with parents involved. Age range",
    },
    {
      q: "Can I see Dr. Pallavi online?",
      a: "Follow-ups can often happen by video. We prefer a first visit in person when possible.",
    },
  ],
  "/pulmonology/": [
    {
      q: "What does a pulmonologist do that a general physician does not?",
      a: "A pulmonologist, or chest physician, specialises in the lungs and breathing. That means deeper experience with long-term conditions like asthma, COPD and lung scarring, with breathing tests and sleep studies, and with procedures like bronchoscopy.",
    },
    {
      q: "What should I bring to my first visit?",
      a: "Any chest X-rays or CT scans (the films or the CD, not just the report), recent blood tests, and every inhaler and medicine you use. Bringing the inhalers lets us check your technique.",
    },
    {
      q: "Are inhalers addictive, or full of steroids?",
      a: "Inhalers are not addictive. Some contain a steroid, but the dose is small and goes straight to the lungs, so it is much lower than steroid tablets. Dr. Anish will explain what is in yours and why.",
    },
    {
      q: "Is TB curable?",
      a: "Yes. TB is curable when the full course of medicines is taken, usually for at least six months. Stopping early can make it harder to treat, so we support you through the whole course.",
    },
    {
      q: "Are breathing tests done at the clinic?",
      a: "Simple tests can be done during your visit, and others are arranged at a partner lab or hospital. We tell you exactly where and why before you go.",
    },
    {
      q: "Do you see children?",
      a: "Dr. Anish mainly sees adults and teenagers. Please call us about younger children.",
    },
  ],
  "/doctors/": [
    {
      q: "Do I need a referral to see either doctor?",
      a: "No. You can book either doctor directly by phone, WhatsApp or online.",
    },
    {
      q: "Can I see both doctors on the same day?",
      a: "Often, yes, when both are in clinic. Tell us when you book.",
    },
    {
      q: "Will my lung doctor know about my mental health?",
      a: "Only if you agree. Mental health records are confidential under the Mental Healthcare Act, 2017, and are shared between the two doctors only with your consent.",
    },
  ],
  "/doctors/dr-pallavi-rajhans/": [
    {
      q: "Is Dr. Pallavi a psychiatrist or a psychologist?",
      a: "A psychiatrist: a medical doctor who can diagnose, prescribe and offer therapy. She has also pursued additional professional coursework in CBT through the Beck Institute, Philadelphia, so talking therapy and medicine are available with one doctor.",
    },
    {
      q: "Does she see children and teenagers?",
      a: "Yes. She is certified in child and adolescent psychiatry (IACAM), and parents are involved in care. Age range",
    },
    {
      q: "Can I see her online?",
      a: "Follow-ups often work well by video. A first visit in person is preferred when possible.",
    },
    {
      q: "Will what I say stay private?",
      a: "Yes. Consultations are confidential under the Mental Healthcare Act, 2017. The only exception is a serious risk of harm, as the law requires.",
    },
  ],
  "/doctors/dr-anish-kumar/": [
    {
      q: "What should I bring to my first visit?",
      a: "Every inhaler and medicine you use, and any chest X-rays or CT scans (the films or the CD, not just the report), plus recent blood tests.",
    },
    {
      q: "Does he do bronchoscopy at the clinic?",
      a: "Bronchoscopy is done in a hospital procedure room. Dr. Anish will explain where and how before booking.",
    },
    {
      q: "Does he treat TB?",
      a: "Yes. TB is curable with the full course of medicines, and he supports you through the whole course.",
    },
    {
      q: "Can he help me quit smoking?",
      a: "Yes, together with Dr. Pallavi, who can help with the craving and the habit while Dr. Anish looks after your lungs.",
    },
  ],
  "/mind-and-lungs/": [
    {
      q: 'Does seeing a psychiatrist mean my breathlessness is "in my head"?',
      a: "No. The breathlessness is real. Anxiety and lung conditions affect each other through the body, and treating both usually helps more than treating one.",
    },
    {
      q: "Can I see both doctors on the same day?",
      a: "Often, yes, when both are in clinic. Tell us when you book.",
    },
    {
      q: "Are anxiety medicines safe with my lung condition?",
      a: "Some are better suited than others. That is exactly why the two doctors check your medicines together before anything is started.",
    },
    {
      q: "I had COVID and still feel breathless and anxious. Is this for me?",
      a: "Yes. Lingering breathlessness after an infection deserves a lung check, and the worry and poor sleep that often come with it can be treated too.",
    },
  ],
  "/first-visit/": [
    {
      q: "Will I be given medicine at my first visit?",
      a: "Not always. Many people start with therapy, skills or tests. If medicine could help, the doctor explains the options and you decide together.",
    },
    {
      q: "Can I bring a family member?",
      a: "Yes. They can join for all of the visit or part of it. Some of the conversation may be just you and the doctor.",
    },
    {
      q: "I feel nervous about coming. Is that normal?",
      a: "Very. Many people feel that way before a first visit, especially to a psychiatrist. You only share what you are ready to, and you can say you feel nervous. It helps.",
    },
    {
      q: "Do I need to stop eating before tests?",
      a: "Not for a first visit. If a fasting blood test is needed, we will tell you before the day.",
    },
  ],
  "/contact/": [
    {
      q: "Can I walk in without booking?",
      a: "Yes, walk-ins are welcome. Calling or WhatsApp ahead just means a doctor is free when you arrive, so your visit is quicker",
    },
    {
      q: "Is there a separate number for each doctor?",
      a: `No. ${siteConfig.phone.display} is the clinic number for both doctors. The front desk books visits and passes on messages.`,
    },
    {
      q: "Can I send my reports before the visit?",
      a: "Yes, by email or WhatsApp Bring the originals or printouts on the day too.",
    },
    {
      q: "Do you answer on Sundays?",
      a: "The clinic is closed on Sundays. Messages are answered on the next clinic day. In a crisis, call 112, 108 or Tele-MANAS 14416.",
    },
  ],
};
