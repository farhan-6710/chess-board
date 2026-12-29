import { cn } from "@/lib/utils";
import { BRAND } from "../../../brand_manifest";

// A rook with one square of the board cut out of its base. public/favicon.svg repeats the shape
export default function Logo({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-heading text-xl font-semibold tracking-tight", className)}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-[1.4em] text-primary">
        <path
          fill="currentColor"
          d="M6 3H11V6.5H13.5V3H18.5V6.5H21V3H26V10.5L22 14V20H27V29H19V23H13V29H5V20H10V14L6 10.5Z"
        />
      </svg>
      {BRAND.name}
    </span>
  );
}
