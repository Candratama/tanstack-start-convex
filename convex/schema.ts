import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v, Infer } from "convex/values";

export const INTERVALS = {
  MONTH: "month",
  YEAR: "year",
} as const;
export const intervalValidator = v.union(
  v.literal(INTERVALS.MONTH),
  v.literal(INTERVALS.YEAR),
);
export type Interval = Infer<typeof intervalValidator>;

export const PLANS = {
  FREE: "free",
  PRO: "pro",
} as const;
export const planKeyValidator = v.union(
  v.literal(PLANS.FREE),
  v.literal(PLANS.PRO),
);
export type PlanKey = Infer<typeof planKeyValidator>;

export const TRANSACTION_STATUS = {
  PENDING: "pending",
  COMPLETED: "completed",
  FAILED: "failed",
  EXPIRED: "expired",
} as const;
export const transactionStatusValidator = v.union(
  v.literal(TRANSACTION_STATUS.PENDING),
  v.literal(TRANSACTION_STATUS.COMPLETED),
  v.literal(TRANSACTION_STATUS.FAILED),
  v.literal(TRANSACTION_STATUS.EXPIRED),
);
export type TransactionStatus = Infer<typeof transactionStatusValidator>;

const schema = defineSchema({
  ...authTables,
  authAccounts: defineTable({
    userId: v.id("users"),
    provider: v.string(),
    providerAccountId: v.string(),
    secret: v.optional(v.string()),
    resetToken: v.optional(v.string()),
    resetTokenExpires: v.optional(v.number()),
  })
    .index("userIdAndProvider", ["userId", "provider"])
    .index("providerAndAccountId", ["provider", "providerAccountId"]),
  users: defineTable({
    name: v.optional(v.string()),
    username: v.optional(v.string()),
    imageId: v.optional(v.id("_storage")),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
  }).index("email", ["email"]),
  plans: defineTable({
    key: planKeyValidator,
    name: v.string(),
    description: v.string(),
    prices: v.object({
      [INTERVALS.MONTH]: v.number(), // Price in IDR
      [INTERVALS.YEAR]: v.number(),
    }),
  }).index("key", ["key"]),
  subscriptions: defineTable({
    userId: v.id("users"),
    planId: v.id("plans"),
    interval: intervalValidator,
    status: v.string(),
    currentPeriodStart: v.number(),
    currentPeriodEnd: v.number(),
  }).index("userId", ["userId"]),
  transactions: defineTable({
    userId: v.id("users"),
    planId: v.id("plans"),
    mayarTransactionId: v.optional(v.string()),
    amount: v.number(),
    interval: intervalValidator,
    status: transactionStatusValidator,
    createdAt: v.number(),
    paidAt: v.optional(v.number()),
  })
    .index("userId", ["userId"])
    .index("mayarTransactionId", ["mayarTransactionId"]),
});

export default schema;
