import { createBrowserRouter } from "react-router";
import { ROUTES } from "@/constants/routes";
import ErrorPage from "@/pages/ErrorPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";

// The game pages are downloaded when they are first opened. Until then the previous page stays
const loadLocalGamePage = async () => ({ Component: (await import("@/pages/LocalGamePage")).default });
const loadOnlineGamePage = async () => ({ Component: (await import("@/pages/OnlineGamePage")).default });

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    // Opening a game's address directly shows the empty background for a moment
    hydrateFallbackElement: <></>,
    children: [
      { path: ROUTES.HOME, element: <HomePage /> },
      { path: ROUTES.LOCAL_GAME, lazy: loadLocalGamePage },
      { path: ROUTES.ONLINE_GAME(":roomId"), lazy: loadOnlineGamePage },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
