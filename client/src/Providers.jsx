import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { STORAGE_KEYS } from "@/constants/storageKeys";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

// next-themes adds an inline script meant for server rendering. React never runs it here and logs
// an error about it, unless the script is marked as data
const THEME_SCRIPT_PROPS = { type: "application/json" };

// Keeps a notice inside the header, so it never covers a square of the board
const TOAST_OFFSET = "0.25rem";

export default function Providers({ children }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      storageKey={STORAGE_KEYS.THEME}
      scriptProps={THEME_SCRIPT_PROPS}
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster position="top-center" offset={TOAST_OFFSET} mobileOffset={TOAST_OFFSET} />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
