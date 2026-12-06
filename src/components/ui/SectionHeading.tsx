import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  light?: boolean;
}

export function SectionHeading({ eyebrow, title, description, align = "center", light }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className={cn("text-sm font-semibold uppercase tracking-wider", light ? "text-gold-300" : "text-gold-600")}>
        {eyebrow}
      </p>
      <h2 className={cn("mt-2 text-3xl font-bold tracking-tight sm:text-4xl", light ? "text-white" : "text-navy-900")}>
        {title}
      </h2>
      {description && (
        <p className={cn("mt-4 text-base leading-relaxed sm:text-lg", light ? "text-navy-100" : "text-slate-600")}>
          {description}
        </p>
      )}
    </div>
  );
}
