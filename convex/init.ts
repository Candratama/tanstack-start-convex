import { internalAction, internalMutation } from "@cvx/_generated/server";
import schema, {
  INTERVALS,
  PlanKey,
  PLANS,
} from "@cvx/schema";
import { internal } from "@cvx/_generated/api";

const seedProducts = [
  {
    key: PLANS.FREE,
    name: "Free",
    description: "Start with the basics, upgrade anytime.",
    prices: {
      [INTERVALS.MONTH]: 0, // 0 IDR
      [INTERVALS.YEAR]: 0,  // 0 IDR
    },
  },
  {
    key: PLANS.PRO,
    name: "Pro",
    description: "Access to all features and unlimited projects.",
    prices: {
      [INTERVALS.MONTH]: 1000,  // Rp 1.000
      [INTERVALS.YEAR]: 10000,  // Rp 10.000
    },
  },
];

export const insertSeedPlan = internalMutation({
  args: schema.tables.plans.validator,
  handler: async (ctx, args) => {
    await ctx.db.insert("plans", {
      key: args.key,
      name: args.name,
      description: args.description,
      prices: args.prices,
    });
  },
});

export const checkExistingPlans = internalMutation({
  args: {},
  handler: async (ctx) => {
    const plans = await ctx.db.query("plans").collect();
    return plans.length;
  },
});

const initAction = internalAction({
  args: {},
  handler: async (ctx) => {
  /**
   * Check if plans already exist to prevent duplicate seeding.
   */
  const existingPlans = await ctx.runMutation(internal.init.checkExistingPlans);
  if (existingPlans > 0) {
    console.info("🏃‍♂️ Skipping plan seeding - plans already exist.");
    return;
  }

  // Seed plans without external API calls
  for (const product of seedProducts) {
    await ctx.runMutation(internal.init.insertSeedPlan, {
      key: product.key as PlanKey,
      name: product.name,
      description: product.description,
      prices: product.prices,
    });
  }

  console.info(`📦 Plans have been successfully seeded.`);
  },
});

export default initAction;
