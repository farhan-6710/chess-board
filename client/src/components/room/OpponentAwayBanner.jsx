import { UnplugIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CLAIM_WIN_DELAY_MS } from "@shared/roomLimits";
import Banner from "./Banner";

// Shown only while the opponent is away, so every absence starts a new wait. The server decides.
// It noticed the disconnection first, so by the time the button appears, the claim is allowed
export default function OpponentAwayBanner({ onClaimWin }) {
  const [canClaim, setCanClaim] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setCanClaim(true), CLAIM_WIN_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!canClaim) {
    return <Banner icon={UnplugIcon} message="Opponent away. You can claim the win after a minute." />;
  }
  return (
    <Banner icon={UnplugIcon} message="Opponent still away.">
      <Button onClick={onClaimWin}>Claim win</Button>
    </Banner>
  );
}
