import { cn } from "@/lib/utils";

/** Akışla gelen içerik için yer tutucu; ekran okuyucuya tek bir "Yükleniyor" duyurulur. */
export function PageSkeleton({ className }: { className?: string }) {
  return (
    <div role="status" className={cn("animate-pulse space-y-4", className)}>
      <span className="sr-only">Yükleniyor…</span>
      <div className="bg-paper h-4 w-32 rounded" />
      <div className="bg-paper h-10 w-3/4 rounded" />
      <div className="bg-paper h-4 w-full max-w-xl rounded" />
      <div className="bg-paper mt-8 h-56 w-full rounded-xl" />
    </div>
  );
}
