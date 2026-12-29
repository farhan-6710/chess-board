import { LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SubmitButton({ isPending, pendingLabel, children }) {
  return (
    <Button type="submit" disabled={isPending} className="w-full">
      {isPending && <LoaderCircleIcon className="size-5 animate-spin" />}
      {isPending ? pendingLabel : children}
    </Button>
  );
}
