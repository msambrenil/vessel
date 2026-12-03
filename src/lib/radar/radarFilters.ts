import type { FilterState, GenderInterest } from "@/types/vessel";

export function hasActiveGenderInterestsFilter(
  genderInterests?: GenderInterest[]
): boolean {
  return Boolean(
    Array.isArray(genderInterests) &&
      genderInterests.length > 0 &&
      !genderInterests.includes("all")
  );
}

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
    (hasActiveGenderInterestsFilter(filters.genderInterests) ? 1 : 0) +
    (filters.minIntensity > 1 ? 1 : 0) +
    (filters.immediateHostOnly ? 1 : 0) +
    filters.selectedKinks.length +
    (filters.energyVibes?.length || 0) +
    (filters.onlyAntiGhost ? 1 : 0) +
    (filters.onlyVerified ? 1 : 0) +
    (filters.onlyMutualKinks ? 1 : 0) +
    (filters.onlyFavorites ? 1 : 0) +
    (filters.onlyTappedMe ? 1 : 0) +
    (filters.clearPhotoOnly ? 1 : 0) +
    (filters.hasPrivateVaultOnly ? 1 : 0) +
    (filters.prepOnly ? 1 : 0) +
    (filters.minAge != null || filters.maxAge != null ? 1 : 0) +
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
      hasActiveGenderInterestsFilter(filters.genderInterests) ||
      filters.minIntensity > 1 ||
      filters.bodyStates.length < 3 ||
      filters.selectedKinks.length > 0 ||
      filters.clearPhotoOnly ||
      filters.hasPrivateVaultOnly ||
      filters.prepOnly ||
      filters.minAge != null ||
      filters.maxAge != null ||
      (filters.energyVibes?.length || 0) > 0
  );
}

/**
 * Returns true when any surgical high-intent PRO filter is active.
 * Free users see the first 2 live matches and a promo card for remaining results.
 */
export function hasSurgicalFiltersActive(filters: FilterState): boolean {
  return Boolean(
    filters.immediateHostOnly ||
      filters.selectedKinks.length > 0 ||
      filters.clearPhotoOnly ||
      filters.hasPrivateVaultOnly ||
      filters.prepOnly ||
      filters.minAge != null ||
      filters.maxAge != null
  );
}
