import { Settings2Icon } from "lucide-react";
import { useTheme } from "next-themes";
import PieceIcon from "@/components/pieces/PieceIcon";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useBoardThemes } from "@/hooks/useBoardThemes";
import { COLORS, PIECE_TYPES } from "@shared/chess/constants";
import { BRAND } from "../../../brand_manifest";
import ThemePicker from "./ThemePicker";
import ThemePreview from "./ThemePreview";

export default function SettingsSheet() {
  const { theme, setTheme } = useTheme();
  const { boardTheme, pieceTheme, changeBoardTheme, changePieceTheme } = useBoardThemes();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Settings">
          <Settings2Icon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader className="pb-0">
          <SheetTitle className="text-xl">Settings</SheetTitle>
          <SheetDescription>Saved on this device.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-4 pb-6">
          <ThemePreview />
          <Label className="min-h-11 cursor-pointer justify-between text-base">
            Dark mode
            <Switch checked={theme !== "light"} onCheckedChange={(isDark) => setTheme(isDark ? "dark" : "light")} />
          </Label>
          <ThemePicker
            title="Board"
            themes={BRAND.boardThemes}
            value={boardTheme}
            onChange={changeBoardTheme}
            renderSample={(sample) => (
              <span aria-hidden="true" data-board={sample.id} className="flex overflow-hidden rounded-sm">
                <span className="size-7 bg-board-light" />
                <span className="size-7 bg-board-dark" />
              </span>
            )}
          />
          <ThemePicker
            title="Pieces"
            themes={BRAND.pieceThemes}
            value={pieceTheme}
            onChange={changePieceTheme}
            renderSample={(sample) => (
              <span data-pieces={sample.id} className="flex rounded-sm bg-board-dark">
                <PieceIcon type={PIECE_TYPES.KNIGHT} color={COLORS.WHITE} className="size-9" />
                <PieceIcon type={PIECE_TYPES.KNIGHT} color={COLORS.BLACK} className="size-9" />
              </span>
            )}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
