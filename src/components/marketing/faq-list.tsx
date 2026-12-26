export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-border border-border divide-y border-y">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="hover:text-primary flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium transition-colors [&::-webkit-details-marker]:hidden">
            {item.q}
            <span
              aria-hidden
              className="text-primary text-xl leading-none transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="text-muted-foreground max-w-prose pr-8 pb-5 leading-relaxed">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
