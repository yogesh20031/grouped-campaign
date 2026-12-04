import { Badge } from "@gc/ui";
import { AlertTriangle } from "lucide-react";

export function FillDetailsBadge() {
  return (
    <Badge
      variant="warning"
      className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-full p-0"
    >
      <AlertTriangle className="size-5 shrink-0" />
    </Badge>
  );
}
