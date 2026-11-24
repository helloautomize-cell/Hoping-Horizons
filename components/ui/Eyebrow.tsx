export function Eyebrow({
  onDark = false,
  children,
}: {
  onDark?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className="eyebrow"
      style={onDark ? { color: "var(--amber)" } : undefined}
    >
      {children}
    </span>
  );
}
