type Props = {
  variant?: "cream" | "sand" | "white" | "night" | "amber";
  className?: string;
  children: React.ReactNode;
};

export function Card({ variant = "cream", className = "", children }: Props) {
  return (
    <div className={`card card-${variant}${className ? ` ${className}` : ""}`}>
      {children}
    </div>
  );
}
