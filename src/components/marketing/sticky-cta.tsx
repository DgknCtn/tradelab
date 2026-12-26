"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Mobilde ekranın altında duran çağrı. `hideNear` öğelerinden biri (ör. hero butonu, form)
 * görünürken gizlenir; böylece aynı çağrı iki kez görünmez.
 */
export function StickyCta({
  href,
  label,
  note,
  hideNear,
}: {
  href: string;
  label: string;
  note?: string;
  hideNear: string[];
}) {
  const [visible, setVisible] = useState(false);
  const key = hideNear.join(",");

  useEffect(() => {
    const targets = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) onScreen.add(e.target);
        else onScreen.delete(e.target);
      }
      setVisible(onScreen.size === 0);
    });
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [key]);

  return (
    <div
      inert={!visible}
      className={`border-border bg-background fixed inset-x-0 bottom-0 z-30 border-t px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="flex items-center gap-4">
        {note ? <p className="shrink-0 font-semibold tabular-nums">{note}</p> : null}
        <Button asChild size="xl" className="flex-1">
          <a href={href}>{label}</a>
        </Button>
      </div>
    </div>
  );
}
