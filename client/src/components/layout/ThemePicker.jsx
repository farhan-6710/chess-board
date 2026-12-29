import { useId } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// `renderSample(theme)` draws a small picture of the theme beside its name
export default function ThemePicker({ title, themes, value, onChange, renderSample }) {
  const titleId = useId();

  return (
    <section>
      <h3 id={titleId} className="mb-2 text-base font-medium">
        {title}
      </h3>
      <RadioGroup value={value} onValueChange={onChange} aria-labelledby={titleId}>
        {themes.map((theme) => (
          <Label
            key={theme.id}
            className="min-h-14 cursor-pointer gap-3 rounded-lg border px-3 text-base transition-colors hover:bg-muted has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent"
          >
            {renderSample(theme)}
            <span className="flex-1">{theme.name}</span>
            <RadioGroupItem value={theme.id} />
          </Label>
        ))}
      </RadioGroup>
    </section>
  );
}
