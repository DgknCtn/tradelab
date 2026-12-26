import { planSheet } from "@/content/landing";

/**
 * Ana sayfanın imza öğesi: doldurulmuş örnek bir işlem planı yaprağı.
 * Grafik şematiktir; gerçek fiyat verisi ya da sonuç göstermez (claude.md 4.2).
 */
export function PlanSheet() {
  return (
    <figure className="mx-auto w-full max-w-md lg:max-w-none">
      <div className="relative">
        <div
          aria-hidden
          className="border-border bg-paper absolute inset-0 translate-x-2 translate-y-2 rotate-[1.6deg] rounded-md border"
        />
        <div className="border-input relative -rotate-1 rounded-md border bg-[#fffdf8] shadow-[0_24px_48px_-28px_rgb(22_53_43/0.45)]">
          <div className="paper-grid relative rounded-md pt-5 pr-5 pb-6 pl-14 sm:pr-7">
            <span aria-hidden className="bg-pen/45 absolute inset-y-0 left-10 w-px" />
            <span aria-hidden className="absolute inset-y-0 left-3.5 flex flex-col justify-evenly">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="bg-background border-input size-3.5 rounded-full border shadow-inner"
                />
              ))}
            </span>

            <p className="font-heading text-lg font-semibold">{planSheet.title}</p>

            <svg
              viewBox="0 0 340 170"
              className="mt-2 w-full overflow-visible"
              role="img"
              aria-label="Şematik grafik: fiyat direnç çizgisinin üstünde kapanıyor; çizginin altında geçersizlik, yukarıda çıkış bölgesi işaretli."
            >
              <rect x="0" y="14" width="340" height="20" className="fill-primary/12" />
              <line
                x1="0"
                x2="340"
                y1="82"
                y2="82"
                className="stroke-foreground/55"
                strokeWidth="1.5"
              />
              <line
                x1="222"
                x2="340"
                y1="116"
                y2="116"
                className="stroke-pen"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <path
                d="M4 150 L26 128 L42 138 L70 96 L88 112 L112 88 L134 122 L154 106 L176 128 L204 92 L222 70 L238 84 L262 56 L280 66 L304 34"
                pathLength={1}
                className="stroke-primary animate-draw fill-none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="222"
                cy="70"
                r="7"
                className="stroke-foreground fill-none"
                strokeWidth="2"
              />
              <g className="font-hand" fontSize="19">
                <text x="6" y="30" className="fill-primary">
                  çıkış bölgesi
                </text>
                <text x="6" y="76" className="fill-foreground">
                  direnç
                </text>
                <text x="190" y="52" textAnchor="end" className="fill-foreground">
                  giriş
                </text>
                <text x="338" y="136" textAnchor="end" className="fill-pen">
                  fikir burada geçersiz
                </text>
              </g>
              <path
                d="M193 50 Q206 52 214 62"
                className="stroke-foreground fill-none"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            <dl className="mt-3">
              {planSheet.rows.map((r) => (
                <div
                  key={r.label}
                  className="border-input/70 grid grid-cols-[5.75rem_1fr] items-baseline gap-2 border-b py-1"
                >
                  <dt className="text-muted-foreground text-xs font-medium">{r.label}</dt>
                  <dd className="font-hand text-foreground text-[1.4rem] leading-7">{r.value}</dd>
                </div>
              ))}
            </dl>
            <p className="font-hand text-pen mt-3 text-xl">{planSheet.note}</p>
          </div>
        </div>
      </div>
      <figcaption className="text-muted-foreground mt-6 text-center text-xs">
        {planSheet.caption}
      </figcaption>
    </figure>
  );
}
