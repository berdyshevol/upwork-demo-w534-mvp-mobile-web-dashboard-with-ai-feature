export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  bio: string;
};

function avatar(initials: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="48" fill="${bg}"/><text x="48" y="48" dy=".35em" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="600" fill="#ffffff">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const users: User[] = [
  {
    id: "amara-osei",
    name: "Amara Osei",
    email: "amara.osei@pulseboard.demo",
    avatarUrl: avatar("AO", "#4f46e5"),
    bio: "Amara leads customer onboarding and owns the activation funnel. Over the last two quarters she rebuilt the welcome-email sequence, cut time-to-first-value from nine days to three, and trained the support team on the new in-app checklist. She is currently piloting a self-serve onboarding track for small teams so account managers can focus on enterprise rollouts, and she reports weekly on activation, churn-risk flags and NPS movements.",
  },
  {
    id: "marcus-lind",
    name: "Marcus Lind",
    email: "marcus.lind@pulseboard.demo",
    avatarUrl: avatar("ML", "#0891b2"),
    bio: "Marcus is the platform engineer behind the ingestion pipeline. He migrated event processing from a nightly batch job to a streaming setup, which dropped dashboard data latency from hours to under a minute. He maintains the on-call rotation tooling, wrote the internal runbook for incident response, and is evaluating whether the team should adopt managed Kafka or stay on the current queue before user volume doubles next year.",
  },
  {
    id: "priya-raman",
    name: "Priya Raman",
    email: "priya.raman@pulseboard.demo",
    avatarUrl: avatar("PR", "#be185d"),
    bio: "Priya is a product designer focused on the admin experience. She ran fourteen usability sessions with operations managers, redesigned the user-management tables for keyboard navigation, and introduced the mobile-first layout system the dashboard now uses. Her current project is a design-token refresh so the web dashboard and the planned mobile app share one visual language instead of two divergent style sheets.",
  },
  {
    id: "diego-fuentes",
    name: "Diego Fuentes",
    email: "diego.fuentes@pulseboard.demo",
    avatarUrl: avatar("DF", "#c2410c"),
    bio: "Diego handles data and applied AI. He shipped the first summarization prototype for support-ticket triage, benchmarked three LLM providers on cost per thousand summaries, and wrote the evaluation harness the team uses to catch quality regressions. He is now scoping semantic search over the internal knowledge base and pushing for a bring-your-own-key policy so customer data never runs through shared credentials.",
  },
  {
    id: "elena-petrova",
    name: "Elena Petrova",
    email: "elena.petrova@pulseboard.demo",
    avatarUrl: avatar("EP", "#15803d"),
    bio: "Elena runs engineering operations and release management. She introduced weekly release trains with automated changelogs, brought mean time-to-recovery under thirty minutes, and negotiated the current cloud contract that cut hosting spend by a fifth. This quarter she is standardizing the staging environments and drafting the rollout plan for the customer-facing mobile web dashboard so it can ship without a separate release process.",
  },
];

export function getUser(id: string): User | undefined {
  return users.find((u) => u.id === id);
}
