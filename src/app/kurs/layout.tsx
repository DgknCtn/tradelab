import type { Metadata } from "next";
import { CourseHeader } from "@/components/course/course-header";

export const metadata: Metadata = {
  title: { default: "Mini kurs", template: "%s · TradeLab" },
  robots: { index: false },
};

export default function CourseLayout({ children }: LayoutProps<"/kurs">) {
  return (
    <>
      <CourseHeader />
      <main id="icerik" className="flex-1">
        {children}
      </main>
    </>
  );
}
