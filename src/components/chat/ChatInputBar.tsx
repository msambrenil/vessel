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
  onReactivateUser?: () => void;
  embeddedInFooter?: boolean;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  activeBoundary,
  isVoiceRecording,
  setIsVoiceRecording,
  isBurnMode,
  setIsBurnMode,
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
              </GlassEffectUnion>

              {/* Auto-grow CSS-first Composer with integrated Burn Toggle */}
              <div className="relative flex-1 min-w-0 flex items-center">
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
                  className={`min-h-[44px] max-h-[120px] pl-3.5 pr-11 py-2.5 text-base sm:text-sm overflow-y-auto ${
                    isBurnMode
                      ? "!bg-bloodNeon/12 focus:!bg-bloodNeon/18 !ring-bloodNeon/60 text-glass-primary"
                      : "satin-well-input hover:brightness-105 focus:brightness-105 border-none text-glass-primary"
                  }`}
                />
                <StealthButton
                  type="button"
                  variant="ghost"
                  size="xs"
                  soundEffect="none"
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
                  className={`absolute right-1 bottom-0.5 !w-11 !h-11 !min-w-[44px] !min-h-[44px] !p-0 !rounded-[12px] z-10 ${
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
