"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Flame,
  ImageIcon,
  Send,
  Mic,
  Plus,
  RotateCcw,
  X,
  Bookmark,
} from "lucide-react";
import { UserBoundarySetting, SupportedLanguage } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
import type { TranslationType } from "@/lib/i18n/types";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  AlertBanner,
  StealthButton,
  StealthTextarea,
  ScrollEdgeGlassMask,
  GlassEffectContainer,
  GlassEffectUnion,
  LiquidMorphTransition,
} from "@/components/ui";
import { ChatVoiceRecorderInline } from "./ChatVoiceRecorderInline";

interface ChatInputBarProps {
  activeBoundary?: UserBoundarySetting | null;
  isVoiceRecording: boolean;
  setIsVoiceRecording: (recording: boolean) => void;
  isBurnMode: boolean;
  setIsBurnMode: (burn: boolean) => void;
  burnDurationSeconds?: number;
  onChangeBurnDuration?: (seconds: number) => void;
  inputMessage: string;
  setInputMessage: (msg: string) => void;
  isInputFocused: boolean;
  setIsInputFocused: (focused: boolean) => void;
  isSendingMessage: boolean;
  language: SupportedLanguage;
  t: TranslationType;
  onSend: (e: React.FormEvent) => void;
  onSendVoiceMessage: (
    audioDataUri: string,
    durationSeconds: number,
    waveform: number[]
  ) => void;
  onOpenSendMedia: () => void;
  onOpenBoundaryModal: () => void;
  onOpenActionHub?: () => void;
  onOpenSavedReplies?: () => void;
  savedRepliesCount?: number;
  onReactivateUser?: () => void;
  embeddedInFooter?: boolean;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  activeBoundary,
  isVoiceRecording,
  setIsVoiceRecording,
  isBurnMode,
  setIsBurnMode,
  burnDurationSeconds = 15,
  onChangeBurnDuration,
  inputMessage,
  setInputMessage,
  isInputFocused,
  setIsInputFocused,
  isSendingMessage,
  language,
  t,
  onSend,
  onSendVoiceMessage,
  onOpenSendMedia,
  onOpenBoundaryModal,
  onOpenActionHub,
  onOpenSavedReplies,
  savedRepliesCount = 0,
  onReactivateUser,
  embeddedInFooter = false,
}) => {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (inputMessage.trim() && !isSendingMessage) {
        onSend(e as unknown as React.FormEvent);
      }
    }
  };

  if (activeBoundary?.chatStatus === "readonly") {
    return (
      <div
        className={`shrink-0 z-20 p-3 pb-3 lg:pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] border-0 ${
          embeddedInFooter
            ? "bg-transparent"
            : "liquid-glass-sticky-bar shadow-card-elevation"
        }`}
      >
        <AlertBanner
          compact
          tone="info"
          icon={<ShieldCheck className="w-4 h-4" />}
          title={t.chat.readonlyTitle}
          description={t.chat.readonlyDesc}
          actions={
            <div className="flex items-center gap-1.5">
              {onReactivateUser && (
                <StealthButton
                  variant="mint"
                  size="compact"
                  onClick={onReactivateUser}
                  className="text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pickLang(language, "Reactivar", "Reactivate", "Reativar")}</span>
                </StealthButton>
              )}
              <StealthButton
                variant="ghost"
                size="compact"
                onClick={onOpenBoundaryModal}
                className="text-xs"
              >
                {t.chat.manageLimits}
              </StealthButton>
            </div>
          }
        />
      </div>
    );
  }

  if (activeBoundary?.chatStatus === "disconnected") {
    return (
      <div
        className={`shrink-0 z-20 p-3 pb-3 lg:pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] border-0 ${
          embeddedInFooter
            ? "bg-transparent"
            : "liquid-glass-sticky-bar shadow-card-elevation"
        }`}
      >
        <AlertBanner
          compact
          tone="danger"
          icon={<ShieldCheck className="w-4 h-4" />}
          title={t.chat.disconnectedTitle}
          description={t.chat.disconnectedDesc}
          actions={
            <div className="flex items-center gap-1.5">
              {onReactivateUser ? (
                <StealthButton
                  variant="mint"
                  size="compact"
                  onClick={onReactivateUser}
                  className="text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {pickLang(language, "Reactivar Chat", "Reactivate Chat", "Reativar Chat")}
                  </span>
                </StealthButton>
              ) : (
                <StealthButton
                  variant="ghost"
                  size="compact"
                  onClick={onOpenBoundaryModal}
                  className="text-xs underline"
                >
                  {t.chat.restoreConnection}
                </StealthButton>
              )}
              <StealthButton
                variant="ghost"
                size="compact"
                onClick={onOpenBoundaryModal}
                className="text-xs"
              >
                {t.chat.manageLimits}
              </StealthButton>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 z-20 flex flex-col ${
        embeddedInFooter
          ? "bg-transparent"
          : "liquid-glass-sticky-bar shadow-card-elevation"
      } text-glass-primary relative`}
    >
      {!embeddedInFooter && (
        <ScrollEdgeGlassMask
          edge="bottom"
          intensity="soft"
          heightClassName="h-12"
          className="absolute -top-12 bottom-auto inset-x-0 -z-10"
        />
      )}
      <GlassEffectContainer
        namespace="chat-composer"
        spacing={6}
        className="w-full"
      >
        {isVoiceRecording ? (
          <LiquidMorphTransition
            morphId="chat-recorder-panel"
            className="pb-2.5 lg:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] w-full"
          >
            <ChatVoiceRecorderInline
              onSend={onSendVoiceMessage}
              onCancel={() => setIsVoiceRecording(false)}
              isBurnMode={isBurnMode}
            />
          </LiquidMorphTransition>
        ) : (
          <LiquidMorphTransition
            morphId="chat-input-panel"
            className="flex flex-col"
          >
            {isBurnMode && (
              <div
                data-testid="ephemeral-mode-bar"
                className="mx-2 sm:mx-2.5 mt-2 px-3 py-1.5 rounded-2xl bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/30 flex items-center justify-between gap-2 text-xs font-sans"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Flame className="w-3.5 h-3.5 text-bloodNeon shrink-0 animate-pulse" aria-hidden="true" />
                  <span className="font-semibold text-bloodNeon truncate">
                    {pickLang(
                      language,
                      `Modo efímero · Se borra en ${burnDurationSeconds}s al abrirse`,
                      `Ephemeral · Deletes ${burnDurationSeconds}s after opening`,
                      `Modo efêmero · Apaga em ${burnDurationSeconds}s após abrir`
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {[15, 60].map((secs) => {
                    const active = burnDurationSeconds === secs;
                    return (
                      <StealthButton
                        key={secs}
                        type="button"
                        variant={active ? "danger" : "ghost"}
                        size="compact"
                        soundEffect="none"
                        onClick={() => {
                          audioEngine.playPulse();
                          onChangeBurnDuration?.(secs);
                        }}
                        aria-label={pickLang(
                          language,
                          `Duración efímera ${secs} segundos`,
                          `Ephemeral duration ${secs} seconds`,
                          `Duração efêmera ${secs} segundos`
                        )}
                        aria-pressed={active}
                        className={`!min-h-[28px] !px-2 text-[11px] font-bold tabular-nums rounded-full ${
                          active ? "" : "text-glass-secondary hover:text-bloodNeon"
                        }`}
                      >
                        {secs}s
                      </StealthButton>
                    );
                  })}
                  <StealthButton
                    type="button"
                    variant="ghost"
                    size="compact-icon"
                    soundEffect="none"
                    onClick={() => setIsBurnMode(false)}
                    aria-label={pickLang(
                      language,
                      "Salir de modo efímero",
                      "Exit ephemeral mode",
                      "Sair do modo efêmero"
                    )}
                    className="!w-7 !h-7 !min-w-[28px] !min-h-[28px] rounded-full text-glass-muted hover:text-bloodNeon"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </StealthButton>
                </div>
              </div>
            )}
            <form
              onSubmit={onSend}
              className={`p-2 sm:p-2.5 flex items-end gap-1.5 sm:gap-2 transition-all ${
                isInputFocused
                  ? "pb-2 sm:pb-2.5"
                  : "pb-2.5 lg:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]"
              }`}
            >
              {/* Action Hub [+] (if provided) & Attach Media inside GlassEffectUnion */}
              <GlassEffectUnion
                unionId="chat-media-cluster"
                divided={false}
                shape="control"
                material="satin"
                aria-label={pickLang(
                  language,
                  "Controles tácticos del chat",
                  "Tactical chat controls",
                  "Controles do chat"
                )}
                className={`flex-shrink-0 p-0.5 gap-0.5 ${
                  !onOpenActionHub && (isInputFocused || inputMessage.trim().length > 0)
                    ? "hidden sm:inline-flex"
                    : "inline-flex"
                }`}
              >
                {onOpenActionHub && (
                  <StealthButton
                    variant="secondary"
                    size="icon"
                    soundEffect="none"
                    onClick={() => {
                      audioEngine.playSubBass(60);
                      onOpenActionHub();
                    }}
                    aria-label={pickLang(
                      language,
                      "Herramientas de encuentro y seguridad",
                      "Tactical actions",
                      "Ações rápidas e segurança"
                    )}
                    className="group flex-shrink-0 !bg-electricViolet/18 !text-[var(--vessel-accent-ink)] hover:!bg-electricViolet hover:!text-white shadow-violet-soft"
                    title={pickLang(
                      language,
                      "Acciones de Encuentro y Seguridad (+)",
                      "Action Hub (+)",
                      "Ações de Encontro e Segurança (+)"
                    )}
                  >
                    <Plus
                      className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:rotate-45 group-active:scale-90"
                      aria-hidden="true"
                    />
                  </StealthButton>
                )}

                <StealthButton
                  variant="secondary"
                  size="icon"
                  onClick={onOpenSendMedia}
                  aria-label={t.chat.attachMediaTooltip}
                  className={`flex-shrink-0 hover:!text-[var(--vessel-accent-ink)] ${
                    isInputFocused || inputMessage.trim().length > 0
                      ? "hidden sm:inline-flex"
                      : "inline-flex"
                  }`}
                  title={t.chat.attachMediaTooltip}
                >
                  <ImageIcon className="w-4 h-4" aria-hidden="true" />
                </StealthButton>

                {onOpenSavedReplies && (
                  <StealthButton
                    variant="secondary"
                    size="icon"
                    soundEffect="none"
                    data-testid="chat-saved-replies-btn"
                    onClick={() => {
                      audioEngine.playPulse();
                      onOpenSavedReplies();
                    }}
                    aria-label={pickLang(
                      language,
                      `Mensajes preferidos (${savedRepliesCount}/5)`,
                      `Saved replies (${savedRepliesCount}/5)`,
                      `Mensagens favoritas (${savedRepliesCount}/5)`
                    )}
                    title={pickLang(
                      language,
                      `Mensajes preferidos (${savedRepliesCount}/5)`,
                      `Saved replies (${savedRepliesCount}/5)`,
                      `Mensagens favoritas (${savedRepliesCount}/5)`
                    )}
                    className={`relative flex-shrink-0 hover:!text-[var(--vessel-accent-ink)] ${
                      savedRepliesCount > 0 ? "!text-[var(--vessel-accent-ink)]" : ""
                    }`}
                  >
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                    {savedRepliesCount > 0 && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-electricViolet absolute top-1.5 right-1.5"
                        aria-hidden="true"
                      />
                    )}
                  </StealthButton>
                )}
              </GlassEffectUnion>

              {/* Unified flex Composer with integrated Burn Toggle (prevents overflow/protrusion) */}
              <div
                data-testid="chat-composer-shell"
                className={`flex-1 min-w-0 flex items-end gap-1 rounded-[20px] pl-3 pr-1 py-1 min-h-[44px] transition-all overflow-hidden ${
                  isBurnMode
                    ? "bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/50"
                    : "satin-well-input hover:brightness-105 focus-within:brightness-105"
                }`}
              >
                <StealthTextarea
                  ref={textareaRef}
                  variant="bare"
                  autoGrow
                  rows={1}
                  containerClassName="flex-1 min-w-0 !space-y-0"
                  aria-label={pickLang(language, "Escribir mensaje", "Write a message", "Escrever mensagem")}
                  placeholder={
                    activeBoundary?.chatStatus === "muted"
                      ? t.chat.mutedPlaceholder
                      : isBurnMode
                      ? t.chat.burnModeActive
                      : t.chat.normalPlaceholder ||
                        pickLang(language, "Escribí un mensaje...", "Write a message...", "Escreva uma mensagem...")
                  }
                  value={inputMessage}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  className="block ![min-block-size:36px] min-h-[36px] max-h-[120px] !py-1.5 !px-1.5 !leading-6 !bg-transparent !ring-0 border-0 text-base sm:text-sm overflow-y-auto text-glass-primary"
                />
                <StealthButton
                  type="button"
                  variant="ghost"
                  size="compact-icon"
                  soundEffect="none"
                  data-testid="chat-burn-toggle-btn"
                  onClick={() => {
                    audioEngine.playStateSwitch("occupied");
                    setIsBurnMode(!isBurnMode);
                  }}
                  aria-label={
                    isBurnMode
                      ? pickLang(language, "Desactivar modo efímero", "Disable burn mode", "Desativar modo efêmero")
                      : pickLang(language, "Activar modo efímero de 1 vista", "Enable burn mode", "Ativar modo efêmero")
                  }
                  aria-pressed={isBurnMode}
                  title={
                    isBurnMode
                      ? pickLang(language, "Modo Efímero Activo (1 sola lectura)", "Burn Mode ON", "Modo Efêmero Ativo")
                      : pickLang(language, "Activar Modo Efímero", "Toggle Burn Mode", "Ativar Modo Efêmero")
                  }
                  className={`inline-flex items-center justify-center shrink-0 !w-9 !h-9 !min-w-[36px] !min-h-[36px] !p-0 !rounded-[14px] ${
                    isBurnMode
                      ? "!bg-bloodNeon/22 !text-bloodNeon hover:!bg-bloodNeon/32 shadow-[0_0_12px_rgba(244,63,94,0.35)]"
                      : "text-glass-muted hover:!text-bloodNeon hover:!bg-bloodNeon/12"
                  }`}
                >
                  <Flame
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isBurnMode
                        ? "animate-pulse fill-bloodNeon scale-110"
                        : "hover:scale-105"
                    }`}
                    aria-hidden="true"
                  />
                </StealthButton>
              </div>

              {/* Reactive Morphing Action: Non-empty -> Send / Empty -> Voice Mic */}
              <AnimatePresence mode="wait" initial={false}>
                {inputMessage.trim() ? (
                  <motion.div
                    key="chat-send-btn"
                    initial={{ scale: 0.5, opacity: 0, rotate: -45 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.5, opacity: 0, rotate: 45 }}
                    transition={{
                      type: "spring",
                      stiffness: 180,
                      damping: 14,
                      mass: 0.9,
                    }}
                    className="flex-shrink-0"
                  >
                    <StealthButton
                      type="submit"
                      variant="primary"
                      size="icon"
                      soundEffect="none"
                      disabled={isSendingMessage}
                      aria-label={pickLang(language, "Enviar mensaje", "Send message", "Enviar mensagem")}
                      className="shadow-violet-soft"
                    >
                      <Send
                        className={`w-4 h-4 fill-current transition-transform ${
                          isSendingMessage ? "animate-plane-launch" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </StealthButton>
                  </motion.div>
                ) : (
                  <motion.div
                    key="chat-mic-btn"
                    initial={{ scale: 0.5, opacity: 0, rotate: 45 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.5, opacity: 0, rotate: -45 }}
                    transition={{
                      type: "spring",
                      stiffness: 160,
                      damping: 16,
                      mass: 0.9,
                    }}
                    className="flex-shrink-0"
                  >
                    <StealthButton
                      type="button"
                      variant="secondary"
                      size="icon"
                      onClick={() => setIsVoiceRecording(true)}
                      aria-label={t.chat.voiceTapToRecord}
                      className="hover:!text-[var(--vessel-sage-ink)] hover:!bg-emerald-500/18"
                      title={t.chat.voiceTapToRecord}
                    >
                      <Mic className="w-4 h-4" aria-hidden="true" />
                    </StealthButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </LiquidMorphTransition>
        )}
      </GlassEffectContainer>
    </div>
  );
};
