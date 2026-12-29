import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { ROUTES } from "@/constants/routes";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { writeStorage } from "@/lib/storage";
import { joinRoom } from "@/services/rooms";

// mutate({ roomId, password }): takes the free seat, saves it and opens the room
export function useJoinRoom() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return useMutation({
    mutationFn: joinRoom,
    onSuccess: ({ roomId, playerToken }) => {
      writeStorage(STORAGE_KEYS.PLAYER_TOKEN(roomId), playerToken);
      // From a shared link the room is already the current page: Back must not return to it
      navigate(ROUTES.ONLINE_GAME(roomId), { replace: pathname !== ROUTES.HOME });
    },
  });
}
