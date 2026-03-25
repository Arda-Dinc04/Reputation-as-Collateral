import { cn } from "@/lib/utils";

const toneMap: Record<string, string> = {
  active: "bg-moss/15 text-moss border-moss/30",
  qualified: "bg-moss/15 text-moss border-moss/30",
  premium: "bg-gold/20 text-ink border-gold/40",
  "live in mvp": "bg-gold/20 text-ink border-gold/40",
  "implemented in mvp": "bg-gold/20 text-ink border-gold/40",
  future: "bg-smoke/10 text-smoke border-smoke/25",
  roadmap: "bg-smoke/10 text-smoke border-smoke/25",
  slashed: "bg-ember/12 text-ember border-ember/30",
  expired: "bg-smoke/10 text-smoke border-smoke/25",
  invalid: "bg-smoke/10 text-smoke border-smoke/25",
  default: "bg-smoke/10 text-smoke border-smoke/25",
  "not qualified": "bg-smoke/10 text-smoke border-smoke/25"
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
