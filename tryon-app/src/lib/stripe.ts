import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  typescript: true,
});

/**
 * Plan configuration — single source of truth.
 */
export const PLAN_CONFIG = {
  FREE: { name: "Free", limit: 5, period: "lifetime" as const, priceId: null },
  BASIC: {
    name: "Basic",
    limit: 100,
    period: "month" as const,
    priceId: process.env.STRIPE_BASIC_PRICE_ID ?? null,
    price: 9.99,
  },
  PRO: {
    name: "Pro",
    limit: Infinity,
    period: "month" as const,
    priceId: process.env.STRIPE_PRO_PRICE_ID ?? null,
    price: 24.99,
  },
} as const;

export type PlanKey = keyof typeof PLAN_CONFIG;

/**
 * Get usage limit for a plan.
 */
export function getPlanLimit(plan: string): number {
  return PLAN_CONFIG[plan as PlanKey]?.limit ?? PLAN_CONFIG.FREE.limit;
}

/**
 * Check if a user can generate (server-side).
 * Returns { allowed, remaining } or { allowed: false, reason }.
 */
export function checkQuota(
  plan: string,
  usageCount: number,
  usageResetAt: Date | null,
): { allowed: boolean; remaining: number; shouldReset: boolean } {
  const limit = getPlanLimit(plan);

  // Paid plans: check if billing period has reset
  if (plan !== "FREE" && usageResetAt && new Date() > usageResetAt) {
    return { allowed: true, remaining: limit, shouldReset: true };
  }

  const remaining = limit === Infinity ? Infinity : limit - usageCount;
  return { allowed: remaining > 0, remaining, shouldReset: false };
}
