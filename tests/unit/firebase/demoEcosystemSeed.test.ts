import { describe, it, expect, beforeEach } from "vitest";
import {
  getDemoLinkedChats,
  getDemoLinkedDiaryEntries,
  getDemoLinkedPulses,
  getDemoLinkedTransmissions,
  getDemoLinkedProfileViews,
  getDemoLinkedAlbums,
  getDemoLinkedVaultAudits,
  getDemoLinkedGroups,
  getDemoLinkedGroupMessages,
  getDemoLinkedTestimonials,
  getDemoLinkedReports,
  getDemoLinkedBoundaries,
  getDemoLinkedFavorites,
  getDemoLinkedPrepControl,
  applyDemoEcosystemToLocalStorage,
  purgeDemoEcosystemFromLocalStorage,
} from "@/lib/firebase/demoEcosystemSeed";
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from "@/lib/storage/localStorageSync";

describe("demoEcosystemSeed — cobertura completa de features", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("includes permanent, view_once, privacy_blur, timed_expiry, private/public/revoked albums, ephemeral text, and kind closure", () => {
    const chats = getDemoLinkedChats();
    const allMessages = Object.values(chats).flat();

    expect(allMessages.length).toBeGreaterThan(10);

    // 1. Normal permanent photos (received & sent)
    expect(
      allMessages.some(
        (m) =>
          m.senderId !== "me" &&
          m.mediaAttachment?.mode === "permanent" &&
          !m.mediaAttachment.sharedAlbumId
      )
    ).toBe(true);
    expect(
      allMessages.some(
        (m) =>
          m.senderId === "me" &&
          m.mediaAttachment?.mode === "permanent" &&
          !m.mediaAttachment.sharedAlbumId
      )
    ).toBe(true);

    // 2. View-once ephemeral photos (received & sent)
    expect(
      allMessages.some(
        (m) =>
          m.senderId !== "me" && m.mediaAttachment?.mode === "view_once"
      )
    ).toBe(true);
    expect(
      allMessages.some(
        (m) =>
          m.senderId === "me" && m.mediaAttachment?.mode === "view_once"
      )
    ).toBe(true);

    // 3. Privacy blur photo
    expect(
      allMessages.some((m) => m.mediaAttachment?.mode === "privacy_blur")
    ).toBe(true);

    // 4. Timed expiry photo (future expiration)
    const timed = allMessages.find(
      (m) => m.mediaAttachment?.mode === "timed_expiry"
    );
    expect(timed).toBeDefined();
    expect(Date.parse(timed!.mediaAttachment!.expiresAt!)).toBeGreaterThan(
      Date.now()
    );

    // 5. Received active private album with preview gallery + temporary key
    const receivedPrivateAlbum = allMessages.find(
      (m) =>
        m.senderId !== "me" &&
        m.mediaAttachment?.sharedAlbumId &&
        m.mediaAttachment.albumPrivacy === "private" &&
        !m.isRevoked &&
        !m.mediaAttachment.isRevoked
    );
    expect(receivedPrivateAlbum).toBeDefined();
    expect(
      receivedPrivateAlbum!.mediaAttachment!.albumPhotosPreview!.length
    ).toBeGreaterThan(1);

    // 6. Received public album
    expect(
      allMessages.some(
        (m) =>
          m.senderId !== "me" &&
          m.mediaAttachment?.sharedAlbumId &&
          m.mediaAttachment.albumPrivacy === "public"
      )
    ).toBe(true);

    // 7. Received revoked private album
    expect(
      allMessages.some(
        (m) =>
          m.senderId !== "me" &&
          m.mediaAttachment?.sharedAlbumId &&
          m.mediaAttachment.albumPrivacy === "private" &&
          (m.isRevoked || m.mediaAttachment.isRevoked)
      )
    ).toBe(true);

    // 8. Sent private album (allows testing revoke / reshare)
    expect(
      allMessages.some(
        (m) =>
          m.senderId === "me" &&
          m.mediaAttachment?.sharedAlbumId &&
          m.mediaAttachment.albumPrivacy === "private"
      )
    ).toBe(true);

    // 9. Ephemeral text message
    expect(
      allMessages.some(
        (m) =>
          m.isBurnOnView && !m.mediaAttachment && !m.isVoiceMessage && m.text
      )
    ).toBe(true);

    // 10. Kind closure message
    expect(allMessages.some((m) => Boolean(m.isKindClosure))).toBe(true);
  });

  it("genera toques compatibles con 3 estados, transmisiones 1-tap, vistas, álbumes, grupos, testimonios, límites, favoritos, PrEP y reportes válidos para firestore.rules", () => {
    const pulses = getDemoLinkedPulses();
    expect(pulses.some((p) => p.isPriority && Boolean(p.note) && !p.isRead)).toBe(true);
    expect(pulses.some((p) => p.returned && p.isRead)).toBe(true);

    const transmissions = getDemoLinkedTransmissions();
    expect(Object.values(transmissions).every((v) => v === 1)).toBe(true);

    expect(getDemoLinkedProfileViews().length).toBeGreaterThanOrEqual(4);
    const albums = getDemoLinkedAlbums();
    expect(albums.some((a) => a.privacy === "public")).toBe(true);
    expect(albums.some((a) => a.privacy === "private")).toBe(true);
    expect(getDemoLinkedVaultAudits("uid-me").length).toBeGreaterThanOrEqual(2);

    const groups = getDemoLinkedGroups("uid-me");
    const groupMsgs = getDemoLinkedGroupMessages();
    expect(groups.length).toBeGreaterThanOrEqual(2);
    expect(groupMsgs[groups[0].id]?.length).toBeGreaterThanOrEqual(2);

    const testimonials = getDemoLinkedTestimonials();
    expect(testimonials.some((t) => t.status === "pending")).toBe(true);
    expect(testimonials.some((t) => t.status === "approved")).toBe(true);

    const allowedReportKeys = new Set([
      "id", "reporterId", "reporterCodename", "reporterAvatar", "reportedUserId",
      "reportedUserCodename", "reportedUserAvatar", "reason", "severity", "source",
      "targetType", "groupId", "groupName", "messageId", "autoBlocked", "details",
      "status", "createdAt", "createdAtMs", "chatSnippet", "evidenceUrls",
    ]);
    const reports = getDemoLinkedReports("uid-me");
    expect(reports.length).toBeGreaterThanOrEqual(3);
    for (const r of reports) {
      for (const k of Object.keys(r)) {
        expect(allowedReportKeys.has(k)).toBe(true);
      }
      expect(r.status).toBe("pending");
    }

    expect(Object.keys(getDemoLinkedBoundaries()).length).toBeGreaterThanOrEqual(1);
    expect(getDemoLinkedFavorites().length).toBeGreaterThanOrEqual(2);
    expect(getDemoLinkedPrepControl().regimen).toBe("daily");

    const diary = getDemoLinkedDiaryEntries();
    const upcoming = diary.filter((e) => e.isUpcoming);
    const past = diary.filter((e) => !e.isUpcoming);
    expect(upcoming.length).toBeGreaterThanOrEqual(3);
    expect(upcoming.filter((e) => e.person.profileId !== "vessel-03").length).toBeGreaterThanOrEqual(2);
    expect(past.length).toBeGreaterThanOrEqual(3);
    expect(past.some((e) => e.satisfaction?.wouldRepeat === "yes")).toBe(true);
    expect(past.some((e) => e.satisfaction?.wouldRepeat === "maybe")).toBe(true);
  });

  it("applyDemoEcosystemToLocalStorage y purgeDemoEcosystemFromLocalStorage son simétricos y preservan datos reales", () => {
    saveToStorage(STORAGE_KEYS.ALBUMS, [
      { id: "real-album-1", title: "Real", privacy: "public", photos: [], createdAt: "2026-01-01" },
    ]);
    saveToStorage(STORAGE_KEYS.FAVORITES, ["real-user-1"]);

    applyDemoEcosystemToLocalStorage("uid-real");

    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.ALBUMS, []).some((a) => a.id === "demo-album-public-1")).toBe(true);
    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.ALBUMS, []).some((a) => a.id === "real-album-1")).toBe(true);
    expect(loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, [])).toContain("real-user-1");
    expect(loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, [])).toContain("vessel-03");
    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.GROUPS, []).some((g) => g.id.startsWith("grp-demo-"))).toBe(true);
    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.ADMIN_REPORTS, []).some((r) => r.id.startsWith("rep-demo-"))).toBe(true);

    purgeDemoEcosystemFromLocalStorage();

    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.ALBUMS, []).map((a) => a.id)).toEqual(["real-album-1"]);
    expect(loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, [])).toEqual(["real-user-1"]);
    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.GROUPS, []).some((g) => g.id.startsWith("grp-demo-"))).toBe(false);
    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.ADMIN_REPORTS, []).some((r) => r.id.startsWith("rep-demo-"))).toBe(false);
    expect(loadFromStorage<Array<{ viewerId: string }>>(STORAGE_KEYS.PROFILE_VIEWS, [])).toEqual([]);
    expect(loadFromStorage<Array<{ id: string }>>(STORAGE_KEYS.MY_TESTIMONIALS, [])).toEqual([]);
  });
});
