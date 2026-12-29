import { FlagIcon, HandshakeIcon, HouseIcon } from "lucide-react";
import GameMenu from "@/components/game/GameMenu";
import { agreeDraw } from "@shared/chess/rules";

// `canPlay` is false while disconnected and after the end
export default function OnlineGameMenu({ room, canPlay, onOfferDraw, onResign, onLeave }) {
  const canOfferDraw = canPlay && !room.drawOfferedBy && agreeDraw(room.game) !== null;

  const actions = [
    { label: "Offer a draw", icon: HandshakeIcon, onSelect: onOfferDraw, isDisabled: !canOfferDraw },
    { label: "Resign", icon: FlagIcon, onSelect: onResign, isDisabled: !canPlay, isDestructive: true },
    { label: "Leave game", icon: HouseIcon, onSelect: onLeave },
  ];
  return <GameMenu actions={actions} />;
}
