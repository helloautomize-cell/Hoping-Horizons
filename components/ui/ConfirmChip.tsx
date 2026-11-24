export function ConfirmChip({ children }: { children?: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") return null;
  return <span className="confirm">? {children}</span>;
}
