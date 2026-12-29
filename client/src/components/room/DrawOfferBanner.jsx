import { HandshakeIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import Banner from "./Banner";

// The opponent's offer. `onRespond(accept)` resolves when the server has answered
export default function DrawOfferBanner({ onRespond }) {
  const [isSending, setIsSending] = useState(false);

  async function respond(accept) {
    setIsSending(true);
    await onRespond(accept);
    setIsSending(false);
  }

  return (
    <Banner icon={HandshakeIcon} message="Draw offered.">
      <Button variant="outline" disabled={isSending} onClick={() => respond(false)}>
        Decline
      </Button>
      <Button disabled={isSending} onClick={() => respond(true)}>
        Accept
      </Button>
    </Banner>
  );
}
