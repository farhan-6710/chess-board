import { CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { toast as sonner } from "sonner";
import Toast from "@/components/shared/Toast";

const DEFAULT_ICONS = {
  info: <InfoIcon />,
  success: <CircleCheckIcon />,
  error: <TriangleAlertIcon />,
};
const DEFAULT_DURATION_MS = 4000;

// `tone` is "info", "success" or "error". `icon` is any element, and each tone has its own without one
function showToast({ tone = "info", icon = DEFAULT_ICONS[tone], duration = DEFAULT_DURATION_MS, ...content }) {
  sonner.custom(() => <Toast {...content} tone={tone} icon={icon} />, { duration });
}

// const { showToast } = useToast();
// showToast({ title: "Room ID copied", description: "Send it to your opponent", tone: "success" });
export function useToast() {
  return { showToast };
}
