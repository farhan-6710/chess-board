import { useEffect } from "react";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { useRoom } from "@/hooks/useRoom";
import { useRoomSocket } from "@/hooks/useRoomSocket";
import { removeStorage } from "@/lib/storage";
import JoinRoomScreen from "./JoinRoomScreen";
import OnlineGame from "./OnlineGame";
import RoomError from "./RoomError";
import RoomSkeleton from "./RoomSkeleton";
import WaitingRoom from "./WaitingRoom";

const NO_SEAT = 401;
const NO_ROOM = 404;

// `onJoined` gets { roomId, playerToken } when a refused player joins again
export default function OnlineRoom({ roomId, playerToken, onJoined }) {
  const { data: room, error, refetch } = useRoom({ roomId, playerToken });
  const socket = useRoomSocket({ roomId, playerToken });

  // Only these two answers mean that the seat is gone. Any other failure keeps it
  const refusal = [error?.response?.status, socket.connection.refusedStatus].find(
    (status) => status === NO_SEAT || status === NO_ROOM,
  );
  useEffect(() => {
    if (refusal) removeStorage(STORAGE_KEYS.PLAYER_TOKEN(roomId));
  }, [refusal, roomId]);

  function retry() {
    refetch();
    socket.reconnect();
  }

  if (refusal === NO_SEAT) return <JoinRoomScreen roomId={roomId} isSeatLost onJoined={onJoined} />;
  if (refusal === NO_ROOM) {
    return (
      <RoomError
        title="This room is gone"
        message={`Room ${roomId} no longer exists. Rooms close after an hour without an opponent, or a day without a move.`}
      />
    );
  }
  if (!room && error) {
    return (
      <RoomError
        title="Can't open the room"
        message="The server can't be reached right now. Your seat is saved, so try again in a moment."
        onRetry={retry}
      />
    );
  }
  if (!room) return <RoomSkeleton />;
  if (!room.opponentJoined) return <WaitingRoom roomId={roomId} socket={socket} />;
  return <OnlineGame room={room} socket={socket} />;
}
