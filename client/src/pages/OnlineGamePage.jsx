import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import JoinRoomScreen from "@/components/room/JoinRoomScreen";
import OnlineRoom from "@/components/room/OnlineRoom";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { cleanRoomId } from "@/lib/roomForm";
import { readStorage } from "@/lib/storage";

// A saved seat opens the room. Without one, this is where a shared link lets you join
export default function OnlineGamePage() {
  const roomId = cleanRoomId(useParams().roomId);
  const queryClient = useQueryClient();
  const [playerToken, setPlayerToken] = useState(() => readStorage(STORAGE_KEYS.PLAYER_TOKEN(roomId)));

  function openSeat(seat) {
    // What an earlier, refused seat may have left behind
    queryClient.removeQueries({ queryKey: QUERY_KEYS.ROOM(roomId) });
    setPlayerToken(seat.playerToken);
  }

  if (!playerToken) return <JoinRoomScreen roomId={roomId} onJoined={openSeat} />;
  // The key gives a new seat a new query and a new connection
  return <OnlineRoom key={playerToken} roomId={roomId} playerToken={playerToken} onJoined={openSeat} />;
}
