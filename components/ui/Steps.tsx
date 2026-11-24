type Step = { title: React.ReactNode; body: React.ReactNode; time?: string };

// Numbered steps with a time chip per step (.steps, serif numerals).
export function Steps({
  items,
  className = "",
}: {
  items: Step[];
  className?: string;
}) {
  return (
    <ol className={`steps${className ? ` ${className}` : ""}`}>
      {items.map((s, i) => (
        <li key={i}>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
          {s.time ? <span className="t">{s.time}</span> : null}
        </li>
      ))}
    </ol>
  );
}
