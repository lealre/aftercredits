import { WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LoadErrorProps {
  /** What could not be loaded, e.g. "your groups". */
  what: string;
  onRetry: () => void;
}

/** Shown when the server could not be reached: says so and offers to try again. */
export const LoadError = ({ what, onRetry }: LoadErrorProps) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center rounded-lg border border-border/60 bg-movie-surface/60 px-6 py-12 text-center"
  >
    <WifiOff className="mb-4 h-10 w-10 text-muted-foreground" />
    <h3 className="mb-2 text-lg font-semibold text-foreground">We could not load {what}</h3>
    <p className="mb-4 max-w-sm text-sm text-muted-foreground">
      The server did not answer. Check your connection and try again; nothing you saved is lost.
    </p>
    <Button variant="outline" onClick={onRetry}>
      Try again
    </Button>
  </div>
);
