"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Flame, ImageIcon, Send, Mic, Plus, RotateCcw } from "lucide-react";
import { UserBoundarySetting, SupportedLanguage } from "@/types/vessel";
import { TranslationType } from "@/lib/i18n/translations";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { StealthButton, StealthTextarea, ScrollEdgeGlassMask, GlassEffectContainer, GlassEffectUnion, LiquidMorphTransition } from "@/components/ui";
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
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  };

  React.useEffect(() => {
    if (!inputMessage && textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [inputMessage]);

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
        className={`shrink-0 z-20 p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] border-0 ${
          embeddedInFooter ? "bg-transparent" : "liquid-glass-sticky-bar shadow-card-elevation"
        } space-y-2 text-glass-primary relative`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-electricViolet-glow font-sans font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-electricViolet" aria-hidden="true" />
            <span>{t.chat.readonlyTitle}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {onReactivateUser && (
              <StealthButton
                variant="mint"
                size="compact"
                onClick={onReactivateUser}
                className="font-bold text-[11px]"
              >
                <RotateCcw className="w-3 h-3 mr-1 stroke-[2.5]" aria-hidden="true" />
                {language === "es" ? "Reactivar" : "Reactivate"}
              </StealthButton>
            )}
            <StealthButton
              variant="ghost"
              size="compact"
              onClick={onOpenBoundaryModal}
              className="!text-electricViolet-glow hover:!text-glass-primary text-[11px]"
            >
              {t.chat.manageLimits}
            </StealthButton>
          </div>
        </div>
        <p className="text-[11px] font-sans text-glass-secondary leading-tight">
          {t.chat.readonlyDesc}
        </p>
      </div>
    );
  }

  if (activeBoundary?.chatStatus === "disconnected") {
    return (
      <div
        className={`shrink-0 z-20 p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] border-0 ${
          embeddedInFooter ? "bg-transparent" : "liquid-glass-sticky-bar shadow-card-elevation"
        } space-y-2 text-center text-glass-primary relative`}
      >
        <div className="flex items-center justify-center gap-1.5 text-xs font-sans font-bold text-bloodNeon">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>{t.chat.disconnectedTitle}</span>
        </div>
        <p className="text-[11px] font-sans text-glass-secondary">
          {t.chat.disconnectedDesc}
        </p>
        <div className="flex items-center justify-center gap-2 pt-1">
          {onReactivateUser ? (
            <StealthButton
              variant="mint"
              size="compact"
              onClick={onReactivateUser}
              className="font-bold text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1 stroke-[2.5]" aria-hidden="true" />
              {language === "es" ? "Reactivar Chat" : "Reactivate Chat"}
            </StealthButton>
          ) : (
            <StealthButton
              variant="ghost"
              size="compact"
              onClick={onOpenBoundaryModal}
              className="!text-glass-secondary hover:!text-glass-primary underline text-xs"
            >
              {t.chat.restoreConnection}
            </StealthButton>
          )}
          <StealthButton
            variant="ghost"
            size="compact"
            onClick={onOpenBoundaryModal}
            className="!text-glass-muted hover:!text-glass-primary text-xs"
          >
            {t.chat.manageLimits}
          </StealthButton>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 z-20 flex flex-col ${
        embeddedInFooter ? "bg-transparent" : "liquid-glass-sticky-bar shadow-card-elevation"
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
      <GlassEffectContainer namespace="chat-composer" spacing={6} className="w-full">
        {isVoiceRecording ? (
          <LiquidMorphTransition morphId="chat-recorder-panel" className="pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] w-full">
            <ChatVoiceRecorderInline
              onSend={onSendVoiceMessage}
              onCancel={() => setIsVoiceRecording(false)}
              isBurnMode={isBurnMode}
            />
          </LiquidMorphTransition>
        ) : (
          <LiquidMorphTransition morphId="chat-input-panel" className="flex flex-col">
            <form
              onSubmit={onSend}
              className={`p-2 sm:p-2.5 flex items-end gap-1.5 sm:gap-2 transition-all ${
                isInputFocused
                  ? "pb-2 sm:pb-2.5"
                  : "pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]"
              }`}
            >
            {/* Cluster de Acciones Tácticas del Chat compacto (colapsa Media al escribir en mobile para liberar +92px de ancho) */}
            <GlassEffectUnion
              unionId="chat-media-cluster"
              divided={false}
              shape="control"
              material="satin"
              aria-label={language === "es" ? "Controles tácticos del chat" : "Tactical chat controls"}
              className="flex-shrink-0 p-0.5 gap-0.5"
            >
              {/* Thumb-First Action Hub [+] */}
              {onOpenActionHub && (
                <StealthButton
                  variant="secondary"
                  size="icon"
                  soundEffect="none"
                  onClick={() => {
                    audioEngine.playSubBass(60);
                    onOpenActionHub();
                  }}
                  aria-label={
                    language === "es"
                      ? "Herramientas de encuentro y seguridad"
                      : "Tactical actions"
                  }
                  className="group flex-shrink-0 !bg-electricViolet/20 !text-electricViolet-glow hover:!bg-electricViolet hover:!text-white shadow-violet-soft"
                  title={
                    language === "es"
                      ? "Acciones de Encuentro y Seguridad (+)"
                      : "Action Hub (+)"
                  }
                >
                  <Plus className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:rotate-45 group-active:scale-90" />
                </StealthButton>
              )}

              {/* Attach Media Button (44x44px — se repliega en mobile mientras se redacta texto) */}
              <StealthButton
                variant="secondary"
                size="icon"
                onClick={onOpenSendMedia}
                aria-label={t.chat.attachMediaTooltip}
                className={`flex-shrink-0 hover:!text-electricViolet-glow ${
                  isInputFocused || inputMessage.trim().length > 0
                    ? "hidden sm:inline-flex"
                    : "inline-flex"
                }`}
                title={t.chat.attachMediaTooltip}
              >
                <ImageIcon className="w-4 h-4" />
              </StealthButton>
            </GlassEffectUnion>

            {/* Auto-expanding Textarea con Toggle Efímero Integrado (Recupera +50px a +92px de ancho en 320-360px) */}
            <div className="relative flex-1 min-w-0 flex items-center">
              <StealthTextarea
                ref={textareaRef}
                variant="bare"
                rows={1}
                containerClassName="flex-1 min-w-0 !space-y-0"
                aria-label={
                  language === "es" ? "Escribir mensaje" : "Write a message"
                }
                placeholder={
                  activeBoundary?.chatStatus === "muted"
                    ? t.chat.mutedPlaceholder
                    : isBurnMode
                    ? t.chat.burnModeActive
                    : t.chat.normalPlaceholder ||
                      (language === "es"
                        ? "Escribí un mensaje..."
                        : "Write a message...")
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
                    ? language === "es"
                      ? "Desactivar modo efímero"
                      : "Disable burn mode"
                    : language === "es"
                    ? "Activar modo efímero de 1 vista"
                    : "Enable burn mode"
                }
                aria-pressed={isBurnMode}
                title={
                  isBurnMode
                    ? language === "es"
                      ? "Modo Efímero Activo (1 sola lectura)"
                      : "Burn Mode ON"
                    : language === "es"
                    ? "Activar Modo Efímero"
                    : "Toggle Burn Mode"
                }
                className={`absolute right-1.5 bottom-1 !w-9 !h-9 !min-w-[36px] !min-h-[36px] !p-0 !rounded-[10px] z-10 ${
                  isBurnMode
                    ? "!bg-bloodNeon/22 !text-bloodNeon hover:!bg-bloodNeon/32 shadow-[0_0_12px_rgba(244,63,94,0.35)]"
                    : "text-glass-muted hover:!text-bloodNeon hover:!bg-bloodNeon/12"
                }`}
              >
                <Flame
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isBurnMode
                      ? "animate-pulse fill-bloodNeon scale-110 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]"
                      : "hover:scale-105"
                  }`}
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
                    aria-label={
                      language === "es" ? "Enviar mensaje" : "Send message"
                    }
                    className="shadow-[0_0_18px_rgba(139,92,246,0.55)]"
                  >
                    <Send
                      className={`w-4 h-4 fill-current transition-transform ${
                        isSendingMessage ? "animate-plane-launch" : ""
                      }`}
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
                    className="hover:!text-mintNeon hover:!bg-emerald-500/20"
                    title={t.chat.voiceTapToRecord}
                  >
                    <Mic className="w-4 h-4" />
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
