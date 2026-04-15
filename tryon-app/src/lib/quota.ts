import { prisma } from "./prisma";
import { checkQuota } from "./stripe";

/**
 * Check and decrement usage quota for a user.
 * Returns { allowed: true } or { allowed: false, reason: string }.
 */
export async function useQuota(clerkId: string): Promise<
  | { allowed: true; remaining: number }
  | { allowed: false; reason: string }
> {
  const user = await prisma.user.findUnique({ where: { clerkId } });

  if (!user) {
    // User not in DB yet — treat as free user with 0 usage
    return { allowed: true, remaining: 5 };
  }

  const { allowed, remaining, shouldReset } = checkQuota(
    user.plan,
    user.usageCount,
    user.usageResetAt,
  );

  if (shouldReset) {
    // Reset usage counter for new billing period
    const nextReset = new Date();
    nextReset.setMonth(nextReset.getMonth() + 1);

    await prisma.user.update({
      where: { id: user.id },
      data: { usageCount: 1, usageResetAt: nextReset },
    });

    const limit = remaining === Infinity ? Infinity : remaining;
    return { allowed: true, remaining: limit - 1 };
  }

  if (!allowed) {
    return {
      allowed: false,
      reason:
        user.plan === "FREE"
          ? "You've used all 5 free tries. Upgrade to continue."
          : "Monthly limit reached. Upgrade your plan for more.",
    };
  }

  // Decrement
  await prisma.user.update({
    where: { id: user.id },
    data: { usageCount: { increment: 1 } },
  });

  return { allowed: true, remaining: remaining - 1 };
}

/**
 * Get current usage info for a user (for display).
 */
export async function getUsageInfo(clerkId: string) {
  const user = await prisma.user.findUnique({ where: { clerkId } });

  if (!user) {
    return { plan: "FREE", usageCount: 0, limit: 5, remaining: 5 };
  }

  const { remaining, shouldReset } = checkQuota(
    user.plan,
    user.usageCount,
    user.usageResetAt,
  );

  return {
    plan: user.plan,
    usageCount: shouldReset ? 0 : user.usageCount,
    limit: remaining === Infinity ? Infinity : (shouldReset ? remaining : remaining + user.usageCount),
    remaining: shouldReset ? remaining : remaining,
  };
}
