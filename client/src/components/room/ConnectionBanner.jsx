import { ServerCrashIcon, WifiOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Banner from "./Banner";

// This player's own connection. Shows nothing while it works
export default function ConnectionBanner({ connection, onRetry }) {
  if (connection.state === "reconnecting") {
    return <Banner icon={WifiOffIcon} message="Connection lost. Reconnecting…" />;
  }
  // The server refused because of its own problem. Socket.IO doesn't try again after a refusal
  if (connection.state === "refused") {
    return (
      <Banner icon={ServerCrashIcon} message="The server has a problem. Your seat is saved.">
        <Button onClick={onRetry}>Try again</Button>
      </Banner>
    );
  }
  return null;
}
