/** Guest try-on limit (client-side localStorage) */
export const GUEST_FREE_LIMIT = 3;

/** Free registered user lifetime limit */
export const FREE_USER_LIMIT = 5;

/** Polling interval in milliseconds */
export const POLL_INTERVAL_MS = 3000;

/** Max poll attempts before timeout (~3 minutes) */
export const MAX_POLL_ATTEMPTS = 60;

/** Image upload constraints */
export const IMAGE_CONSTRAINTS = {
  maxSizeBytes: 5 * 1024 * 1024, // 5MB
  minDimension: 150,
  maxDimension: 4096,
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
  acceptedExtensions: ".jpg,.jpeg,.png,.webp",
} as const;

/** Subscription plan tiers */
export const PLANS = {
  FREE: { name: "Free", price: 0, limit: FREE_USER_LIMIT, period: "lifetime" },
  BASIC: { name: "Basic", price: 9.99, limit: 100, period: "month" },
  PRO: { name: "Pro", price: 24.99, limit: Infinity, period: "month" },
} as const;
