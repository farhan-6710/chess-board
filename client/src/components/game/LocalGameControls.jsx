import { ArrowUpDownIcon, HandshakeIcon, HouseIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getClaimableDraw } from "@shared/chess/rules";
import GameMenu from "./GameMenu";
import GameStatus from "./GameStatus";

export default function LocalGameControls(props) {
  const { game, canAgreeDraw, onFlip, onClaimDraw, onAgreeDraw, onRestart, onPlayAgain, onLeave } = props;

  const menuActions = [
    { label: "Agree to a draw", icon: HandshakeIcon, onSelect: onAgreeDraw, isDisabled: !canAgreeDraw },
    { label: "Restart", icon: RotateCcwIcon, onSelect: onRestart, isDisabled: game.moveCount === 0 },
    { label: "Leave game", icon: HouseIcon, onSelect: onLeave },
  ];

  return (
    <>
      <GameStatus game={game} />
      <div className="flex items-center gap-2">
        {game.result && <Button onClick={onPlayAgain}>Play again</Button>}
        {getClaimableDraw(game) && <Button onClick={onClaimDraw}>Claim draw</Button>}
        <Button variant="outline" onClick={onFlip} className="max-lg:px-0!">
          <ArrowUpDownIcon className="size-5" />
          <span className="max-lg:sr-only">Flip board</span>
        </Button>
        <GameMenu actions={menuActions} />
      </div>
    </>
  );
}
