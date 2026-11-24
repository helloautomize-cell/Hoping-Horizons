import { ICONS } from "@/lib/brand";

type Props = {
  name: string;
  className?: string;
  size?: number;
};

// Renders a named icon from the brand icon set (NAME|svg entries).
// Decorative by default; wrap with a label where it carries meaning.
export function Icon({ name, className, size }: Props) {
  const svg = ICONS[name];
  if (!svg) return null;
  return (
    <span
      className={`icon${className ? ` ${className}` : ""}`}
      style={size ? { width: size, height: size } : undefined}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
