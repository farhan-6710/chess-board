import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// A labelled input with its error below. Other props go to the input
export default function FormField({ label, hint, error, ...inputProps }) {
  const id = useId();
  const noteId = `${id}-note`;

  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-base">
        {label}
      </Label>
      <Input
        id={id}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        aria-describedby={noteId}
        {...inputProps}
      />
      <p id={noteId} role={error ? "alert" : undefined} className={error ? "text-destructive" : "text-muted-foreground"}>
        {error ?? hint}
      </p>
    </div>
  );
}
