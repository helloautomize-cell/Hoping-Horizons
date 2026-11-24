export function Lede({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`lede${className ? ` ${className}` : ""}`}>{children}</p>
  );
}
