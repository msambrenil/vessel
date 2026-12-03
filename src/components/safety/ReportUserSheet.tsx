"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, MessageSquareText, ShieldAlert } from "lucide-react";
import { useAuth, useChatOptional, useSettings } from "@/context/VesselContext";
import {
  USER_REPORT_REASONS,
  getReportReasonMeta,
} from "@/data/reportReasonsCatalog";
import {
  MAX_REPORT_DETAILS_LENGTH,
  MIN_OTHER_REPORT_DETAILS_LENGTH,
  submitModerationReport,
} from "@/lib/firebase/reportService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  ReportReason,
  ReportSource,
  ReportTargetType,
} from "@/types/admin";
import { SupportedLanguage } from "@/types/vessel";
import {
  AlertBanner,
  BrutalistButton,
  BrutalistSwitch,
  BrutalistTextarea,
  StealthChoiceChip,
  TacticalBottomSheet,
  useToast,
} from "@/components/ui";

export interface ReportUserSheetProps {
  isOpen: boolean;
  onClose: () => void;
  targetId: string;
  targetName: string;
  targetAvatar?: string;
  targetType?: ReportTargetType;
  source: ReportSource;
  chatSnippet?: string;
  messageId?: string;
  groupId?: string;
  groupName?: string;
  defaultReason?: ReportReason;
  onReported?: (result: { reportId: string; blocked: boolean }) => void;
}

