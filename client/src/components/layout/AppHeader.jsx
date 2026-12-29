import { Link } from "react-router";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { BRAND } from "../../../brand_manifest";
import Logo from "./Logo";
import SettingsSheet from "./SettingsSheet";

// `children` are extra buttons, beside Settings
export default function AppHeader({ className, children }) {
  return (
    <header className={cn("flex h-(--header-height) items-center justify-between px-3 sm:px-6", className)}>
      <Link
        to={ROUTES.HOME}
        aria-label={`${BRAND.name}, home`}
        className="flex min-h-11 items-center rounded-lg px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <Logo />
      </Link>
      <div className="flex items-center">
        {children}
        <SettingsSheet />
      </div>
    </header>
  );
}
