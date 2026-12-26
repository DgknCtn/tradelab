import Markdown, { type Components, type ExtraProps } from "react-markdown";

/** react-markdown'ın iç `node` prop'u DOM'a sızmasın (aksi hâlde node="[object Object]"). */
function clean<T extends ExtraProps>(props: T): Omit<T, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

// Ders metni admin tarafından markdown olarak girilir. react-markdown ham HTML'i
// render etmez; yalnız aşağıdaki öğeler stillendirilir.
const components: Components = {
  h2: (p) => <h2 className="mt-12 mb-3 text-2xl font-semibold" {...clean(p)} />,
  h3: (p) => <h3 className="mt-8 mb-2 font-sans text-lg font-semibold" {...clean(p)} />,
  p: (p) => <p className="my-4 leading-[1.75]" {...clean(p)} />,
  ul: (p) => <ul className="my-4 list-disc space-y-2 pl-6" {...clean(p)} />,
  ol: (p) => <ol className="my-4 list-decimal space-y-2 pl-6" {...clean(p)} />,
  li: (p) => <li className="leading-relaxed" {...clean(p)} />,
  strong: (p) => <strong className="font-semibold" {...clean(p)} />,
  blockquote: (p) => (
    <blockquote className="border-pen bg-paper my-7 border-l-2 px-5 py-1.5" {...clean(p)} />
  ),
  a: (p) => {
    const { href, ...rest } = clean(p);
    return (
      <a
        href={href}
        className="text-primary font-medium underline underline-offset-2"
        {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      />
    );
  },
  hr: () => <hr className="border-border my-10" />,
  img: () => null, // görseller ileride erişim kontrollü depolamayla eklenebilir
};

export function LessonBody({ markdown }: { markdown: string }) {
  return (
    <div className="max-w-[68ch] text-[1.0625rem]">
      <Markdown components={components}>{markdown}</Markdown>
    </div>
  );
}
