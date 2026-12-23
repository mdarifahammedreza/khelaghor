import { TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";

// Turns an API error into a friendly message, with a Retry button when retrying can help.
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  let message = "Something went wrong. Please try again.";
  if (error instanceof ApiError) {
    if (error.status === 403) message = "You don't have access to this.";
    else if (error.status === 404) message = "We couldn't find what you are looking for.";
    else message = error.message;
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-10 text-center">
      <TriangleAlertIcon className="size-10 text-destructive" />
      <p className="font-medium">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
