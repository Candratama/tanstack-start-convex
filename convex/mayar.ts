import {
  action,
  internalMutation,
  internalQuery,
  query,
} from "@cvx/_generated/server";
import { v } from "convex/values";
import { ERRORS } from "~/errors";
import { auth } from "@cvx/auth";
import { intervalValidator, PLANS, transactionStatusValidator } from "@cvx/schema";
import { api, internal } from "~/convex/_generated/api";
import { MAYAR_API_KEY, MAYAR_API_URL, SITE_URL } from "@cvx/env";

/**
 * Mayar API helper
 */
async function mayarFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!MAYAR_API_KEY || !MAYAR_API_URL) {
    throw new Error(ERRORS.ENVS_NOT_INITIALIZED);
  }

  const response = await fetch(`${MAYAR_API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${MAYAR_API_KEY}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    console.error("Mayar API error:", error);
    throw new Error(ERRORS.MAYAR_SOMETHING_WENT_WRONG);
  }

  return response.json();
}

// ============================================================================
// Internal Queries
// ============================================================================

export const PREAUTH_getUserById = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return ctx.db.get(args.userId);
  },
});

export const UNAUTH_getDefaultPlan = internalQuery({
  args: {},
  handler: async (ctx) => {
    return ctx.db
      .query("plans")
      .withIndex("key", (q) => q.eq("key", PLANS.FREE))
      .unique();
  },
});

export const PREAUTH_getTransactionById = internalQuery({
  args: { transactionId: v.id("transactions") },
  handler: async (ctx, args) => {
    return ctx.db.get(args.transactionId);
  },
});

// ============================================================================
// Internal Mutations
// ============================================================================

export const PREAUTH_createTransaction = internalMutation({
  args: {
    userId: v.id("users"),
    planId: v.id("plans"),
    amount: v.number(),
    interval: intervalValidator,
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("transactions", {
      userId: args.userId,
      planId: args.planId,
      amount: args.amount,
      interval: args.interval,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const PREAUTH_updateTransaction = internalMutation({
  args: {
    transactionId: v.id("transactions"),
    mayarTransactionId: v.optional(v.string()),
    status: transactionStatusValidator,
    paidAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.transactionId, {
      mayarTransactionId: args.mayarTransactionId,
      status: args.status,
      paidAt: args.paidAt,
    });
  },
});

export const PREAUTH_createSubscription = internalMutation({
  args: {
    userId: v.id("users"),
    planId: v.id("plans"),
    interval: intervalValidator,
    currentPeriodStart: v.number(),
    currentPeriodEnd: v.number(),
  },
  handler: async (ctx, args) => {
    // Delete existing subscription if any
    const existing = await ctx.db
      .query("subscriptions")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .unique();
    if (existing) {
      await ctx.db.delete(existing._id);
    }

    await ctx.db.insert("subscriptions", {
      userId: args.userId,
      planId: args.planId,
      interval: args.interval,
      status: "active",
      currentPeriodStart: args.currentPeriodStart,
      currentPeriodEnd: args.currentPeriodEnd,
    });
  },
});

export const PREAUTH_createFreeSubscription = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const plan = await ctx.db
      .query("plans")
      .withIndex("key", (q) => q.eq("key", PLANS.FREE))
      .unique();
    if (!plan) {
      throw new Error(ERRORS.SOMETHING_WENT_WRONG);
    }

    const existing = await ctx.db
      .query("subscriptions")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .unique();
    if (existing) {
      return; // Already has subscription
    }

    const now = Date.now();
    await ctx.db.insert("subscriptions", {
      userId: args.userId,
      planId: plan._id,
      interval: "year",
      status: "active",
      currentPeriodStart: now,
      currentPeriodEnd: now + 365 * 24 * 60 * 60 * 1000, // 1 year
    });
  },
});

// ============================================================================
// Public Actions
// ============================================================================

interface MayarInvoiceResponse {
  statusCode: number;
  data: {
    id: string;
    link: string;
  };
}

/**
 * Creates a Mayar invoice and returns the payment URL
 */
export const createPaymentInvoice = action({
  args: {
    planId: v.id("plans"),
    planInterval: intervalValidator,
  },
  handler: async (ctx, args): Promise<string> => {
    const user = await ctx.runQuery(api.app.getCurrentUser);
    if (!user) {
      throw new Error(ERRORS.AUTH_SOMETHING_WENT_WRONG);
    }

    // Get plan details
    const plan = await ctx.runQuery(internal.mayar.PREAUTH_getPlanById, {
      planId: args.planId,
    });
    if (!plan) {
      throw new Error(ERRORS.SOMETHING_WENT_WRONG);
    }
    
    if (plan.key === PLANS.FREE) {
      throw new Error("Cannot create payment for free plan");
    }

    const price = plan.prices[args.planInterval];

    // Create transaction record
    const transactionId = await ctx.runMutation(
      internal.mayar.PREAUTH_createTransaction,
      {
        userId: user._id,
        planId: args.planId,
        amount: price,
        interval: args.planInterval,
      }
    );

    // Create Mayar invoice
    const redirectUrl = `${SITE_URL}/dashboard/checkout?payment_id=${transactionId}`;

    try {
      const response = await mayarFetch<MayarInvoiceResponse>("/hl/v1/payment/create", {
        method: "POST",
        body: JSON.stringify({
          name: user.username || user.email || "Customer",
          email: user.email,
          mobile: user.phone || "081234567890", // Use user's phone if available, otherwise default
          amount: price,
          description: `${plan.name} - ${args.planInterval === "month" ? "Bulanan" : "Tahunan"}`,
          redirectUrl,
        }),
      });

      if (!response.data?.link) {
        throw new Error(ERRORS.MAYAR_SOMETHING_WENT_WRONG);
      }

      // Update transaction with Mayar ID
      await ctx.runMutation(internal.mayar.PREAUTH_updateTransaction, {
        transactionId,
        mayarTransactionId: response.data.id,
        status: "pending",
      });

      return response.data.link;
    } catch (error) {
      // Mark transaction as failed
      await ctx.runMutation(internal.mayar.PREAUTH_updateTransaction, {
        transactionId,
        status: "failed",
      });
      console.error("Failed to create Mayar invoice:", error);
      throw new Error(ERRORS.MAYAR_SOMETHING_WENT_WRONG);
    }
  },
});

export const PREAUTH_getPlanById = internalQuery({
  args: { planId: v.id("plans") },
  handler: async (ctx, args) => {
    return ctx.db.get(args.planId);
  },
});

interface MayarTransactionResponse {
  statusCode: number;
  data: {
    id: string;
    status: string;
    paidAt?: string;
  };
}

/**
 * Verifies payment status from Mayar and activates subscription
 */
export const verifyPayment = action({
  args: {
    transactionId: v.id("transactions"),
  },
  handler: async (ctx, args): Promise<{ success: boolean; message: string }> => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error(ERRORS.AUTH_SOMETHING_WENT_WRONG);
    }

    const transaction = await ctx.runQuery(
      internal.mayar.PREAUTH_getTransactionById,
      { transactionId: args.transactionId }
    );

    if (!transaction) {
      throw new Error(ERRORS.MAYAR_PAYMENT_NOT_FOUND);
    }

    if (transaction.userId !== userId) {
      throw new Error(ERRORS.AUTH_SOMETHING_WENT_WRONG);
    }

    if (transaction.status === "completed") {
      return { success: true, message: "Payment already verified" };
    }

    if (!transaction.mayarTransactionId) {
      throw new Error(ERRORS.MAYAR_PAYMENT_NOT_FOUND);
    }

    // Check payment status from Mayar
    try {
      const response = await mayarFetch<MayarTransactionResponse>(
        `/hl/v1/payment/${transaction.mayarTransactionId}`
      );

      if (response.data?.status === "paid") {
        const now = Date.now();
        const periodEnd =
          transaction.interval === "month"
            ? now + 30 * 24 * 60 * 60 * 1000
            : now + 365 * 24 * 60 * 60 * 1000;

        // Update transaction status
        await ctx.runMutation(internal.mayar.PREAUTH_updateTransaction, {
          transactionId: args.transactionId,
          status: "completed",
          paidAt: now,
        });

        // Create/update subscription
        await ctx.runMutation(internal.mayar.PREAUTH_createSubscription, {
          userId: transaction.userId,
          planId: transaction.planId,
          interval: transaction.interval,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        });

        return { success: true, message: "Payment verified successfully" };
      }

      return { success: false, message: "Payment not yet completed" };
    } catch (error) {
      console.error("Payment verification error:", error);
      throw new Error(ERRORS.MAYAR_PAYMENT_VERIFICATION_FAILED);
    }
  },
});

/**
 * Get user's transaction history
 */
export const getTransactionHistory = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      return [];
    }

    return ctx.db
      .query("transactions")
      .withIndex("userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});