export const ReportUserSheet: React.FC<ReportUserSheetProps> = ({
  isOpen,
  onClose,
  targetId,
  targetName,
  targetAvatar,
  targetType = "user",
  source,
  chatSnippet,
  messageId,
  groupId,
  groupName,
  defaultReason,
  onReported,
}) => {
  const { currentUserUid, myProfile } = useAuth();
  const chatCtx = useChatOptional();
  const { language } = useSettings();
  const { showToast } = useToast();

  const lang: SupportedLanguage =
    language === "en" ? "en" : language === "pt" ? "pt" : "es";

  const existingBoundary =
    targetType === "user" && chatCtx?.getBoundaryForProfile
      ? chatCtx.getBoundaryForProfile(targetId)
      : null;
  const alreadyBlocked = existingBoundary?.protocol === "hard_boundary";

  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(
    defaultReason ?? null
  );
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(
    targetType === "user" && !alreadyBlocked
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedReason(defaultReason ?? null);
    setDetails("");
    setAlsoBlock(targetType === "user" && !alreadyBlocked);
    setErrorMsg(null);
    setIsSubmitting(false);
  }, [isOpen, targetId, defaultReason, targetType, alreadyBlocked]);

  if (!isOpen) {
    return null;
  }

  const selectedMeta = selectedReason
    ? getReportReasonMeta(selectedReason)
    : undefined;
  const requiresDetails = Boolean(selectedMeta?.requiresDetails);
  const trimmedDetails = details.trim();
  const isMissingRequiredDetails =
    requiresDetails && trimmedDetails.length < MIN_OTHER_REPORT_DETAILS_LENGTH;

  const canSubmit =
    Boolean(selectedReason) && !isMissingRequiredDetails && !isSubmitting;

  const title =
    targetType === "group"
      ? pickLang(
          lang,
          `Reportar grupo · ${targetName}`,
          `Report group · ${targetName}`,
          `Denunciar grupo · ${targetName}`
        )
      : pickLang(
          lang,
          `Reportar a ${targetName}`,
          `Report ${targetName}`,
          `Denunciar ${targetName}`
        );

  const handleSubmit = async () => {
    if (!selectedReason || isSubmitting) return;
    if (isMissingRequiredDetails) {
      setErrorMsg(
        pickLang(
          lang,
          "Contanos brevemente qué pasó (al menos 10 caracteres).",
          "Please briefly describe what happened (at least 10 characters).",
          "Conte brevemente o que aconteceu (mínimo 10 caracteres)."
        )
      );
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const reporterId = currentUserUid || "local-user";
      const shouldBlock =
        targetType === "user" && alsoBlock && !alreadyBlocked;

      const result = await submitModerationReport({
        reporterId,
        reporterCodename: myProfile?.codename || "VESSEL",
        reporterAvatar: myProfile?.avatarUrl,
        reportedUserId: targetId,
        reportedUserCodename: targetName,
        reportedUserAvatar: targetAvatar,
        reason: selectedReason,
        details: trimmedDetails,
        source,
        targetType,
        chatSnippet,
        messageId,
        groupId,
        groupName,
        autoBlocked: shouldBlock,
      });

      if (!result.ok) {
        if (result.duplicate) {
          showToast({
            tone: "info",
            message: pickLang(
              lang,
              "Ya enviaste un reporte reciente. Nuestro equipo lo está revisando.",
              "You already submitted a recent report. Our team is reviewing it.",
              "Você já enviou uma denúncia recente. Nossa equipe está analisando."
            ),
          });
          onClose();
          return;
        }
        if (result.error === "details_required") {
          setErrorMsg(
            pickLang(
              lang,
              "Contanos brevemente qué pasó (al menos 10 caracteres).",
              "Please describe what happened (at least 10 characters).",
              "Descreva o que aconteceu (mínimo 10 caracteres)."
            )
          );
          return;
        }
        if (result.error === "self_report") {
          setErrorMsg(
            pickLang(
              lang,
              "No podés reportar tu propio perfil.",
              "You cannot report your own profile.",
              "Você não pode denunciar o próprio perfil."
            )
          );
          return;
        }
        setErrorMsg(
          pickLang(
            lang,
            "No pudimos enviar el reporte. Intentá nuevamente.",
            "Could not submit report. Please try again.",
            "Não foi possível enviar a denúncia. Tente novamente."
          )
        );
        return;
      }

      if (shouldBlock && chatCtx?.applyBoundaryProtocol) {
        chatCtx.applyBoundaryProtocol(targetId, {
          protocol: "hard_boundary",
          chatStatus: "disconnected",
          publicAlbumsVisible: false,
          privateVaultRevoked: true,
          radarVisibility: "hidden",
          reason: pickLang(
            lang,
            "Bloqueado al reportar",
            "Blocked upon reporting",
            "Bloqueado ao denunciar"
          ),
        });
      }

      try {
        audioEngine.playSubBass(50, 0.2);
      } catch {}

      showToast({
        tone: "success",
        message: shouldBlock
          ? pickLang(
              lang,
              `Reporte enviado y ${targetName} bloqueado.`,
              `Report sent and ${targetName} blocked.`,
              `Denúncia enviada e ${targetName} bloqueado.`
            )
          : pickLang(
              lang,
              "Reporte enviado. Gracias por cuidar la comunidad.",
              "Report sent. Thanks for helping keep VESSEL safe.",
              "Denúncia enviada. Obrigado por cuidar da comunidade."
            ),
      });

      onReported?.({
        reportId: result.reportId || "",
        blocked: shouldBlock,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <TacticalBottomSheet
      isExpanded={isOpen}
      onExpandedChange={(open) => {
        if (!open) onClose();
      }}
      fullscreen={false}
      hidePeekBar={true}
      testId="report-user-sheet"
      title={title}
      footer={
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <BrutalistButton
            type="button"
            variant="outline"
            size="default"
            onClick={onClose}
            disabled={isSubmitting}
            className="min-h-[44px]"
          >
            {pickLang(lang, "Cancelar", "Cancel", "Cancelar")}
          </BrutalistButton>
          <BrutalistButton
            type="button"
            variant="danger"
            size="default"
            onClick={() => void handleSubmit()}
            disabled={!canSubmit}
            isLoading={isSubmitting}
            data-testid="submit-report-btn"
            className="min-h-[44px]"
          >
            {pickLang(lang, "Reportar", "Report", "Denunciar")}
          </BrutalistButton>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={title}>
          {USER_REPORT_REASONS.map((reason) => (
            <StealthChoiceChip
              key={reason.id}
              type="button"
              role="radio"
              aria-checked={selectedReason === reason.id}
              label={reason.labels[lang]}
              selected={selectedReason === reason.id}
              variant="crimson"
              activeStyle="solid"
              size="sm"
              soundEffect="none"
              data-testid={`report-reason-${reason.id}`}
              onClick={() => {
                setSelectedReason(reason.id);
                if (errorMsg) setErrorMsg(null);
              }}
            />
          ))}
        </div>

        {selectedMeta?.severity === "critical" && (
          <AlertBanner
            tone="danger"
            icon={<ShieldAlert className="w-4 h-4" aria-hidden="true" />}
            title={pickLang(
              lang,
              "Prioridad máxima · nuestro equipo lo revisa con urgencia.",
              "Top priority · our team reviews this urgently.",
              "Prioridade máxima · nossa equipe analisa com urgência."
            )}
          />
        )}

        <BrutalistTextarea
          value={details}
          onChange={(e) => {
            setDetails(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          maxLength={MAX_REPORT_DETAILS_LENGTH}
          showCount={true}
          rows={3}
          error={errorMsg || undefined}
          aria-label={pickLang(
            lang,
            "Contanos más",
            "Tell us more",
            "Conte mais"
          )}
          placeholder={
            requiresDetails
              ? pickLang(
                  lang,
                  "Contanos qué pasó (mín. 10 caracteres)",
                  "Tell us what happened (min. 10 characters)",
                  "Conte o que aconteceu (mín. 10 caracteres)"
                )
              : pickLang(
                  lang,
                  "Contanos más (opcional)",
                  "Tell us more (optional)",
                  "Conte mais (opcional)"
                )
          }
        />

        {chatSnippet && (
          <div className="flex items-start gap-2 rounded-2xl satin-well-input px-3 py-2 text-xs font-sans text-glass-secondary">
            <MessageSquareText
              className="w-4 h-4 shrink-0 mt-0.5 text-[var(--vessel-accent-ink)]"
              aria-hidden="true"
            />
            <span className="leading-relaxed">
              {pickLang(
                lang,
                "Se adjuntará contexto reciente para revisión del equipo.",
                "Recent context will be attached for moderation review.",
                "Contexto recente será anexado para análise da moderação."
              )}
            </span>
          </div>
        )}

        {targetType === "user" && !alreadyBlocked && (
          <div className="rounded-2xl satin-surface-card p-3">
            <BrutalistSwitch
              checked={alsoBlock}
              onChange={setAlsoBlock}
              variant="blood"
              icon="check"
              label={pickLang(
                lang,
                `Bloquear también a ${targetName}`,
                `Also block ${targetName}`,
                `Também bloquear ${targetName}`
              )}
              description={pickLang(
                lang,
                "Corta el chat, revoca bóvedas privadas y oculta su perfil del radar.",
                "Disconnects chat, revokes private vaults, and hides them from radar.",
                "Encerra o chat, revoga álbuns privados e oculta do radar."
              )}
            />
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs font-sans text-[var(--vessel-crimson-ink)]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </TacticalBottomSheet>
  );
};
