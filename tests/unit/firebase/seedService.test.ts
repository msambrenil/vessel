import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  seedDemoProfilesToFirestore,
  purgeDemoProfilesFromFirestore,
  getDemoProfilesStatus,
  subscribeToDemoProfilesStatus,
  PROFILES_COLLECTION,
  USERS_COLLECTION,
} from "@/lib/firebase/seedService";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { STORAGE_KEYS } from "@/lib/storage/localStorageSync";

// Mock de Firestore con vi.hoisted para evitar TDZ en hoisting
const {
  mockBatchSet,
  mockBatchDelete,
  mockBatchCommit,
  mockSetDoc,
  mockDeleteDoc,
  mockGetDoc,
} = vi.hoisted(() => ({
  mockBatchSet: vi.fn(),
  mockBatchDelete: vi.fn(),
  mockBatchCommit: vi.fn().mockResolvedValue(undefined),
  mockSetDoc: vi.fn().mockResolvedValue(undefined),
  mockDeleteDoc: vi.fn().mockResolvedValue(undefined),
  mockGetDoc: vi.fn().mockResolvedValue({ exists: () => false, data: () => ({}) }),
}));

const mockBatch = {
  set: mockBatchSet,
  delete: mockBatchDelete,
  commit: mockBatchCommit,
};

vi.mock("firebase/firestore", () => {
  return {
    collection: vi.fn().mockReturnValue("mock-collection"),
    doc: vi.fn((_db, col, id, ...rest) => ({
      path: `${col}/${id}${rest.length ? "/" + rest.join("/") : ""}`,
      id,
    })),
    writeBatch: vi.fn(() => mockBatch),
    getDoc: mockGetDoc,
    getDocs: vi.fn().mockResolvedValue({ docs: [], empty: true, forEach: vi.fn() }),
    query: vi.fn().mockReturnValue("mock-query"),
    where: vi.fn(),
    limit: vi.fn(),
    setDoc: mockSetDoc,
    deleteDoc: mockDeleteDoc,
    Timestamp: {
      fromDate: vi.fn((d: Date) => ({
        seconds: Math.floor(d.getTime() / 1000),
        nanoseconds: 0,
      })),
    },
    onSnapshot: vi.fn((_q, callback) => {
      callback({ size: 110 });
      return vi.fn(); // Unsubscribe
    }),
  };
});

