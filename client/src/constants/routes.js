export const ROUTES = {
  HOME: "/",
  LOCAL_GAME: "/local",
  ONLINE_GAME: (roomId) => `/rooms/${roomId}`,
};
