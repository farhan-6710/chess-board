import Chessboard from "@/components/board/Chessboard";
import GameLayout from "@/components/game/GameLayout";
import GameStatus from "@/components/game/GameStatus";
import PlayerBar from "@/components/game/PlayerBar";
import Phantom from "@/components/shared/Phantom";
import { COLORS } from "@shared/chess/constants";
import { createGame } from "@shared/chess/rules";

const GAME = createGame();

// The real layout with a new game in it, for Phantom to shimmer over
export default function RoomSkeleton() {
  return (
    <Phantom>
      <GameLayout
        opponentBar={<PlayerBar game={GAME} name="Opponent" color={COLORS.BLACK} />}
        board={<Chessboard game={GAME} />}
        playerBar={<PlayerBar game={GAME} name="You" color={COLORS.WHITE} />}
        controls={<GameStatus game={GAME} />}
      />
    </Phantom>
  );
}