describe("seedService — Sembrado y Purga de Perfiles Demo en Firestore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("debe sembrar los perfiles mock en Firestore con isDemo: true en lotes seguros y el ecosistema completo en storage", async () => {
    const result = await seedDemoProfilesToFirestore("superadmin@vessel.network", "test_admin_uid");

    expect(result.success).toBe(true);
    expect(result.count).toBe(MOCK_PROFILES.length);

    // Debe llamar a batch.set para cada perfil en vessel_profiles y vessel_users
    expect(mockBatchSet).toHaveBeenCalled();
    expect(mockBatchCommit).toHaveBeenCalled();

    // Validar que el primer perfil se haya configurado con isDemo: true
    const firstCallArgs = mockBatchSet.mock.calls[0];
    expect(firstCallArgs[1].isDemo).toBe(true);
    expect(firstCallArgs[1].isCurrentUser).toBe(false);

    // Debe sembrar chats y pulsos en Firestore
    expect(mockSetDoc).toHaveBeenCalled();

    // Debe hidratar localStorage con el ecosistema completo vinculado
    const chatsRaw = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES);
    expect(chatsRaw).toBeDefined();
    const chats = JSON.parse(chatsRaw!);
    expect(chats["vessel-03"]).toBeDefined(); // Chat con Mateo
    expect(chats["vessel-01"]).toBeDefined(); // Chat con Klaus

    const diaryRaw = localStorage.getItem(STORAGE_KEYS.DIARY);
    expect(diaryRaw).toBeDefined();
    const diary = JSON.parse(diaryRaw!);
    expect(diary.filter((d: any) => d.isUpcoming).length).toBeGreaterThanOrEqual(3);
    expect(diary.filter((d: any) => !d.isUpcoming).length).toBeGreaterThanOrEqual(3);
    expect(diary.some((d: any) => d.person?.profileId === "vessel-03")).toBe(true); // Cita hoy con Mateo
    expect(
      mockSetDoc.mock.calls.some(
        (args) =>
          args[0]?.path === "vessel_users/test_admin_uid" &&
          Array.isArray(args[1]?.diaryEntries) &&
          args[1].diaryEntries.length >= 6
      )
    ).toBe(true);

    const pulsesRaw = localStorage.getItem(STORAGE_KEYS.RECEIVED_PULSES);
    expect(pulsesRaw).toBeDefined();
    const pulses = JSON.parse(pulsesRaw!);
    expect(pulses.some((p: any) => p.fromProfileId === "vessel-03" && p.returned)).toBe(true); // Onda mutua

    const pactsRaw = localStorage.getItem(STORAGE_KEYS.ENCOUNTER_PACTS);
    expect(pactsRaw).toBeDefined();
    const pacts = JSON.parse(pactsRaw!);
    expect(pacts["pact_vessel-03"]).toBeDefined();
    expect(pacts["pact_vessel-03"].rendezvousPin).toBe("7492");

    // Ecosistema extendido: vistas, álbumes, auditoría, grupos, testimonios, reportes, límites, favoritos y PrEP
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE_VIEWS) || "[]").length).toBeGreaterThanOrEqual(4);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.ALBUMS) || "[]").some((a: any) => a.id === "demo-album-private-1")).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.VAULT_AUDITS) || "[]").some((a: any) => a.id === "demo-audit-1")).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.GROUPS) || "[]").some((g: any) => g.id === "grp-demo-palermo-previa")).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.MY_TESTIMONIALS) || "[]").some((t: any) => t.id === "testim-demo-pending-1")).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_REPORTS) || "[]").some((r: any) => r.id === "rep-demo-1")).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.BOUNDARIES) || "{}")["vessel-07"]).toBeDefined();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || "[]")).toContain("vessel-03");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.PREP_CONTROL) || "{}").regimen).toBe("daily");
  });

  it("debe purgar todos los perfiles de demostración y el ecosistema demo de Firestore y storage", async () => {
    // Primero sembramos para tener datos
    await seedDemoProfilesToFirestore("superadmin@vessel.network", "test_admin_uid");

    const { getDocs } = await import("firebase/firestore");
    (getDocs as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      docs: [],
      empty: true,
      forEach: (cb: (doc: { id: string }) => void) => {
        cb({ id: "vessel-01" });
        cb({ id: "vessel-02" });
      },
    });

    const result = await purgeDemoProfilesFromFirestore("test_admin_uid");

    expect(result.success).toBe(true);
    expect(mockBatchDelete).toHaveBeenCalled();
    expect(mockBatchCommit).toHaveBeenCalled();

    // Debe limpiar el ecosistema de localStorage
    const diaryRaw = localStorage.getItem(STORAGE_KEYS.DIARY);
    const diary = JSON.parse(diaryRaw || "[]");
    expect(diary.some((d: any) => d.id?.startsWith("diary-demo-"))).toBe(false);

    const pactsRaw = localStorage.getItem(STORAGE_KEYS.ENCOUNTER_PACTS);
    const pacts = JSON.parse(pactsRaw || "{}");
    expect(pacts["pact_vessel-03"]).toBeUndefined();

    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_REPORTS) || "[]")).toEqual([]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.GROUPS) || "[]")).toEqual([]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE_VIEWS) || "[]")).toEqual([]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.VAULT_AUDITS) || "[]")).toEqual([]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || "[]")).toEqual([]);
  });

  it("debe consultar el estado de perfiles demo en Firestore", async () => {
    const { getDocs } = await import("firebase/firestore");
    (getDocs as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      size: 110,
    });

    const status = await getDemoProfilesStatus();
    expect(status.count).toBe(110);
    expect(status.hasDemoData).toBe(true);
  });

  it("debe suscribirse reactivamente al conteo de perfiles demo", () => {
    const onUpdate = vi.fn();
    const unsub = subscribeToDemoProfilesStatus(onUpdate);

    expect(onUpdate).toHaveBeenCalledWith({
      count: 110,
      hasDemoData: true,
    });
    expect(typeof unsub).toBe("function");
  });
});
