// The server's address comes from client/.env.local (see .env.example)
export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const REQUEST_TYPE = {
  GET: "get",
  POST: "post",
};

export const API_URL = {
  CREATE_ROOM: { url: `${API_BASE_URL}/rooms`, type: REQUEST_TYPE.POST },
  // The service adds `/${roomId}/join`
  JOIN_ROOM: { url: `${API_BASE_URL}/rooms`, type: REQUEST_TYPE.POST },
  // The service adds `/${roomId}`
  GET_ROOM: { url: `${API_BASE_URL}/rooms`, type: REQUEST_TYPE.GET },
};
