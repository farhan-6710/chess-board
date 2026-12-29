import { MenuIcon } from "lucide-react";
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
        <Button variant="ghost" aria-label="Game menu" className="max-lg:px-0!">
          <MenuIcon className="size-5" />
          <span className="hidden panel:inline">Menu</span>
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
