import JoinRoomForm from "@/components/home/JoinRoomForm";
import AppHeader from "@/components/layout/AppHeader";

// For someone who opens a shared room link and has no seat in the room yet
export default function JoinRoomScreen({ roomId, isSeatLost, onJoined }) {
  return (
    <>
      <AppHeader />
      <main className="reveal-rise mx-auto w-full max-w-md px-4 py-10">
        <h1 className="text-3xl font-semibold text-balance">Join room {roomId}</h1>
        <p className="mt-2 mb-7 text-lg text-pretty text-muted-foreground">
          {isSeatLost
            ? "Your saved seat in this room is no longer valid. You can join again if a seat is free."
            : "Your opponent is waiting. Enter the password they gave you."}
        </p>
        <JoinRoomForm roomId={roomId} onJoined={onJoined} />
      </main>
    </>
  );
}
