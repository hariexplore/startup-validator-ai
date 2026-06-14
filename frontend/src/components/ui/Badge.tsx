import { cn } from "@/lib/utils";

interface Props {
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export function Badge({ children, color, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold",
        className
      )}
      style={color ? { color, backgroundColor: `${color}18`, border: `1px solid ${color}40` } : undefined}
    >
      {children}
    </span>
  );
}
