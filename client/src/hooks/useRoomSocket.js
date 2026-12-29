import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL } from "@/constants/API";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { useToast } from "@/hooks/useToast";
import { isDrawDeclined, mergeSocketRoom, undoMove } from "@/lib/roomUpdates";
import { applyMove } from "@shared/chess/rules";
import { SOCKET_EVENTS } from "@shared/socketEvents";

const ACK_TIMEOUT_MS = 5000;
const NOT_CONNECTED_TOAST = { title: "You're not connected", description: "Try again in a moment", tone: "error" };
const NO_ANSWER_MESSAGE = "The server didn't answer";

// "refused" means that the server answered no. `refusedStatus` says why, as in the HTTP API
const CONNECTING = { state: "connecting", refusedStatus: null };
const CONNECTED = { state: "connected", refusedStatus: null };
const RECONNECTING = { state: "reconnecting", refusedStatus: null };

// Keeps the cached room up to date and sends this player's actions
export function useRoomSocket({ roomId, playerToken }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const socketRef = useRef(null);
  const [connection, setConnection] = useState(CONNECTING);
  const queryKey = QUERY_KEYS.ROOM(roomId);

  useEffect(() => {
    const socket = io(API_BASE_URL, { auth: { roomId, playerToken }, forceNew: true });
    socketRef.current = socket;

    socket.on(SOCKET_EVENTS.ROOM_UPDATED, (update) => {
      const queryKey = QUERY_KEYS.ROOM(roomId);
      if (isDrawDeclined(queryClient.getQueryData(queryKey), update)) {
        showToast({ title: "Draw declined", description: "Your opponent wants to play on" });
      }
      queryClient.setQueryData(queryKey, (room) => mergeSocketRoom(room, update));
      // Not on "connect": only now is it known who else is here
      setConnection(CONNECTED);
    });
    socket.on("disconnect", () => setConnection(RECONNECTING));
    socket.on("connect_error", (error) => {
      const refusedStatus = error.data?.status;
      // Without a status the server wasn't reached, and Socket.IO keeps trying by itself
      setConnection(refusedStatus ? { state: "refused", refusedStatus } : RECONNECTING);
    });

    return () => {
      socketRef.current = null;
      socket.off();
      socket.disconnect();
    };
  }, [roomId, playerToken, queryClient, showToast]);

  // Sends an action. Returns whether the server accepted it. When it didn't, shows why and
  // reads the room again
  async function send(event, ...data) {
    const socket = socketRef.current;
    // Socket.IO would keep the action and send it after reconnecting, when it may be wrong
    if (!socket?.connected) {
      showToast(NOT_CONNECTED_TOAST);
      return false;
    }

    const ack = await socket
      .timeout(ACK_TIMEOUT_MS)
      .emitWithAck(event, ...data)
      .catch(() => ({ ok: false, error: NO_ANSWER_MESSAGE }));
    // The player has left the page
    if (socketRef.current !== socket) return ack.ok;

    if (!ack.ok) {
      showToast({ title: ack.error, description: "You now see the latest position", tone: "error" });
      queryClient.invalidateQueries({ queryKey });
    }
    return ack.ok;
  }

  // The piece moves at once. If the server refuses, it goes back
  async function makeMove(move) {
    const roomBefore = queryClient.getQueryData(queryKey);
    const game = applyMove(roomBefore.game, move);
    if (!game) return;

    queryClient.setQueryData(queryKey, { ...roomBefore, game });
    const { moveCount } = roomBefore.game;
    const isAccepted = await send(SOCKET_EVENTS.MOVE_MAKE, { ...move, moveCount });
    if (!isAccepted) queryClient.setQueryData(queryKey, (room) => undoMove(room, roomBefore));
  }

  return {
    connection,
    reconnect: () => {
      setConnection(RECONNECTING);
      socketRef.current?.connect();
    },
    makeMove,
    claimDraw: () => send(SOCKET_EVENTS.DRAW_CLAIM),
    offerDraw: () => send(SOCKET_EVENTS.DRAW_OFFER),
    respondToDraw: (accept) => send(SOCKET_EVENTS.DRAW_RESPOND, { accept }),
    resign: () => send(SOCKET_EVENTS.GAME_RESIGN),
    claimWin: () => send(SOCKET_EVENTS.GAME_CLAIM_WIN),
    requestRematch: () => send(SOCKET_EVENTS.GAME_REMATCH),
  };
}
