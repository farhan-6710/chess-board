import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { ROUTES } from "@/constants/routes";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { writeStorage } from "@/lib/storage";
import { createRoom } from "@/services/rooms";

// mutate({ password }): makes the room, saves your seat and opens it
export function useCreateRoom() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: createRoom,
    onSuccess: ({ roomId, playerToken }) => {
      writeStorage(STORAGE_KEYS.PLAYER_TOKEN(roomId), playerToken);
      navigate(ROUTES.ONLINE_GAME(roomId));
    },
  });
}
