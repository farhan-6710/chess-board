import { useState } from "react";
import { useCreateRoom } from "@/hooks/useCreateRoom";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { getPasswordError } from "@/lib/roomForm";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";

export default function CreateRoomForm() {
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(null);
  const { mutate, reset, isPending, error } = useCreateRoom();

  function handleSubmit(event) {
    event.preventDefault();
    // Clears the last answer from the server, so only current errors show
    reset();
    const nextError = getPasswordError(password);
    setPasswordError(nextError);
    if (!nextError) mutate({ password });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      <FormField
        label="Choose a password"
        hint="Your opponent needs it to join. Don't reuse a private one."
        error={passwordError}
        name="room-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {error && (
        <p role="alert" className="text-base text-destructive">
          {getErrorMessage(error)}
        </p>
      )}
      <SubmitButton isPending={isPending} pendingLabel="Creating room">
        Create room
      </SubmitButton>
    </form>
  );
}
