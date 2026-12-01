import type { FilterState } from "@/types/vessel";

/**
 * Single source of truth for active radar filter count across `/radar` and `/radar/filters`.
 */
export function countActiveRadarFilters(
  filters: FilterState,
  isOnTheClockFilterActive: boolean
): number {
  return (
    (filters.bodyStates.length < 3 ? 1 : 0) +
    filters.roles.length +
    (filters.minIntensity > 1 ? 1 : 0) +
    (filters.immediateHostOnly ? 1 : 0) +
    filters.selectedKinks.length +
    (filters.energyVibes?.length || 0) +
    (filters.onlyAntiGhost ? 1 : 0) +
    (filters.onlyVerified ? 1 : 0) +
    (filters.onlyMutualKinks ? 1 : 0) +
    (filters.onlyFavorites ? 1 : 0) +
    (filters.substanceAtmospheres && filters.substanceAtmospheres.length > 0 ? 1 : 0) +
    ((filters.searchQuery?.trim() ?? "") !== "" ? 1 : 0) +
    (isOnTheClockFilterActive ? 1 : 0)
  );
}

/**
 * Returns true when any deep filter configured on `/radar/filters` (outside the 1-tap quick rail) is active.
 */
export function hasDeepRadarFilters(filters: FilterState): boolean {
  return Boolean(
    (filters.searchQuery?.trim() ?? "") !== "" ||
      filters.roles.length > 0 ||
      filters.minIntensity > 1 ||
      filters.bodyStates.length < 3 ||
      filters.selectedKinks.length > 0 ||
      (filters.energyVibes?.length || 0) > 0 ||
      (filters.substanceAtmospheres?.length || 0) > 0
  );
}
