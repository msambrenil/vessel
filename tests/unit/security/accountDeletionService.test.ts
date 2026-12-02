import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  mockDeletedPaths,
  mockUpdatedGroups,
  mockReleaseCodename,
  mockQueryResults,
} = vi.hoisted(() => ({
  mockDeletedPaths: [] as string[],
  mockUpdatedGroups: [] as Array<{ path: string; data: Record<string, unknown> }>,
  mockReleaseCodename: vi.fn().mockResolvedValue(true),
  mockQueryResults: new Map<string, Array<{ path: string; data: () => Record<string, unknown> }>>(),
}));

vi.mock("@/lib/firebase/config", () => ({
  auth: null,
  db: { app: { name: "mock-app" } },
}));

vi.mock("@/lib/firebase/identityDeduplicationService", () => ({
  releaseCodename: (...args: unknown[]) => mockReleaseCodename(...args),
}));

vi.mock("@/lib/firebase/authService", () => ({
  getAuthErrorMessage: vi.fn(() => "auth_error"),
}));

vi.mock("firebase/auth", () => ({
  deleteUser: vi.fn(),
  EmailAuthProvider: { credential: vi.fn() },
  GoogleAuthProvider: vi.fn(function (this: { setCustomParameters: () => void }) {
    this.setCustomParameters = vi.fn();
  }),
  reauthenticateWithCredential: vi.fn(),
  reauthenticateWithPopup: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db: unknown, ...segments: string[]) => ({
    kind: "collection",
    path: segments.join("/"),
  })),
  doc: vi.fn((_db: unknown, ...segments: string[]) => ({
    kind: "doc",
    path: segments.join("/"),
  })),
  where: vi.fn((field: string, op: string, val: unknown) => ({
    field,
    op,
    val,
  })),
  query: vi.fn((colRef: { path: string }, clause: { field: string; val: unknown }) => ({
    kind: "query",
    path: colRef.path,
    clause,
  })),
  deleteDoc: vi.fn(async (ref: { path: string }) => {
    mockDeletedPaths.push(ref.path);
  }),
  updateDoc: vi.fn(async (ref: { path: string }, data: Record<string, unknown>) => {
    mockUpdatedGroups.push({ path: ref.path, data });
  }),
  getDocs: vi.fn(async (target: { path: string; clause?: { field: string; val: unknown } }) => {
    const key = target.clause
      ? `${target.path}?${target.clause.field}=${String(target.clause.val)}`
      : target.path;
    const rawDocs = mockQueryResults.get(key) || [];
    return {
      empty: rawDocs.length === 0,
      docs: rawDocs.map((d) => ({
        id: d.path.split("/").pop() || "doc",
        ref: { path: d.path },
        data: d.data,
      })),
    };
  }),
}));

import { purgeUserFirestoreData } from "@/lib/firebase/accountDeletionService";

describe("accountDeletionService — Borrado en Cascada Firestore", () => {
  beforeEach(() => {
    mockDeletedPaths.length = 0;
    mockUpdatedGroups.length = 0;
    mockQueryResults.clear();
    mockReleaseCodename.mockClear();
  });

  it("purga vistas de perfil, auditorías de bóveda, testimonios, mensajes y pactos de chat", async () => {
    const uid = "uid-target-99";
    mockQueryResults.set(`vessel_profile_views/${uid}/viewers`, [
      { path: `vessel_profile_views/${uid}/viewers/v1`, data: () => ({}) },
    ]);
    mockQueryResults.set(`vessel_vault_audits/${uid}/events`, [
      { path: `vessel_vault_audits/${uid}/events/e1`, data: () => ({}) },
    ]);
    mockQueryResults.set(`vessel_testimonials?authorUid=${uid}`, [
      { path: "vessel_testimonials/t-auth", data: () => ({}) },
    ]);
    mockQueryResults.set(`vessel_testimonials?senderId=${uid}`, [
      { path: "vessel_testimonials/t-send", data: () => ({}) },
    ]);
    mockQueryResults.set(`vessel_testimonials?targetUid=${uid}`, [
      { path: "vessel_testimonials/t-recv", data: () => ({}) },
    ]);
    mockQueryResults.set(`vessel_chats?participants=${uid}`, [
      { path: "vessel_chats/chat_a_b", data: () => ({}) },
    ]);
    mockQueryResults.set(`vessel_chats/chat_a_b/messages?senderId=${uid}`, [
      { path: "vessel_chats/chat_a_b/messages/m1", data: () => ({}) },
    ]);
    mockQueryResults.set("vessel_chats/chat_a_b/pacts", [
      { path: "vessel_chats/chat_a_b/pacts/p1", data: () => ({}) },
    ]);
    mockQueryResults.set(`vessel_groups?memberIds=${uid}`, [
      {
        path: "vessel_groups/g1",
        data: () => ({ memberIds: [uid, "other-user"] }),
      },
    ]);

    await purgeUserFirestoreData(uid, "DARK_NOVA");

    expect(mockDeletedPaths).toContain(`vessel_users/${uid}`);
    expect(mockDeletedPaths).toContain(`vessel_profiles/${uid}`);
    expect(mockDeletedPaths).toContain(`vessel_profile_views/${uid}`);
    expect(mockDeletedPaths).toContain(`vessel_profile_views/${uid}/viewers/v1`);
    expect(mockDeletedPaths).toContain(`vessel_vault_audits/${uid}`);
    expect(mockDeletedPaths).toContain(`vessel_vault_audits/${uid}/events/e1`);
    expect(mockDeletedPaths).toContain("vessel_testimonials/t-auth");
    expect(mockDeletedPaths).toContain("vessel_testimonials/t-send");
    expect(mockDeletedPaths).toContain("vessel_testimonials/t-recv");
    expect(mockDeletedPaths).toContain("vessel_chats/chat_a_b/messages/m1");
    expect(mockDeletedPaths).toContain("vessel_chats/chat_a_b/pacts/p1");
    expect(mockReleaseCodename).toHaveBeenCalledWith("DARK_NOVA", uid);
    expect(mockUpdatedGroups).toEqual([
      expect.objectContaining({
        path: "vessel_groups/g1",
        data: expect.objectContaining({
          memberIds: ["other-user"],
          memberCount: 1,
        }),
      }),
    ]);
  });
});
