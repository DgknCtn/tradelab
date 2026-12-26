"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ComponentProps } from "react";

type Props = ComponentProps<typeof Link> & { href: string; exact?: boolean };

/** Bulunulan bölümü aria-current ile işaretleyen menü bağlantısı. */
export function NavLink(props: Props) {
  const { exact, ...link } = props;
  void exact;
  // Dinamik rotalarda yol derleme anında bilinmez; o ana dek işaretsiz bağlantı gösterilir.
  return (
    <Suspense fallback={<Link {...link} />}>
      <ActiveLink {...props} />
    </Suspense>
  );
}

function ActiveLink({ exact, ...props }: Props) {
  const path = usePathname();
  const active = path === props.href || (!exact && path.startsWith(`${props.href}/`));
  return <Link {...props} aria-current={active ? "page" : undefined} />;
}
