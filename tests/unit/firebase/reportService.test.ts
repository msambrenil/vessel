import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  submitModerationReport,
  RECENT_REPORTS_STORAGE_KEY,
} from "@/lib/firebase/reportService";
import { STORAGE_KEYS, loadFromStorage } from "@/lib/storage/localStorageSync";
import { ModerationReport } from "@/types/admin";

const mockSetDoc = vi.fn().mockResolvedValue(undefined);
const mockDoc = vi.fn((_db, _col, id) => ({ id }));

vi.mock("firebase/firestore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("firebase/firestore")>();
  return {
    ...actual,
    doc: (...args: Parameters<typeof mockDoc>) => mockDoc(...args),
    setDoc: (...args: unknown[]) => mockSetDoc(...args),
    serverTimestamp: () => "SERVER_TS",
  };
});

describe("reportService — submitModerationReport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("rejects self-reports for user targets", async () => {
    const res = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "YO",
      reportedUserId: "usr-1",
      reportedUserCodename: "YO",
      reason: "harassment_darkroom",
      source: "profile",
      targetType: "user",
    });

    expect(res.ok).toBe(false);
    expect(res.error).toBe("self_report");
    expect(mockSetDoc).not.toHaveBeenCalled();
  });

  it("rejects invalid report reasons", async () => {
    const res = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "YO",
      reportedUserId: "usr-2",
      reportedUserCodename: "OTRO",
      reason: "ghosting_abuse",
      source: "chat",
      targetType: "user",
    });

    expect(res.ok).toBe(false);
    expect(res.error).toBe("invalid_reason");
  });

  it("requires at least 10 characters when reason is 'other'", async () => {
    const shortRes = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "YO",
      reportedUserId: "usr-2",
      reportedUserCodename: "OTRO",
      reason: "other",
      details: "corto",
      source: "profile",
    });

    expect(shortRes.ok).toBe(false);
    expect(shortRes.error).toBe("details_required");

    const okRes = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "YO",
      reportedUserId: "usr-2",
      reportedUserCodename: "OTRO",
      reason: "other",
      details: "Situación específica detallada con más de diez caracteres.",
      source: "profile",
    });

    expect(okRes.ok).toBe(true);
    expect(okRes.report?.severity).toBe("medium");
  });

  it("assigns critical severity for P0 reasons and persists locally + Firestore", async () => {
    const res = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "ANA",
      reportedUserId: "usr-9",
      reportedUserCodename: "SOSPECHOSO",
      reason: "non_consensual_content",
      details: "Envió captura privada sin permiso.",
      source: "media_viewer",
      messageId: "msg-77",
      chatSnippet: "[Foto/Video en chat · ID msg-77]",
      autoBlocked: true,
    });

    expect(res.ok).toBe(true);
    expect(res.report?.severity).toBe("critical");
    expect(res.report?.status).toBe("pending");
    expect(res.report?.source).toBe("media_viewer");
    expect(res.report?.autoBlocked).toBe(true);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);

    const saved = loadFromStorage<ModerationReport[]>(
      STORAGE_KEYS.ADMIN_REPORTS,
      [],
      "real"
    );
    expect(saved.some((r) => r.id === res.reportId)).toBe(true);
  });

  it("blocks duplicate reports to the same user within 24h", async () => {
    const first = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "ANA",
      reportedUserId: "usr-2",
      reportedUserCodename: "OTRO",
      reason: "commercial_spam",
      source: "chat",
    });
    expect(first.ok).toBe(true);
    expect(window.localStorage.getItem(RECENT_REPORTS_STORAGE_KEY)).toBeTruthy();

    const second = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "ANA",
      reportedUserId: "usr-2",
      reportedUserCodename: "OTRO",
      reason: "harassment_darkroom",
      source: "profile",
    });
    expect(second.ok).toBe(false);
    expect(second.duplicate).toBe(true);
    expect(second.error).toBe("duplicate");
  });

  it("allows reporting two different messages in a group chat", async () => {
    const first = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "ANA",
      reportedUserId: "usr-5",
      reportedUserCodename: "SPAMMER",
      reason: "commercial_spam",
      source: "group_message",
      groupId: "grp-1",
      groupName: "Palermo",
      messageId: "m-1",
      chatSnippet: "Promo 1",
    });
    const second = await submitModerationReport({
      reporterId: "usr-1",
      reporterCodename: "ANA",
      reportedUserId: "usr-5",
      reportedUserCodename: "SPAMMER",
      reason: "illegal_sales_drugs",
      source: "group_message",
      groupId: "grp-1",
      groupName: "Palermo",
      messageId: "m-2",
      chatSnippet: "Promo 2",
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
  });
});
