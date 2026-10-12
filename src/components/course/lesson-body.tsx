import Markdown, { type Components } from "react-markdown";

// Ders metni admin tarafından markdown olarak girilir. react-markdown ham HTML'i
// render etmez; yalnız aşağıdaki öğeler stillendirilir.
const components: Components = {
  h2: (props) => <h2 className="mt-10 mb-3 text-2xl font-semibold" {...props} />,
  h3: (props) => <h3 className="mt-8 mb-2 font-sans text-lg font-semibold" {...props} />,
  p: (props) => <p className="my-4 leading-relaxed" {...props} />,
  ul: (props) => <ul className="my-4 list-disc space-y-2 pl-6" {...props} />,
  ol: (props) => <ol className="my-4 list-decimal space-y-2 pl-6" {...props} />,
  li: (props) => <li className="leading-relaxed" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  blockquote: (props) => (
    <blockquote className="border-primary bg-paper my-6 border-l-4 px-5 py-3" {...props} />
  ),
  a: ({ href, ...props }) => (
    <a
      href={href}
      className="text-primary font-medium underline underline-offset-2"
      {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    />
  ),
  img: () => null, // görseller M5'te erişim kontrollü depolamayla eklenecek
};

export function LessonBody({ markdown }: { markdown: string }) {
  return (
    <div className="text-base">
      <Markdown components={components}>{markdown}</Markdown>
    </div>
  );
}
