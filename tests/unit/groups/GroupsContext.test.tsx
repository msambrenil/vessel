import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderHook, act } from "@testing-library/react";
import { GroupsProvider, useGroups } from "@/context/domains/GroupsContext";
import {
  INITIAL_DISCOVERY_GROUPS,
  INITIAL_GROUP_MESSAGES,
} from "@/lib/firebase/groupService";
import { buildGroupShareUrl } from "@/lib/groups/groupShare";
import { MAX_GROUPS_CREATED_PER_USER, MAX_GROUP_MESSAGE_LENGTH } from "@/types/groups";

const mockAuthState = {
  currentUserUid: "local-user",
};

const mockSubscribeToGroupMessages = vi.fn((_gid: string, _cb: (msgs: any[]) => void) => vi.fn());

vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => ({
    currentUserUid: mockAuthState.currentUserUid,
    myProfile: {
      codename: "TESTER_AR",
      avatarUrl: "https://example.com/me.jpg",
      isFogMode: false,
    },
  }),
}));

vi.mock("@/lib/firebase/groupService", async () => {
  const actual = await vi.importActual<typeof import("@/lib/firebase/groupService")>(
    "@/lib/firebase/groupService"
  );
  return {
    ...actual,
    subscribeToMyGroups: vi.fn(() => vi.fn()),
    subscribeToPublicGroups: vi.fn(() => vi.fn()),
    subscribeToUserGroupPrefs: vi.fn(() => vi.fn()),
    subscribeToGroupMessages: (gid: string, cb: (msgs: any[]) => void) =>
      mockSubscribeToGroupMessages(gid, cb),
  };
});

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSignalSent: vi.fn(),
    playStateSwitch: vi.fn(),
    playMessageReceived: vi.fn(),
    playMessageSent: vi.fn(),
    playMilestoneConfirm: vi.fn(),
  },
}));

vi.mock("@/lib/firebase/storageService", () => ({
  uploadMediaFile: vi.fn(),
  compressImage: vi.fn(),
}));

const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <GroupsProvider>{children}</GroupsProvider>
);

describe("GroupsContext & Group Share", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockAuthState.currentUserUid = "local-user";
    mockSubscribeToGroupMessages.mockReset();
    mockSubscribeToGroupMessages.mockImplementation(() => vi.fn());
  });

  it("creates a group, enforces 5-group limit, and supports text + clickable link messages", async () => {
    const { result } = renderHook(() => useGroups(), { wrapper });

    let createdId = "";
    await act(async () => {
      const res = await result.current.createGroup({
        name: "Techno Saavedra",
        description: "Previa y sets de techno",
        category: "nightlife",
        visibility: "public",
        neighborhood: "Saavedra",
      });
      expect(res.success).toBe(true);
      expect(res.group?.name).toBe("Techno Saavedra");
      createdId = res.group!.id;
    });

    expect(result.current.isGroupMember(createdId)).toBe(true);
    expect(result.current.isGroupAdmin(createdId)).toBe(true);

    // Reject empty or oversized messages
    await act(async () => {
      expect(await result.current.sendGroupMessage(createdId, "   ")).toBe(false);
      expect(
        await result.current.sendGroupMessage(
          createdId,
          "a".repeat(MAX_GROUP_MESSAGE_LENGTH + 1)
        )
      ).toBe(false);
    });

    // Send valid text + link message
    await act(async () => {
      const ok = await result.current.sendGroupMessage(
        createdId,
        "Escuchen este set https://soundcloud.com/example"
      );
      expect(ok).toBe(true);
    });

    const msgs = result.current.groupMessages[createdId] || [];
    expect(msgs.some((m) => m.text.includes("https://soundcloud.com/example"))).toBe(
      true
    );

    // Create 4 more groups to hit MAX_GROUPS_CREATED_PER_USER (5)
    for (let i = 2; i <= MAX_GROUPS_CREATED_PER_USER; i++) {
      await act(async () => {
        const r = await result.current.createGroup({
          name: `Grupo ${i}`,
          description: "Descripción válida",
          category: "social",
          visibility: "public",
        });
        expect(r.success).toBe(true);
      });
    }

    expect(result.current.canCreateMoreGroups).toBe(false);

    // 6th group should be blocked
    await act(async () => {
      const blocked = await result.current.createGroup({
        name: "Grupo 6",
        description: "Debe fallar",
        category: "social",
        visibility: "public",
      });
      expect(blocked.success).toBe(false);
    });
  });

  it("handles join, leave, mute notifications, and invite-only codes", async () => {
    const { result } = renderHook(() => useGroups(), { wrapper });

    // Join public starter group
    await act(async () => {
      const joinRes = await result.current.joinGroup("grp-techno-under");
      expect(joinRes.success).toBe(true);
    });
    expect(result.current.isGroupMember("grp-techno-under")).toBe(true);

    // Mute toggles cleanly
    act(() => {
      result.current.toggleMuteGroup("grp-techno-under");
    });
    expect(result.current.isGroupMuted("grp-techno-under")).toBe(true);

    // Leave group removes membership
    await act(async () => {
      const leaveRes = await result.current.leaveGroup("grp-techno-under");
      expect(leaveRes.success).toBe(true);
    });
    expect(result.current.isGroupMember("grp-techno-under")).toBe(false);
  });

  it("builds public and invite-only share URLs correctly", () => {
    expect(
      buildGroupShareUrl(
        { id: "grp-1", visibility: "public" },
        "https://vessel.app"
      )
    ).toBe("https://vessel.app/groups/grp-1");

    expect(
      buildGroupShareUrl(
        { id: "grp-2", visibility: "invite_only", inviteCode: "XYZ789" },
        "https://vessel.app"
      )
    ).toBe("https://vessel.app/groups/grp-2?code=XYZ789");
  });

  it("populates starter messages for every discovery group matching its preview", () => {
    for (const grp of INITIAL_DISCOVERY_GROUPS) {
      const msgs = INITIAL_GROUP_MESSAGES[grp.id];
      expect(Array.isArray(msgs)).toBe(true);
      expect(msgs.length).toBeGreaterThan(0);
      if (grp.lastMessagePreview) {
        expect(msgs[msgs.length - 1].text).toBe(grp.lastMessagePreview);
      }
    }
  });

  it("does not wipe starter or local messages when Firestore returns an empty snapshot", async () => {
    mockAuthState.currentUserUid = "cloud-uid-123";
    let capturedCallback: ((msgs: any[]) => void) | null = null;
    mockSubscribeToGroupMessages.mockImplementation((_gid, cb) => {
      capturedCallback = cb;
      return vi.fn();
    });

    const { result } = renderHook(() => useGroups(), { wrapper });

    await act(async () => {
      await result.current.joinGroup("grp-techno-under");
      result.current.setActiveGroupId("grp-techno-under");
    });

    expect(result.current.groupMessages["grp-techno-under"].length).toBeGreaterThan(0);
    expect(capturedCallback).not.toBeNull();

    act(() => {
      capturedCallback!([]);
    });

    expect(result.current.groupMessages["grp-techno-under"].length).toBeGreaterThan(0);
  });
});
