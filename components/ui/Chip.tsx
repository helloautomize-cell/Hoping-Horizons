"use client";

import { ICONS } from "@/lib/brand";

type Props = {
  pressed?: boolean;
  onToggle?: (pressed: boolean) => void;
  children: React.ReactNode;
  className?: string;
};

// .fc chip: inset outline pill with a tick circle. 44px min height for the
// dense-chip-row exception.
export function Chip({
  pressed = false,
  onToggle,
  children,
  className = "",
}: Props) {
  return (
    <button
      type="button"
      className={`fc${className ? ` ${className}` : ""}`}
      aria-pressed={pressed}
      onClick={onToggle ? () => onToggle(!pressed) : undefined}
    >
      <i dangerouslySetInnerHTML={{ __html: ICONS.TICK }} />
      {children}
    </button>
  );
}
