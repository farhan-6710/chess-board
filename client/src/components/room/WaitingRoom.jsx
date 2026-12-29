import { CopyIcon, Share2Icon } from "lucide-react";
import { toast } from "sonner";
import AppHeader from "@/components/layout/AppHeader";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import ConnectionBanner from "./ConnectionBanner";

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(successMessage);
  } catch {
    // Blocked by the browser, or the page isn't on https
    toast.error("Copying didn't work. Select the room ID and copy it yourself.");
  }
}

// Phones have a share menu. Elsewhere the link is copied
async function shareRoom(roomId) {
  const url = window.location.origin + ROUTES.ONLINE_GAME(roomId);
  if (!navigator.share) {
    await copyText(url, "Link copied");
    return;
  }
  try {
    await navigator.share({ title: `Chess room ${roomId}`, url });
  } catch (error) {
    // Closing the share menu is not a failure
    if (error.name !== "AbortError") await copyText(url, "Link copied");
  }
}

// Until the second player joins
export default function WaitingRoom({ roomId, socket }) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-md px-4 py-6 sm:py-10">
        <ConnectionBanner connection={socket.connection} onRetry={socket.reconnect} />
        <div className="reveal-rise mt-4 text-center">
          <h1 className="text-3xl font-semibold text-balance">Waiting for your opponent</h1>
          <p className="mt-2 text-lg text-pretty text-muted-foreground">
            Send them the room ID or the link, and the password you chose. The game starts when they join.
          </p>
          <div className="mt-7 rounded-lg border bg-card px-4 py-6">
            <p className="text-muted-foreground">Room ID</p>
            {/* The indent balances the space after the last letter */}
            <p className="mt-1 indent-[0.2em] font-heading text-5xl font-bold tracking-[0.2em] tabular-nums select-all">
              {roomId}
            </p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => copyText(roomId, "Room ID copied")}>
              <CopyIcon className="size-5" />
              Copy ID
            </Button>
            <Button onClick={() => shareRoom(roomId)}>
              <Share2Icon className="size-5" />
              Share link
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
