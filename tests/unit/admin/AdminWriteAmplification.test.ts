import { describe, it, expect, beforeEach, vi } from "vitest";

const { batchSetSpy, batchCommitSpy, writeBatchSpy, setDocSpy } = vi.hoisted(() => {
  const setSpy = vi.fn();
  const commitSpy = vi.fn().mockResolvedValue(undefined);
  const batchSpy = vi.fn(() => ({
    set: setSpy,
    commit: commitSpy,
  }));
  return {
    batchSetSpy: setSpy,
    batchCommitSpy: commitSpy,
    writeBatchSpy: batchSpy,
    setDocSpy: vi.fn().mockResolvedValue(undefined),
  };
});

vi.mock("firebase/firestore", async () => {
  const actual = await vi.importActual<typeof import("firebase/firestore")>(
    "firebase/firestore"
  );
  return {
    ...actual,
    writeBatch: writeBatchSpy,
    setDoc: setDocSpy,
    doc: vi.fn((_db: unknown, col: string, id: string) => ({ path: `${col}/${id}` })),
  };
});

vi.mock("@/lib/firebase/config", () => ({
  db: { app: { name: "mock-app" }, type: "firestore" },
  auth: {},
  storage: {},
}));

import {
  applyUserModeration,
  adjustUserKarma,
  verifyUserProfile,
  toggleUserForcedFogMode,
  changeUserPlan,
  DEFAULT_STAFF_MEMBERS,
} from "@/lib/admin/adminService";
import type { ManagedUserProfile } from "@/types/admin";
import { MOCK_PROFILES } from "@/data/mockProfiles";

function makeRealManagedUser(id: string, codename: string): ManagedUserProfile {
  return {
    ...MOCK_PROFILES[0],
    id,
    codename,
    avatarUrl: "https://cdn.vessel.test/avatar.webp",
    coordinates: { lat: -34.58, lng: -58.43 },
    isDemo: true,
    respectScore: 80,
    isAntiGhost: false,
    moderationStatus: "active",
    userPlan: "free",
    isUnlimited: false,
    isFogMode: false,
    forcedFogMode: false,
  };
}

describe("adminService — Eliminación de Amplificación de Escrituras 2×N", () => {
  const operator = DEFAULT_STAFF_MEMBERS[0];
  const users: ManagedUserProfile[] = [
    makeRealManagedUser("real-user-1", "ALFA_REAL"),
    makeRealManagedUser("real-user-2", "BETA_REAL"),
    makeRealManagedUser("real-user-3", "GAMMA_REAL"),
    makeRealManagedUser("real-user-4", "DELTA_REAL"),
    makeRealManagedUser("real-user-5", "EPSILON_REAL"),
  ];

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("applyUserModeration (no-ban) solo escribe O(1) los 2 documentos del usuario afectado", () => {
    applyUserModeration(
      "real-user-2",
      "warned",
      "Advertencia puntual",
      operator,
      undefined,
      "real",
      users
    );

    expect(writeBatchSpy).toHaveBeenCalledTimes(1);
    expect(batchCommitSpy).toHaveBeenCalledTimes(1);
    expect(batchSetSpy).toHaveBeenCalledTimes(2);
    const paths = batchSetSpy.mock.calls.map((c) => (c[0] as { path: string }).path);
    expect(paths).toEqual(["vessel_profiles/real-user-2", "vessel_users/real-user-2"]);
  });

  it("applyUserModeration (banned) escribe únicamente los 3 documentos del usuario baneado (incl. blacklist)", () => {
    applyUserModeration(
      "real-user-3",
      "banned",
      "Acoso reiterado",
      operator,
      undefined,
      "real",
      users
    );

    expect(batchSetSpy).toHaveBeenCalledTimes(3);
    const paths = batchSetSpy.mock.calls.map((c) => (c[0] as { path: string }).path);
    expect(paths).toEqual([
      "vessel_profiles/real-user-3",
      "vessel_users/real-user-3",
      "vessel_blacklist/real-user-3",
    ]);
  });

  it("adjustUserKarma, verifyUserProfile, toggleUserForcedFogMode y changeUserPlan escriben O(1)", () => {
    adjustUserKarma("real-user-1", 10, "Buen trato", operator, "real", users);
    verifyUserProfile("real-user-4", true, "Liveness OK", operator, "real", users);
    toggleUserForcedFogMode("real-user-5", true, operator, "real", users);
    changeUserPlan("real-user-1", "unlimited", "Promo", operator, "real", users);

    expect(writeBatchSpy).toHaveBeenCalledTimes(4);
    expect(batchCommitSpy).toHaveBeenCalledTimes(4);
    expect(batchSetSpy).toHaveBeenCalledTimes(8);
  });
});
