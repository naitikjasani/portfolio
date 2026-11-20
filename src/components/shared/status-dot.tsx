import { cn } from "@/lib/utils";

type StatusDotProps = {
  className?: string;
  pulse?: boolean;
};

/**
 * A small live-status indicator with an optional pulsing halo.
 */
export function StatusDot({ className, pulse = true }: StatusDotProps) {
  return (
    <span className={cn("relative flex size-2", className)} aria-hidden>
      {pulse ? (
        <span
          className={cn(
            "absolute inline-flex h-full w-full rounded-full bg-coral opacity-60 motion-safe:animate-ping",
          )}
        />
      ) : null}
      <span className="relative inline-flex size-2 rounded-full bg-coral" />
    </span>
  );
}
