import { useState } from "react";
import { useNavigate } from "react-router";
import { ROUTES } from "@/constants/routes";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { useJoinRoom } from "@/hooks/useJoinRoom";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { cleanRoomId, getPasswordError, getRoomIdError } from "@/lib/roomForm";
import { readStorage } from "@/lib/storage";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";

// With `roomId` (a shared link) only the password is asked. `onJoined` gets
// { roomId, playerToken } once the seat is saved
export default function JoinRoomForm({ roomId: fixedRoomId, onJoined }) {
  const navigate = useNavigate();
  const [roomIdText, setRoomIdText] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ roomId: null, password: null });
  const { mutate, reset, isPending, error } = useJoinRoom();

  function handleSubmit(event) {
    event.preventDefault();
    // Clears the last answer from the server, so only current errors show
    reset();
    const roomId = cleanRoomId(fixedRoomId ?? roomIdText);

    // This browser already has a seat in that room, so no password is needed
    if (!fixedRoomId && readStorage(STORAGE_KEYS.PLAYER_TOKEN(roomId))) {
      navigate(ROUTES.ONLINE_GAME(roomId));
      return;
    }

    const nextErrors = {
      roomId: fixedRoomId ? null : getRoomIdError(roomId),
      password: getPasswordError(password),
    };
    setErrors(nextErrors);
    if (nextErrors.roomId || nextErrors.password) return;
    mutate({ roomId, password }, { onSuccess: onJoined });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      {!fixedRoomId && (
        <FormField
          label="Room ID"
          hint="Six letters and numbers."
          error={errors.roomId}
          name="room-id"
          value={roomIdText}
          onChange={(event) => setRoomIdText(event.target.value)}
          className="font-semibold tracking-[0.25em] uppercase tabular-nums"
        />
      )}
      <FormField
        label="Password"
        hint="The one the room was made with."
        error={errors.password}
        type="password"
        name="room-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {error && (
        <p role="alert" className="text-base text-destructive">
          {getErrorMessage(error)}
        </p>
      )}
      <SubmitButton isPending={isPending} pendingLabel="Joining room">
        Join room
      </SubmitButton>
    </form>
  );
}
