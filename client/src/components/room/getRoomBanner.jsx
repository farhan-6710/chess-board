import { getOppositeColor } from "@shared/chess/rules";
import ConnectionBanner from "./ConnectionBanner";
import DrawOfferBanner from "./DrawOfferBanner";
import OpponentAwayBanner from "./OpponentAwayBanner";

// There is room for one banner, so the most urgent wins. Null when there is nothing to say.
// Called as a function, because GameLayout has to know whether there is a banner
export function getRoomBanner(room, socket) {
  const { state } = socket.connection;
  if (state === "reconnecting" || state === "refused") {
    return <ConnectionBanner connection={socket.connection} onRetry={socket.reconnect} />;
  }
  if (state !== "connected" || room.game.result) return null;

  const opponent = getOppositeColor(room.yourColor);
  if (room.drawOfferedBy === opponent) return <DrawOfferBanner onRespond={socket.respondToDraw} />;
  if (!room.connected[opponent]) return <OpponentAwayBanner onClaimWin={socket.claimWin} />;
  return null;
}
