import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ReportUserSheet } from "@/components/safety/ReportUserSheet";
import { USER_REPORT_REASONS } from "@/data/reportReasonsCatalog";

const mockApplyBoundaryProtocol = vi.fn();
const mockGetBoundaryForProfile = vi.fn();
const mockShowToast = vi.fn();
const mockSubmitModerationReport = vi.fn();

vi.mock("@/context/VesselContext", () => ({
  useAuth: () => ({
    currentUserUid: "usr-me",
    myProfile: {
      id: "usr-me",
      codename: "YO_VESSEL",
      avatarUrl: "https://example.com/me.jpg",
    },
  }),
  useChatOptional: () => ({
    applyBoundaryProtocol: mockApplyBoundaryProtocol,
    getBoundaryForProfile: mockGetBoundaryForProfile,
  }),
  useSettings: () => ({
    language: "es",
  }),
}));

vi.mock("@/components/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/ui")>();
  return {
    ...actual,
    useToast: () => ({ showToast: mockShowToast }),
  };
});

vi.mock("@/lib/firebase/reportService", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/firebase/reportService")>();
  return {
    ...actual,
    submitModerationReport: (...args: unknown[]) =>
      mockSubmitModerationReport(...args),
  };
});

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playSuccess: vi.fn(),
    playError: vi.fn(),
  },
}));

describe("ReportUserSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetBoundaryForProfile.mockReturnValue(null);
    mockSubmitModerationReport.mockResolvedValue({
      ok: true,
      reportId: "rep-test-1",
    });
  });

  it("renders all 9 report reason chips and keeps submit disabled until a reason is selected", () => {
    render(
      <ReportUserSheet
        isOpen={true}
        onClose={vi.fn()}
        targetId="usr-target"
        targetName="Matias Allasia"
        source="profile"
      />
    );

    expect(screen.getByText("Reportar a Matias Allasia")).toBeInTheDocument();

    for (const reason of USER_REPORT_REASONS) {
      expect(
        screen.getByTestId(`report-reason-${reason.id}`)
      ).toBeInTheDocument();
    }

    const submitBtn = screen.getByTestId("submit-report-btn");
    expect(submitBtn).toBeDisabled();

    fireEvent.click(screen.getByTestId("report-reason-harassment_darkroom"));
    expect(submitBtn).not.toBeDisabled();
  });

  it("requires details when 'other' reason is selected", () => {
    render(
      <ReportUserSheet
        isOpen={true}
        onClose={vi.fn()}
        targetId="usr-target"
        targetName="Matias"
        source="chat"
      />
    );

    fireEvent.click(screen.getByTestId("report-reason-other"));
    const submitBtn = screen.getByTestId("submit-report-btn");
    expect(submitBtn).toBeDisabled();

    const textarea = screen.getByPlaceholderText(
      "Contanos qué pasó (mín. 10 caracteres)"
    );
    fireEvent.change(textarea, {
      target: { value: "Comportamiento sospechoso en el chat." },
    });
    expect(submitBtn).not.toBeDisabled();
  });

  it("submits report and applies hard_boundary when 'Bloquear también' is active by default", async () => {
    const onClose = vi.fn();
    const onReported = vi.fn();

    render(
      <ReportUserSheet
        isOpen={true}
        onClose={onClose}
        targetId="usr-target"
        targetName="Matias"
        source="chat"
        chatSnippet="Mensaje molesto"
        onReported={onReported}
      />
    );

    fireEvent.click(screen.getByTestId("report-reason-safety_concern"));
    fireEvent.click(screen.getByTestId("submit-report-btn"));

    await waitFor(() => {
      expect(mockSubmitModerationReport).toHaveBeenCalledWith(
        expect.objectContaining({
          reporterId: "usr-me",
          reportedUserId: "usr-target",
          reportedUserCodename: "Matias",
          reason: "safety_concern",
          source: "chat",
          targetType: "user",
          chatSnippet: "Mensaje molesto",
          autoBlocked: true,
        })
      );
    });

    expect(mockApplyBoundaryProtocol).toHaveBeenCalledWith(
      "usr-target",
      expect.objectContaining({
        protocol: "hard_boundary",
        chatStatus: "disconnected",
        privateVaultRevoked: true,
        radarVisibility: "hidden",
      })
    );
    expect(onReported).toHaveBeenCalledWith({
      reportId: "rep-test-1",
      blocked: true,
    });
    expect(onClose).toHaveBeenCalled();
  });

  it("does NOT block when switch is turned off or when reporting a group", async () => {
    const onClose = vi.fn();

    const { rerender } = render(
      <ReportUserSheet
        isOpen={true}
        onClose={onClose}
        targetId="usr-target"
        targetName="Matias"
        source="profile"
      />
    );

    const blockSwitch = screen.getByRole("switch");
    fireEvent.click(blockSwitch);
    fireEvent.click(screen.getByTestId("report-reason-commercial_spam"));
    fireEvent.click(screen.getByTestId("submit-report-btn"));

    await waitFor(() => {
      expect(mockSubmitModerationReport).toHaveBeenCalledWith(
        expect.objectContaining({
          autoBlocked: false,
        })
      );
    });
    expect(mockApplyBoundaryProtocol).not.toHaveBeenCalled();

    vi.clearAllMocks();
    rerender(
      <ReportUserSheet
        isOpen={true}
        onClose={onClose}
        targetType="group"
        targetId="grp-1"
        targetName="Palermo Night"
        groupId="grp-1"
        groupName="Palermo Night"
        source="group_info"
      />
    );

    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("report-reason-commercial_spam"));
    fireEvent.click(screen.getByTestId("submit-report-btn"));

    await waitFor(() => {
      expect(mockSubmitModerationReport).toHaveBeenCalledWith(
        expect.objectContaining({
          targetType: "group",
          groupId: "grp-1",
          autoBlocked: false,
        })
      );
    });
    expect(mockApplyBoundaryProtocol).not.toHaveBeenCalled();
  });
});
