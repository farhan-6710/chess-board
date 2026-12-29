import { Link } from "react-router";
import AppHeader from "@/components/layout/AppHeader";
import ErrorMessage from "@/components/shared/ErrorMessage";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

// When a page crashes or its code can't be downloaded. The router logs the error itself
export default function ErrorPage() {
  return (
    <>
      <AppHeader />
      <main className="pt-[10dvh]">
        <ErrorMessage title="This page didn't load" message="Check your connection, then reload. A saved game or seat stays saved.">
          <Button onClick={() => window.location.reload()}>Reload</Button>
          <Button asChild variant="outline">
            <Link to={ROUTES.HOME}>Back to home</Link>
          </Button>
        </ErrorMessage>
      </main>
    </>
  );
}
