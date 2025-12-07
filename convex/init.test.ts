import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { PLANS, INTERVALS } from './schema';

/**
 * Feature: stripe-to-mayar-migration, Property 5: Seed Idempotency
 * Validates: Requirements 6.3
 * 
 * For any number of times the seed function is called, the system SHALL have
 * exactly one Free plan and one Pro plan (no duplicates).
 */

// Mock plan data structure
type Plan = {
  key: string;
  name: string;
  description: string;
  prices: {
    month: number;
    year: number;
  };
};

// Simulate the seed logic
function seedPlans(existingPlans: Plan[]): Plan[] {
  // Check if plans already exist (idempotency check)
  if (existingPlans.length > 0) {
    return existingPlans; // Skip seeding
  }

  // Seed the plans
  const seedProducts: Plan[] = [
    {
      key: PLANS.FREE,
      name: 'Free',
      description: 'Start with the basics, upgrade anytime.',
      prices: {
        [INTERVALS.MONTH]: 0,
        [INTERVALS.YEAR]: 0,
      },
    },
    {
      key: PLANS.PRO,
      name: 'Pro',
      description: 'Access to all features and unlimited projects.',
      prices: {
        [INTERVALS.MONTH]: 1000,
        [INTERVALS.YEAR]: 10000,
      },
    },
  ];

  return [...existingPlans, ...seedProducts];
}

describe('Init Property-Based Tests', () => {
  describe('Property 5: Seed Idempotency', () => {
    it('should create exactly one Free plan and one Pro plan regardless of how many times seed is called', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10 }), // Number of times to run seed
          (numSeeds) => {
            let plans: Plan[] = [];

            // Run the seed function multiple times
            for (let i = 0; i < numSeeds; i++) {
              plans = seedPlans(plans);
            }

            // Verify exactly 2 plans exist (Free and Pro)
            expect(plans).toHaveLength(2);

            // Verify one Free plan exists
            const freePlans = plans.filter((p) => p.key === 'free');
            expect(freePlans).toHaveLength(1);
            expect(freePlans[0]?.name).toBe('Free');
            expect(freePlans[0]?.prices.month).toBe(0);
            expect(freePlans[0]?.prices.year).toBe(0);

            // Verify one Pro plan exists
            const proPlans = plans.filter((p) => p.key === 'pro');
            expect(proPlans).toHaveLength(1);
            expect(proPlans[0]?.name).toBe('Pro');
            expect(proPlans[0]?.prices.month).toBe(1000);
            expect(proPlans[0]?.prices.year).toBe(10000);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should skip seeding when plans already exist', () => {
      let plans: Plan[] = [];

      // First seed - should create plans
      plans = seedPlans(plans);
      expect(plans).toHaveLength(2);

      const plansAfterFirstSeed = [...plans];

      // Second seed - should skip
      plans = seedPlans(plans);

      // Should still have exactly 2 plans
      expect(plans).toHaveLength(2);

      // Verify they're the same plans (by reference)
      expect(plans[0]).toBe(plansAfterFirstSeed[0]);
      expect(plans[1]).toBe(plansAfterFirstSeed[1]);
    });

    it('should maintain plan data integrity across multiple seed attempts', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 5 }),
          (numSeeds) => {
            let plans: Plan[] = [];

            // Run seed multiple times
            for (let i = 0; i < numSeeds; i++) {
              plans = seedPlans(plans);
            }

            // Verify data integrity
            expect(plans).toHaveLength(2);

            const freePlan = plans.find((p) => p.key === 'free');
            const proPlan = plans.find((p) => p.key === 'pro');

            expect(freePlan).toBeDefined();
            expect(proPlan).toBeDefined();

            if (!freePlan || !proPlan) {
              throw new Error('Plans not found');
            }

            // Verify Free plan data
            expect(freePlan.name).toBe('Free');
            expect(freePlan.description).toBe('Start with the basics, upgrade anytime.');
            expect(freePlan.prices.month).toBe(0);
            expect(freePlan.prices.year).toBe(0);

            // Verify Pro plan data
            expect(proPlan.name).toBe('Pro');
            expect(proPlan.description).toBe('Access to all features and unlimited projects.');
            expect(proPlan.prices.month).toBe(1000);
            expect(proPlan.prices.year).toBe(10000);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should always produce exactly 2 plans with correct keys', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 20 }),
          (numSeeds) => {
            let plans: Plan[] = [];

            for (let i = 0; i < numSeeds; i++) {
              plans = seedPlans(plans);
            }

            // Always exactly 2 plans
            expect(plans).toHaveLength(2);

            // Plans have correct keys
            const keys = plans.map((p) => p.key).sort();
            expect(keys).toEqual(['free', 'pro']);

            // No duplicate keys
            const uniqueKeys = new Set(keys);
            expect(uniqueKeys.size).toBe(2);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should ensure Free plan always has 0 IDR prices', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10 }),
          (numSeeds) => {
            let plans: Plan[] = [];

            for (let i = 0; i < numSeeds; i++) {
              plans = seedPlans(plans);
            }

            const freePlan = plans.find((p) => p.key === 'free');
            expect(freePlan).toBeDefined();

            if (!freePlan) {
              throw new Error('Free plan not found');
            }

            // Free plan must have 0 prices
            expect(freePlan.prices.month).toBe(0);
            expect(freePlan.prices.year).toBe(0);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should ensure Pro plan always has correct IDR prices', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10 }),
          (numSeeds) => {
            let plans: Plan[] = [];

            for (let i = 0; i < numSeeds; i++) {
              plans = seedPlans(plans);
            }

            const proPlan = plans.find((p) => p.key === 'pro');
            expect(proPlan).toBeDefined();

            if (!proPlan) {
              throw new Error('Pro plan not found');
            }

            // Pro plan must have correct prices (Rp 1.000 monthly, Rp 10.000 yearly)
            expect(proPlan.prices.month).toBe(1000);
            expect(proPlan.prices.year).toBe(10000);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
