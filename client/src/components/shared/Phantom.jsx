import "@aejkatappaja/phantom-ui";
import { useLayoutEffect, useRef } from "react";

// Loading state: phantom-ui measures the real layout inside and shimmers over it.
// Render it only while loading
export default function Phantom({ className = "block", children }) {
  const hostRef = useRef(null);

  // phantom-ui draws only child elements, which loses text beside an icon. Mark those as one
  // block. This runs before phantom-ui measures
  useLayoutEffect(() => {
    for (const element of hostRef.current.querySelectorAll("*")) {
      const hasText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (hasText && element.children.length > 0) element.setAttribute("data-shimmer-no-children", "");
    }
  });

  return (
    <phantom-ui
      ref={hostRef}
      loading
      inert
      loading-label="Loading"
      className={className}
      background-color="var(--muted)"
      shimmer-color="color-mix(in oklab, var(--foreground) 10%, transparent)"
      fallback-radius={6}
    >
      {children}
    </phantom-ui>
  );
}
