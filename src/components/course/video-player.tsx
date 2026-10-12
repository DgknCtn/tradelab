import type { VideoEmbed } from "@/server/video/embed";

export function VideoPlayer({ embed, title }: { embed: VideoEmbed; title: string }) {
  return (
    <div className="border-border bg-foreground relative aspect-video overflow-hidden rounded-xl border">
      <iframe
        src={embed.src}
        title={`Ders videosu: ${title}`}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 size-full border-0"
      />
    </div>
  );
}
