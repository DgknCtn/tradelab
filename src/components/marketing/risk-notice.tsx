import { riskNotice } from "@/content/landing";

export function RiskNotice({ className }: { className?: string }) {
  return (
    <p className={className}>
      <strong className="font-semibold">Risk uyarısı: </strong>
      {riskNotice}
    </p>
  );
}
