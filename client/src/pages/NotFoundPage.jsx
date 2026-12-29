import { Link } from "react-router";
import AppHeader from "@/components/layout/AppHeader";
import ErrorMessage from "@/components/shared/ErrorMessage";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export default function NotFoundPage() {
  return (
    <>
      <AppHeader />
      <main className="pt-[10dvh]">
        <ErrorMessage title="Off the board" message="There's no page at this address.">
          <Button asChild>
            <Link to={ROUTES.HOME}>Back to home</Link>
          </Button>
        </ErrorMessage>
      </main>
    </>
  );
}
