"use client";

import { useMemo, useState } from "react";
import { Button } from "./Button";

export type SelfCheckBand = {
  min: number; // score threshold (inclusive)
  title: string;
  body: string;
  showCta?: boolean;
};

export type SelfCheckQuestion = {
  text: string;
  options: { label: string; score: number }[];
};

type Props = {
  questions: SelfCheckQuestion[];
  bands: SelfCheckBand[]; // evaluated from highest min down; first match wins
  resultLabel?: string;
  pendingTitle?: string;
  pendingBody?: string;
  cta?: { href: string; label: string };
  note?: string;
  className?: string;
};

// Generic screening check: segmented options per question, live meter and
// band result, optional Book link. Answers stay on the page; nothing is sent.
export function SelfCheck({
  questions,
  bands,
  resultLabel = "Your result",
  pendingTitle = "Answer the questions",
  pendingBody = "Your score will appear here, with what it may mean.",
  cta,
  note = "A screening question, not a diagnosis. Only a doctor can diagnose. If you are in crisis, call Tele-MANAS 14416.",
  className = "",
}: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  );

  const maxScore = useMemo(
    () =>
      questions.reduce(
        (t, q) => t + Math.max(...q.options.map((o) => o.score), 0),
        0,
      ),
    [questions],
  );
  const cells = maxScore + 1;
  const done = answers.every((a) => a !== null);
  const score = answers.reduce<number>((t, a) => t + (a ?? 0), 0);
  const band = done
    ? [...bands].sort((a, b) => b.min - a.min).find((b) => score >= b.min)
    : undefined;
  const answeredCount = answers.filter((a) => a !== null).length;

  return (
    <div className={`chk${className ? ` ${className}` : ""}`}>
      <div>
        {questions.map((q, qi) => (
          <div className="q" key={qi}>
            <p>{q.text}</p>
            <div className="seg" role="group" aria-label={`Question ${qi + 1}`}>
              {q.options.map((o) => (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={answers[qi] === o.score}
                  onClick={() =>
                    setAnswers((prev) =>
                      prev.map((a, k) => (k === qi ? o.score : a)),
                    )
                  }
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="res" aria-live="polite">
        <small>{resultLabel}</small>
        <div
          className="meter"
          aria-hidden="true"
          style={{ "--cells": cells } as React.CSSProperties}
        >
          {Array.from({ length: cells }, (_, i) => (
            <i key={i} className={done && i < score ? "on" : ""} />
          ))}
        </div>
        {done && band ? (
          <>
            <b>
              Score {score} of {maxScore}: {band.title}
            </b>
            <p>{band.body}</p>
            {band.showCta !== false && cta ? (
              <Button
                size="sm"
                href={cta.href}
                style={
                  {
                    marginTop: 16,
                    alignSelf: "flex-start",
                  } as React.CSSProperties
                }
              >
                {cta.label}
              </Button>
            ) : null}
          </>
        ) : (
          <>
            <b>{answeredCount > 0 ? "One more answer" : pendingTitle}</b>
            <p>{pendingBody}</p>
          </>
        )}
        <p className="note">{note}</p>
      </div>
      {/* Every result band, in the DOM for no-JS readers and crawlers. */}
      <div className="sr-only">
        <p>Possible results and what they may mean:</p>
        <ul>
          {bands.map((b) => (
            <li key={b.min}>
              <b>{b.title}.</b> {b.body}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
