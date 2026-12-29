import { HandshakeIcon, HouseIcon, RotateCcwIcon } from "lucide-react";
import GameMenu from "./GameMenu";

export default function LocalGameMenu({ canAgreeDraw, canRestart, onAgreeDraw, onRestart, onLeave }) {
  const actions = [
    { label: "Agree to a draw", icon: HandshakeIcon, onSelect: onAgreeDraw, isDisabled: !canAgreeDraw },
    { label: "Restart", icon: RotateCcwIcon, onSelect: onRestart, isDisabled: !canRestart },
    { label: "Leave game", icon: HouseIcon, onSelect: onLeave },
  ];
  return <GameMenu actions={actions} />;
}
