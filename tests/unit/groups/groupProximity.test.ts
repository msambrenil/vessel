import { describe, it, expect } from "vitest";
import { resolveGroupMembersWithProximity } from "@/lib/groups/groupProximity";
import { VesselProfile } from "@/types/vessel";

const makeProfile = (
  id: string,
  codename: string,
  overrides: Partial<VesselProfile> = {}
): VesselProfile =>
  ({
    id,
    codename,
    age: 28,
    showAge: true,
    yoSoy: "Atlético / Deportista",
    mobility: "Tengo depto / lugar",
    hivStatus: "Negativo en PrEP",
    distanceMeters: 5000,
    bodyState: "open",
    role: "Versatile",
    heightCm: 180,
    weightKg: 75,
    bodyArchetype: "Athletic",
    intensity: 3,
    hosting: "Tengo depto / lugar",
    tagline: "",
    statement: "",
    avatarUrl: "",
    verification: {
      isVerified: true,
      hasFacialPrivacy: false,
      badgeLabel: "VERIFIED",
      trustScore: 100,
    },
    totalEncountersVerified: 0,
    coordinates: { lat: -34.5885, lng: -58.4376 },
    ...overrides,
  }) as VesselProfile;

describe("resolveGroupMembersWithProximity", () => {
  it("highlights nearby members (<= 2000m) and very nearby (< 500m) sorted first", () => {
    const far = makeProfile("u-far", "FAR_GUY", {
      distanceMeters: 4200,
      bodyState: "open",
    });
    const near1800 = makeProfile("u-near", "NEAR_GUY", {
      distanceMeters: 1800,
      bodyState: "occupied",
    });
    const veryNear320 = makeProfile("u-close", "CLOSE_GUY", {
      distanceMeters: 320,
      bodyState: "open",
    });

    const profilesMap = new Map<string, VesselProfile>([
      [far.id, far],
      [near1800.id, near1800],
      [veryNear320.id, veryNear320],
    ]);

    const result = resolveGroupMembersWithProximity({
      memberIds: ["u-far", "u-near", "u-close", "me"],
      adminIds: ["u-far"],
      profilesMap,
      currentUserUid: "me",
      myProfile: { codename: "MY_USER" },
    });

    expect(result.map((m) => m.id)).toEqual([
      "u-close",
      "u-near",
      "u-far",
      "me",
    ]);

    expect(result[0].isNearby).toBe(true);
    expect(result[0].isVeryNearby).toBe(true);
    expect(result[1].isNearby).toBe(true);
    expect(result[1].isVeryNearby).toBe(false);
    expect(result[2].isNearby).toBe(false);
    expect(result[2].isAdmin).toBe(true);
  });

  it("hides distance and excludes stealth-mode users from nearby highlights", () => {
    const stealth = makeProfile("u-stealth", "GHOST_USER", {
      distanceMeters: 120,
      isStealth: true,
    });
    const profilesMap = new Map<string, VesselProfile>([[stealth.id, stealth]]);

    const result = resolveGroupMembersWithProximity({
      memberIds: ["u-stealth"],
      profilesMap,
    });

    expect(result[0].isStealthHidden).toBe(true);
    expect(result[0].distanceMeters).toBeUndefined();
    expect(result[0].isNearby).toBe(false);
    expect(result[0].isVeryNearby).toBe(false);
  });
});
