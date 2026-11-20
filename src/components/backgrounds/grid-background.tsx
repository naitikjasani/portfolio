import { cn } from "@/lib/utils";

/**
 * Static grid with a feathered radial mask and a faint coral glow (404 page).
 * Pure CSS — renders on the server, costs nothing at runtime.
 */
export function GridBackground({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(var(--cream) / 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--cream) / 0.07) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 45%, transparent 100%)",
        }}
      />
      <div
        className="absolute left-1/2 top-[-10%] h-[40rem] w-[40rem] -translate-x-1/2 rounded-full opacity-30 blur-[120px]"
        style={{ background: "radial-gradient(circle at center, rgb(var(--coral) / 0.25), transparent 60%)" }}
      />
    </div>
  );
}
