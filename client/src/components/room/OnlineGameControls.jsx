import { ArrowUpDownIcon, FlagIcon, HandshakeIcon, HouseIcon } from "lucide-react";
import GameMenu from "@/components/game/GameMenu";
import GameStatus from "@/components/game/GameStatus";
import { Button } from "@/components/ui/button";
import { agreeDraw, getClaimableDraw } from "@shared/chess/rules";

export default function OnlineGameControls(props) {
  const { room, isConnected, rematch } = props;
  const { onFlip, onOfferDraw, onClaimDraw, onResign, onRematch, onLeave } = props;
  const { game, yourColor, drawOfferedBy } = room;

  const canPlay = isConnected && !game.result;
  const canClaimDraw = canPlay && game.turn === yourColor && getClaimableDraw(game) !== null;
  const canOfferDraw = canPlay && !drawOfferedBy && agreeDraw(game) !== null;

  const menuActions = [
    { label: "Flip board", icon: ArrowUpDownIcon, onSelect: onFlip },
    { label: "Offer a draw", icon: HandshakeIcon, onSelect: onOfferDraw, isDisabled: !canOfferDraw },
    { label: "Resign", icon: FlagIcon, onSelect: onResign, isDisabled: !canPlay, isDestructive: true },
    { label: "Leave game", icon: HouseIcon, onSelect: onLeave },
  ];

  return (
    <>
      <GameStatus game={game} viewerColor={yourColor} />
      <div className="flex items-center gap-2">
        {game.result && (
          <Button onClick={onRematch} disabled={rematch.isDisabled}>
            {rematch.label}
          </Button>
        )}
        {canClaimDraw && <Button onClick={onClaimDraw}>Claim draw</Button>}
        <GameMenu actions={menuActions} />
      </div>
    </>
  );
}
