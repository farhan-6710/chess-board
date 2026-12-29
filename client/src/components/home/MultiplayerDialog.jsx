import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CreateRoomForm from "./CreateRoomForm";
import JoinRoomForm from "./JoinRoomForm";

// The child is the button that opens it
export default function MultiplayerDialog({ children }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="gap-5 p-5">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">Play online</DialogTitle>
          <DialogDescription className="text-base">Make a room and share it, or join a friend's.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="create" className="gap-5">
          <TabsList className="h-12! w-full">
            <TabsTrigger value="create" className="text-base dark:data-active:bg-foreground/15">
              Create a room
            </TabsTrigger>
            <TabsTrigger value="join" className="text-base dark:data-active:bg-foreground/15">
              Join a room
            </TabsTrigger>
          </TabsList>
          <TabsContent value="create" tabIndex={-1}>
            <CreateRoomForm />
          </TabsContent>
          <TabsContent value="join" tabIndex={-1}>
            <JoinRoomForm />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
