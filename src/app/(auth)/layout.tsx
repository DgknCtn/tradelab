import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="icerik" className="paper-grid flex-1 px-5 py-12 sm:py-20">
        <div className="border-border bg-card mx-auto w-full max-w-md rounded-xl border p-6 shadow-[0_24px_48px_-32px_rgb(22_53_43/0.35)] sm:p-9">
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
