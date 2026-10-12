import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="icerik" className="flex-1">
        <div className="mx-auto w-full max-w-md px-5 py-12 sm:py-20">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
