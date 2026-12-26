import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";

export const metadata: Metadata = {
  title: { default: "Mini kurs", template: "%s · TradeLab" },
  robots: { index: false },
};

export default function CourseLayout({ children }: LayoutProps<"/kurs">) {
  return (
    <>
      <SiteHeader />
      <main id="icerik" className="flex-1">
        {children}
      </main>
    </>
  );
}
