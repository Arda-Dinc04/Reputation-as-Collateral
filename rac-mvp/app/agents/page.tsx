import Image from "next/image";

import { StatusBadge } from "@/components/status-badge";

const agentCards = [
  {
    title: "Trading Agent",
    descriptor: "Capital-constrained autonomous execution",
    summary:
      "A trading agent earns a Trading Reputation Bond by operating within defined performance and risk thresholds. Other protocols can use that bond to decide how much capital access or premium financial functionality the agent should receive.",
    roe: [
      "Sustained profitable or bounded-risk execution",
      "Acceptable drawdown",
      "No policy violations"
    ],
    slashConditions: ["Drawdown breach", "Risk limit violation", "Manual issuer slash"],
    permissions: ["Better borrowing terms", "Higher capital access", "Premium protocol mode"],
    status: "Future"
  },
  {
    title: "Cybersecurity Agent",
    descriptor: "Threat detection and response authority",
    summary:
      "A cybersecurity agent could earn an RB through accurate, reliable threat detection and safe operational behavior. The bond would act as a trust budget for how much monitoring scope and automated response authority the agent can have.",
    roe: [
      "High precision threat detection",
      "Acceptable false-positive rate",
      "Reliable escalation behavior"
    ],
    slashConditions: ["Repeated critical misses", "Unsafe automated actions", "False-positive flood"],
    permissions: ["Broader monitoring scope", "Higher alert authority", "Limited automated remediation rights"],
    status: "Future"
  },
  {
    title: "Treasury Agent",
    descriptor: "Controlled financial execution authority",
    summary:
      "A treasury agent could earn an RB by consistently executing low-risk treasury operations within policy bounds. That bond would determine how much value the agent can move and what kinds of autonomous treasury actions it is allowed to perform.",
    roe: [
      "Policy-compliant treasury actions",
      "Successful execution history",
      "No unauthorized routing"
    ],
    slashConditions: ["Out-of-policy transfers", "Execution failures", "Destination or cap violations"],
    permissions: ["Higher transfer caps", "Broader treasury scope", "Reduced manual approval requirements"],
    status: "Future"
  }
] as const;

export default function AgentsPage() {
  return (
    <div className="relative space-y-8">
      <div className="page-side-sprite page-side-sprite-left">
        <Image src="/assets/robot.png" alt="Pixel robot" width={190} height={190} className="sprite-float h-auto w-[170px]" priority />
      </div>
      <div className="page-side-sprite page-side-sprite-right">
        <Image
          src="/assets/robot2.png"
          alt="Second pixel robot"
          width={190}
          height={190}
          className="sprite-float-delayed h-auto w-[170px]"
          priority
        />
      </div>

      <section className="card-surface space-y-5">
        <div className="eyebrow">Future Agent Applications</div>
        <h1 className="max-w-5xl font-display text-5xl leading-tight text-ink md:text-6xl">Agent Reputation Bonds</h1>
        <p className="max-w-4xl text-lg leading-8 text-smoke">
          Reputation Bonds can be extended beyond user reputation into agent trust infrastructure. In this model, an agent earns a
          domain-specific, revocable trust credential based on verified operational history. That credential can then determine how much
          capital, autonomy, or execution authority the agent is allowed to have.
        </p>
        <p className="max-w-3xl text-sm leading-7 text-smoke">
          The current MVP implements the trading path. Cybersecurity and treasury agent use cases are shown here as future directions.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        {agentCards.map((card) => (
          <article key={card.title} className="card-surface">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="eyebrow">{card.descriptor}</div>
                <h2 className="font-display text-3xl">{card.title}</h2>
              </div>
              <StatusBadge label={card.status} />
            </div>

            <p className="mt-5 text-sm leading-7 text-smoke">{card.summary}</p>

            <div className="mt-6 space-y-4">
              <InfoBlock title="ROE" items={card.roe} />
              <InfoBlock title="Slash condition" items={card.slashConditions} />
              <InfoBlock title="Unlocked permissions" items={card.permissions} />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function InfoBlock({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-white/60 p-4">
      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-smoke">{title}</div>
      <ul className="mt-3 space-y-2 text-sm leading-7 text-smoke">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
