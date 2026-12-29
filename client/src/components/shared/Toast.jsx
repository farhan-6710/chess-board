import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  info: "bg-primary/15 text-primary",
  success: "bg-primary text-primary-foreground",
  error: "bg-destructive/15 text-destructive",
};

// Shown by useToast. `isDecorative` hides it from screen readers, for news they already get elsewhere
export default function Toast({ title, description, icon, tone, isDecorative }) {
  return (
    <div
      aria-hidden={isDecorative}
      className="toast-card pointer-events-auto flex w-fit items-center gap-3 rounded-xl border bg-popover py-1.5 pr-4 pl-1.5 text-popover-foreground shadow-lg shadow-black/25"
    >
      <span
        className={cn(
          "flex size-9 shrink-0 animate-in items-center justify-center overflow-hidden rounded-lg duration-300 zoom-in-50 [&>svg:not(.piece)]:size-5",
          TONE_CLASSES[tone],
        )}
      >
        {icon}
      </span>
      <p className="min-w-0">
        <span className="block font-heading text-base leading-tight font-semibold">{title}</span>
        {description && <span className="block text-sm leading-tight text-pretty text-muted-foreground">{description}</span>}
      </p>
    </div>
  );
}
