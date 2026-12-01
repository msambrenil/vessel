import type { Transition } from "framer-motion";

/**
 * Verified Material Design 3 Expressive (mde-ojitos) Spring Physics (m = 1, c = 2ζ√k).
 * Standard Scheme (ζ = 0.9) is reserved for dense Admin operations & structural transitions.
 * Expressive Scheme (ζ = 0.6 - 0.8) is reserved for 1-2 hero moments per viewport in Client.
 * Effects Springs (ζ = 1.0) are critically damped with ZERO overshoot for opacity & color.
 */
export const m3eSprings = {
  // Expressive Scheme (Client hero moments, interactive droplet morphs, max 1-2 per view)
  expressiveFastSpatial: {
    type: "spring",
    stiffness: 800,
    damping: 34,
    mass: 1,
  } as const satisfies Transition, // ζ = 0.6

  expressiveDefaultSpatial: {
    type: "spring",
    stiffness: 380,
    damping: 31.2,
    mass: 1,
  } as const satisfies Transition, // ζ = 0.8

  expressiveSlowSpatial: {
    type: "spring",
    stiffness: 200,
    damping: 22.6,
    mass: 1,
  } as const satisfies Transition, // ζ = 0.8

  // Standard Scheme (Admin tables, dense workflows, multi-pane transitions)
  standardFastSpatial: {
    type: "spring",
    stiffness: 1400,
    damping: 67.4,
    mass: 1,
  } as const satisfies Transition, // ζ = 0.9

  standardDefaultSpatial: {
    type: "spring",
    stiffness: 700,
    damping: 47.6,
    mass: 1,
  } as const satisfies Transition, // ζ = 0.9

  standardSlowSpatial: {
    type: "spring",
    stiffness: 300,
    damping: 31.2,
    mass: 1,
  } as const satisfies Transition, // ζ = 0.9

  // Effects (Both schemes — critically damped ζ = 1.0, ZERO overshoot for opacity/color)
  fastEffects: {
    type: "spring",
    stiffness: 3800,
    damping: 123.3,
    mass: 1,
  } as const satisfies Transition, // ζ = 1.0

  defaultEffects: {
    type: "spring",
    stiffness: 1600,
    damping: 80,
    mass: 1,
  } as const satisfies Transition, // ζ = 1.0

  slowEffects: {
    type: "spring",
    stiffness: 800,
    damping: 56.6,
    mass: 1,
  } as const satisfies Transition, // ζ = 1.0
} as const;

export type M3eSpringName = keyof typeof m3eSprings;
