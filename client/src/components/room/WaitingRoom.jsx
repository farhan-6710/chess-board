import { CopyIcon, Share2Icon } from "lucide-react";
import AppHeader from "@/components/layout/AppHeader";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useToast } from "@/hooks/useToast";
import ConnectionBanner from "./ConnectionBanner";

// Returns the toast that says how it went
async function copyText(text, title) {
  try {
    await navigator.clipboard.writeText(text);
    return { title, description: "Send it to your opponent", tone: "success" };
  } catch {
    // Blocked by the browser, or the page isn't on https
    return { title: "Copying didn't work", description: "Select the room ID and copy it yourself", tone: "error" };
  }
}

// Phones have a share menu. Elsewhere the link is copied, which returns a toast
async function shareRoom(roomId) {
  const url = window.location.origin + ROUTES.ONLINE_GAME(roomId);
  if (!navigator.share) return copyText(url, "Link copied");
  try {
    await navigator.share({ title: `Chess room ${roomId}`, url });
  } catch (error) {
    // Closing the share menu is not a failure
    if (error.name !== "AbortError") return copyText(url, "Link copied");
  }
  return null;
}

// Until the second player joins
export default function WaitingRoom({ roomId, socket }) {
  const { showToast } = useToast();

  async function shareLink() {
    const toast = await shareRoom(roomId);
    if (toast) showToast(toast);
  }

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
            <Button variant="outline" onClick={async () => showToast(await copyText(roomId, "Room ID copied"))}>
              <CopyIcon className="size-5" />
              Copy ID
            </Button>
            <Button onClick={shareLink}>
              <Share2Icon className="size-5" />
              Share link
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
