import axios from "axios";
import { API_URL } from "@/constants/API";

// Both return { roomId, playerToken }
export const createRoom = async ({ password }) => {
  const res = await axios({
    url: API_URL.CREATE_ROOM.url,
    method: API_URL.CREATE_ROOM.type,
    data: { password },
  });
  return res.data;
};

export const joinRoom = async ({ roomId, password }) => {
  const res = await axios({
    url: `${API_URL.JOIN_ROOM.url}/${encodeURIComponent(roomId)}/join`,
    method: API_URL.JOIN_ROOM.type,
    data: { password },
  });
  return res.data;
};

// Returns the RoomState
export const getRoom = async ({ roomId, playerToken }) => {
  const res = await axios({
    url: `${API_URL.GET_ROOM.url}/${encodeURIComponent(roomId)}`,
    method: API_URL.GET_ROOM.type,
    headers: { Authorization: `Bearer ${playerToken}` },
  });
  return res.data;
};
