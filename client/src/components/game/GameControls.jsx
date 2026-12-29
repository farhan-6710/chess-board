import { ArrowUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import GameStatus from "./GameStatus";

// Whose turn it is, and the actions needed during play. The rest is in the header's GameMenu
export default function GameControls(props) {
  const { game, viewerColor, canClaimDraw, onClaimDraw, onFlip } = props;
  const { playAgainLabel = "Play again", isPlayAgainDisabled, onPlayAgain } = props;

  return (
    <>
      <GameStatus game={game} viewerColor={viewerColor} />
      <div className="flex items-center gap-2">
        {game.result && (
          <Button onClick={onPlayAgain} disabled={isPlayAgainDisabled}>
            {playAgainLabel}
          </Button>
        )}
        {canClaimDraw && <Button onClick={onClaimDraw}>Claim draw</Button>}
        <Button variant="outline" onClick={onFlip} className="max-lg:px-0!">
          <ArrowUpDownIcon className="size-5" />
          <span className="max-lg:sr-only">Flip board</span>
        </Button>
      </div>
    </>
  );
}
