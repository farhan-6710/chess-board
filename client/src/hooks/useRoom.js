import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { mergeFetchedRoom } from "@/lib/roomUpdates";
import { getRoom } from "@/services/rooms";

// The room as this player sees it. After the first answer, useRoomSocket keeps it up to date
export function useRoom({ roomId, playerToken }) {
  const queryClient = useQueryClient();
  const queryKey = QUERY_KEYS.ROOM(roomId);

  return useQuery({
    queryKey,
    queryFn: async () => {
      const fetchedRoom = await getRoom({ roomId, playerToken });
      // The socket may have been faster
      return mergeFetchedRoom(queryClient.getQueryData(queryKey), fetchedRoom);
    },
    // A refusal stays a refusal: only a server or network failure is worth another try
    retry: (failureCount, error) => failureCount < 1 && !(error.response?.status < 500),
    staleTime: Infinity,
    refetchOnReconnect: false,
    // Leaving the page forgets the room, so coming back never starts from an old position
    gcTime: 0,
  });
}
