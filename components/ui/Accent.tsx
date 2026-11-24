// One serif italic accent per heading (Instrument Serif italic, stone).
export function Accent({ children }: { children: React.ReactNode }) {
  return <span className="it">{children}</span>;
}
