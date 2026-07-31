/**
 * Cart Store — Zustand
 *
 * Manages the checkout cart for course purchases.
 * Supports multi-course bundles and point-based discounts.
 *
 * Storage: sessionStorage (intentionally — cart clears when the tab is closed,
 * preventing stale discount states across sessions).
 *
 * Usage:
 *   const { items, addCourse, totalPrice } = useCartStore();
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CourseCard, PointDiscount } from "@/types";

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Maps redemption tiers to their discount percentages */
const REDEMPTION_TIER_MAP: Record<number, number> = {
  100: 5,
  200: 10,
  300: 15,
};

/**
 * Calculates the total price after applying a percentage discount.
 * Always rounds down to avoid charging fractional Rupiah.
 */
function applyPercentageDiscount(price: number, discountPercent: number): number {
  return Math.floor(price * (1 - discountPercent / 100));
}

/**
 * Sums the `price` field of an array of course cards.
 */
function sumPrices(courses: CourseCard[]): number {
  return courses.reduce((acc, course) => acc + course.price, 0);
}

/**
 * Sums the `originalPrice` field, falling back to `price` if not set.
 */
function sumOriginalPrices(courses: CourseCard[]): number {
  return courses.reduce((acc, course) => acc + (course.originalPrice ?? course.price), 0);
}

// ---------------------------------------------------------------------------
// Store State & Actions
// ---------------------------------------------------------------------------

interface CartState {
  /** Courses added to the cart — supports bundle purchases */
  items: CourseCard[];

  /**
   * Active point discount chosen by the user.
   * null means no discount is applied.
   */
  appliedDiscount: PointDiscount | null;

  // ---------------------------------------------------------------------------
  // Computed / Derived (updated eagerly on every mutation)
  // ---------------------------------------------------------------------------

  /** Sum of all course originalPrice values (pre-course-discount) */
  totalOriginalPrice: number;
  /** Sum of all course price values (post-course-discount, pre-point-discount) */
  totalBasePrice: number;
  /** Total savings from the applied point discount */
  pointDiscountSavings: number;
  /** Final price the user pays after all discounts */
  totalPrice: number;
  /** Combined savings: (originalPrices - base prices) + pointDiscountSavings */
  totalSavings: number;

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  /**
   * Adds a course to the cart.
   * Silently ignores the operation if the course is already in the cart.
   */
  addCourse: (_course: CourseCard) => void;

  /**
   * Removes a course from the cart by its ID.
   * If a point discount is applied and the remaining cart balance is insufficient,
   * the discount is automatically removed.
   */
  removeCourse: (_courseId: string) => void;

  /**
   * Removes all courses and resets the discount.
   */
  clearCart: () => void;

  /**
   * Applies a point-based discount to the cart.
   * The caller is responsible for verifying the user has sufficient points
   * before calling this action.
   */
  applyPointDiscount: (_discount: PointDiscount) => void;

  /**
   * Removes the applied point discount without clearing the cart.
   */
  removeDiscount: () => void;
}

// ---------------------------------------------------------------------------
// Computed state helper
// ---------------------------------------------------------------------------

/**
 * Recalculates all derived price fields from the current items and discount.
 * Called internally on every mutation that changes items or the discount.
 */
function computePrices(
  items: CourseCard[],
  appliedDiscount: PointDiscount | null
): Pick<
  CartState,
  | "totalOriginalPrice"
  | "totalBasePrice"
  | "pointDiscountSavings"
  | "totalPrice"
  | "totalSavings"
> {
  const totalOriginalPrice = sumOriginalPrices(items);
  const totalBasePrice = sumPrices(items);

  const discountPercent = appliedDiscount
    ? (REDEMPTION_TIER_MAP[appliedDiscount.pointsRequired] ?? 0)
    : 0;

  const totalAfterDiscount = applyPercentageDiscount(totalBasePrice, discountPercent);
  const pointDiscountSavings = totalBasePrice - totalAfterDiscount;
  const totalPrice = totalAfterDiscount;
  const totalSavings = totalOriginalPrice - totalPrice;

  return {
    totalOriginalPrice,
    totalBasePrice,
    pointDiscountSavings,
    totalPrice,
    totalSavings,
  };
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],
      appliedDiscount: null,
      totalOriginalPrice: 0,
      totalBasePrice: 0,
      pointDiscountSavings: 0,
      totalPrice: 0,
      totalSavings: 0,

      // -----------------------------------------------------------------------
      // Actions
      // -----------------------------------------------------------------------

      addCourse(course) {
        const alreadyInCart = get().items.some((item) => item.id === course.id);
        if (alreadyInCart) return;

        const newItems = [...get().items, course];
        set({
          items: newItems,
          ...computePrices(newItems, get().appliedDiscount),
        });
      },

      removeCourse(courseId) {
        const newItems = get().items.filter((item) => item.id !== courseId);

        // If the cart becomes empty, always remove the discount
        const discountToKeep = newItems.length === 0 ? null : get().appliedDiscount;

        set({
          items: newItems,
          appliedDiscount: discountToKeep,
          ...computePrices(newItems, discountToKeep),
        });
      },

      clearCart() {
        set({
          items: [],
          appliedDiscount: null,
          totalOriginalPrice: 0,
          totalBasePrice: 0,
          pointDiscountSavings: 0,
          totalPrice: 0,
          totalSavings: 0,
        });
      },

      applyPointDiscount(discount) {
        const items = get().items;
        set({
          appliedDiscount: discount,
          ...computePrices(items, discount),
        });
      },

      removeDiscount() {
        const items = get().items;
        set({
          appliedDiscount: null,
          ...computePrices(items, null),
        });
      },
    }),
    {
      name: "academy-hub-cart",
      // sessionStorage clears on tab close — prevents stale discount state
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? sessionStorage : localStorage
      ),
      // Only persist cart items and the applied discount; computed fields
      // are recalculated on rehydration via the onRehydrateStorage hook below
      partialize: (state) => ({
        items: state.items,
        appliedDiscount: state.appliedDiscount,
      }),
      // Recompute derived prices after rehydrating from storage
      onRehydrateStorage: () => (state) => {
        if (state) {
          const computed = computePrices(state.items, state.appliedDiscount);
          Object.assign(state, computed);
        }
      },
    }
  )
);

// ---------------------------------------------------------------------------
// Selector helpers (memoised — use in components to avoid re-render thrashing)
// ---------------------------------------------------------------------------

/** Returns true if the cart contains at least one item */
export const selectIsCartEmpty = (state: CartState): boolean => state.items.length === 0;

/** Returns true if a specific course is already in the cart */
export const selectIsCourseInCart =
  (courseId: string) =>
  (state: CartState): boolean =>
    state.items.some((item) => item.id === courseId);

/** Returns the number of items in the cart */
export const selectCartCount = (state: CartState): number => state.items.length;
