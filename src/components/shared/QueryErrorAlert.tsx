import { AlertCircle, RefreshCw } from "lucide-react";

interface QueryErrorAlertProps {
  title: string;
  message: string;
  onRetry: () => void;
}

/** Displays a standardized query failure banner with an accessible retry action. */
const QueryErrorAlert = ({ title, message, onRetry }: QueryErrorAlertProps) => (
  <div
    className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    role="alert"
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{message}</p>
      </div>
    </div>
    <button
      type="button"
      onClick={onRetry}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors self-start sm:self-auto"
    >
      <RefreshCw className="w-4 h-4" /> Try again
    </button>
  </div>
);

export default QueryErrorAlert;
