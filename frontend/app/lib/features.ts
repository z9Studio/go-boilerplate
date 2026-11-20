import flags from "@features";

/** Flag names from features.json (repo root, also embedded in the Go binary). */
export type FeatureName = keyof typeof flags;

/** Compile-time feature switch; unknown names are off. */
export function isEnabled(name: FeatureName): boolean {
  return (flags as Record<string, boolean>)[name] === true;
}
