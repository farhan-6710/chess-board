import { useNavigate } from "react-router";
import BoardArtwork from "@/components/home/BoardArtwork";
import ModeCard from "@/components/home/ModeCard";
import MultiplayerDialog from "@/components/home/MultiplayerDialog";
import AppHeader from "@/components/layout/AppHeader";
import { ROUTES } from "@/constants/routes";
import { useToast } from "@/hooks/useToast";
import { COLORS, PIECE_TYPES } from "@shared/chess/constants";
import { BRAND } from "../../brand_manifest";

export default function HomePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  return (
    <div className="flex min-h-dvh flex-col overflow-hidden">
      <AppHeader />
      <main className="mx-auto grid w-full max-w-400 flex-1 content-start gap-10 px-4 pt-6 sm:px-6 lg:grid-cols-[minmax(0,30rem)_1fr] lg:content-center lg:gap-16 lg:py-8 xl:gap-24 xl:px-12">
        <div className="reveal-rise flex flex-col justify-center">
          <h1 className="text-5xl leading-none font-bold tracking-tight text-balance sm:text-6xl xl:text-7xl">
            {BRAND.tagline}
          </h1>
          <p className="mt-3 mb-7 text-lg text-pretty text-muted-foreground sm:text-xl">{BRAND.description}</p>
          <div className="flex flex-col gap-3">
            <MultiplayerDialog>
              <ModeCard
                title="Multiplayer"
                description="Make a private room and share it, or join a friend's."
                piece={{ type: PIECE_TYPES.QUEEN, color: COLORS.WHITE }}
                isOnDarkSquare
              />
            </MultiplayerDialog>
            <ModeCard
              title="Local multiplayer"
              description="Two players, one device."
              piece={{ type: PIECE_TYPES.KNIGHT, color: COLORS.BLACK }}
              onClick={() => navigate(ROUTES.LOCAL_GAME)}
            />
            <ModeCard
              title="Practice"
              description="Play on your own. Coming soon."
              piece={{ type: PIECE_TYPES.PAWN, color: COLORS.WHITE }}
              isOnDarkSquare
              onClick={() => showToast({ title: "Practice is coming soon", description: "Try Local multiplayer for now" })}
            />
          </div>
        </div>

        {/* On phones only the top of the board shows, below the options */}
        <div className="reveal-rise h-40 [animation-delay:120ms] sm:h-auto lg:flex lg:justify-end">
          <BoardArtwork className="w-full lg:max-w-[min(100%,82dvh)]" />
        </div>
      </main>
    </div>
  );
}
