import { cn } from "@/lib/utils";

const toneMap: Record<string, string> = {
  active: "bg-[#dcefd7] text-[#5f9866] border-[#8bb58f]",
  valid: "bg-[#dcefd7] text-[#5f9866] border-[#8bb58f]",
  qualified: "bg-[#dcefd7] text-[#5f9866] border-[#8bb58f]",
  premium: "bg-gold/20 text-ink border-gold/40",
  "live in mvp": "bg-gold/20 text-ink border-gold/40",
  "implemented in mvp": "bg-gold/20 text-ink border-gold/40",
  future: "bg-smoke/10 text-smoke border-smoke/25",
  roadmap: "bg-smoke/10 text-smoke border-smoke/25",
  slashed: "bg-ember/20 text-ember border-ember/50",
  expired: "bg-ember/20 text-ember border-ember/50",
  invalid: "bg-ember/20 text-ember border-ember/50",
  default: "bg-smoke/10 text-smoke border-smoke/25",
  "not qualified": "bg-ember/20 text-ember border-ember/50"
};

export function StatusBadge({ label }: { label: string }) {
  const key = label.toLowerCase();
  const tone = toneMap[key] ?? toneMap.default;

  return (
    <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]", tone)}>
      {label}
    </span>
  );
}
