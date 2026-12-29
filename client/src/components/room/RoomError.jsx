import { Link } from "react-router";
import AppHeader from "@/components/layout/AppHeader";
import ErrorMessage from "@/components/shared/ErrorMessage";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

// `onRetry` is only for failures that may pass
export default function RoomError({ title, message, onRetry }) {
  return (
    <>
      <AppHeader />
      <main>
        <ErrorMessage title={title} message={message}>
          {onRetry && <Button onClick={onRetry}>Try again</Button>}
          <Button asChild variant={onRetry ? "outline" : "default"}>
            <Link to={ROUTES.HOME}>Back to home</Link>
          </Button>
        </ErrorMessage>
      </main>
    </>
  );
}
