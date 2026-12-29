import { EllipsisIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// `actions` is a list of { label, icon, onSelect, isDisabled, isDestructive }
export default function GameMenu({ actions }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Game menu">
          <EllipsisIcon className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {actions.map(({ label, icon: Icon, onSelect, isDisabled, isDestructive }) => (
          <DropdownMenuItem
            key={label}
            onSelect={onSelect}
            disabled={isDisabled}
            variant={isDestructive ? "destructive" : "default"}
          >
            <Icon />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
