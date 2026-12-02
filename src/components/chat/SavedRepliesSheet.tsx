"use client";

import React, { useEffect, useState } from "react";
import { Bookmark, FolderLock, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { SavedQuickReply, SupportedLanguage, UserAlbum } from "@/types/vessel";
import { MAX_SAVED_REPLIES, SavedReplyMutationResult } from "@/context/domains/ChatContext";
import { pickLang } from "@/lib/i18n/localize";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  EmptyState,
  StealthButton,
  StealthCard,
  StealthTextarea,
  TacticalBadge,
  TacticalBottomSheet,
} from "@/components/ui";

interface SavedRepliesSheetProps {
  isOpen: boolean;
  onClose: () => void;
  savedReplies: SavedQuickReply[];
  maxReplies?: number;
  isUnlimited?: boolean;
  privateAlbums?: UserAlbum[];
  onUpgrade?: () => void;
  initialDraft?: string;
  language: SupportedLanguage;
  onSelectReply: (reply: SavedQuickReply) => void;
  onAddReply: (
    text: string,
    attachedAlbum?: { id: string; title: string } | null
  ) => SavedReplyMutationResult;
  onRemoveReply: (id: string) => void;
}

export const SavedRepliesSheet: React.FC<SavedRepliesSheetProps> = ({
  isOpen,
  onClose,
  savedReplies,
  maxReplies = MAX_SAVED_REPLIES,
  isUnlimited = false,
  privateAlbums = [],
  onUpgrade,
  initialDraft = "",
  language,
  onSelectReply,
  onAddReply,
  onRemoveReply,
}) => {
  const [draft, setDraft] = useState("");
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>("");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const isAtLimit = savedReplies.length >= maxReplies;

  useEffect(() => {
    if (!isOpen) return;
    setFeedbackError(null);
    setSelectedAlbumId("");
    const trimmed = initialDraft.trim();
    if (trimmed && !isAtLimit) {
      setDraft(trimmed);
    } else if (!trimmed) {
      setDraft("");
    }
  }, [isOpen, initialDraft, isAtLimit]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenAlbum =
      isUnlimited && selectedAlbumId
        ? privateAlbums.find((a) => a.id === selectedAlbumId)
        : undefined;
    const res = onAddReply(
      draft,
      chosenAlbum ? { id: chosenAlbum.id, title: chosenAlbum.title } : null
    );
    if (!res.ok) {
      audioEngine.playError();
      if (res.reason === "limit") {
        setFeedbackError(
          pickLang(
            language,
            `Máximo ${maxReplies} mensajes guardados. Borrá uno para sumar otro.`,
            `Maximum ${maxReplies} saved replies. Delete one to add another.`,
            `Máximo de ${maxReplies} mensagens salvas. Apague uma para adicionar outra.`
          )
        );
      } else if (res.reason === "duplicate") {
        setFeedbackError(
          pickLang(
            language,
            "Ese mensaje ya está en tus preferidos.",
            "That message is already saved.",
            "Essa mensagem já está salva."
          )
        );
      } else {
        setFeedbackError(
          pickLang(
            language,
            "Escribí un mensaje antes de guardarlo.",
            "Write a message before saving.",
            "Escreva uma mensagem antes de salvar."
          )
        );
      }
      return;
    }

    setFeedbackError(null);
    setDraft("");
    setSelectedAlbumId("");
  };

  return (
    <TacticalBottomSheet
      isExpanded={isOpen}
      onExpandedChange={(open) => {
        if (!open) onClose();
      }}
      fullscreen={false}
      hidePeekBar={true}
      testId="saved-replies-sheet"
      title={pickLang(
        language,
        "Mensajes preferidos",
        "Saved replies",
        "Mensagens favoritas"
      )}
      badge={
        <TacticalBadge
          variant={isAtLimit ? "amber" : "violet"}
          size="xs"
          className="tabular-nums"
        >
          {savedReplies.length}/{maxReplies}
        </TacticalBadge>
      }
    >
      <div className="space-y-4 text-glass-primary pb-2">
        <p className="text-xs font-sans text-glass-secondary leading-relaxed">
          {pickLang(
            language,
            `Guardá hasta ${maxReplies} mensajes frecuentes para enviarlos en 1 toque en cualquier chat.`,
            `Save up to ${maxReplies} frequent messages to send in 1 tap across any chat.`,
            `Salve até ${maxReplies} mensagens frequentes para enviar com 1 toque em qualquer conversa.`
          )}
        </p>

        {/* Saved List */}
        {savedReplies.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="w-5 h-5" aria-hidden="true" />}
            iconTone="violet"
            className="py-5"
            title={pickLang(
              language,
              "Todavía no guardaste mensajes",
              "No saved replies yet",
              "Nenhuma mensagem salva ainda"
            )}
            description={pickLang(
              language,
              "Guardá presentaciones, tu zona aproximada o lo que más te gusta coordinar.",
              "Save quick intros, your area, or what you usually look for.",
              "Salve apresentações rápidas, sua região ou o que você busca."
            )}
          />
        ) : (
          <div className="space-y-2" data-testid="saved-replies-list">
            {savedReplies.map((item) => (
              <StealthCard
                key={item.id}
                tone="card"
                padding="sm"
                radius="md"
                elevated={false}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playPulse();
                    onSelectReply(item);
                    onClose();
                  }}
                  aria-label={pickLang(
                    language,
                    `Enviar mensaje guardado: ${item.text}`,
                    `Send saved reply: ${item.text}`,
                    `Enviar mensagem salva: ${item.text}`
                  )}
                  className="flex-1 min-w-0 text-left flex items-center gap-2.5 min-h-[44px] py-1 px-1 rounded-xl hover:bg-electricViolet/10 transition-colors cursor-pointer bg-transparent border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="w-8 h-8 rounded-xl bg-electricViolet/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <span className="text-xs sm:text-sm font-sans text-glass-primary line-clamp-2 leading-snug break-words block">
                      {item.text}
                    </span>
                    {item.attachedAlbumTitle && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-sans text-[var(--vessel-accent-ink)] font-semibold">
                        <FolderLock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>+ {item.attachedAlbumTitle}</span>
                      </span>
                    )}
                  </div>
                </button>
                <StealthButton
                  type="button"
                  variant="ghost"
                  size="icon"
                  soundEffect="none"
                  onClick={() => onRemoveReply(item.id)}
                  aria-label={pickLang(
                    language,
                    `Eliminar mensaje guardado: ${item.text}`,
                    `Delete saved reply: ${item.text}`,
                    `Remover mensagem salva: ${item.text}`
                  )}
                  className="shrink-0 text-glass-muted hover:!text-bloodNeon hover:!bg-bloodNeon/12"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </StealthButton>
              </StealthCard>
            ))}
          </div>
        )}

        {/* Add Form */}
        <form onSubmit={handleSave} className="space-y-2.5 pt-2 border-t border-glass-rim">
          <StealthTextarea
            rows={2}
            maxLength={320}
            showCount
            disabled={isAtLimit}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (feedbackError) setFeedbackError(null);
            }}
            error={feedbackError || undefined}
            label={pickLang(
              language,
              "Guardar nuevo mensaje preferido",
              "Save new preferred message",
              "Salvar nova mensagem favorita"
            )}
            placeholder={
              isAtLimit
                ? pickLang(
                    language,
                    `Llegaste al límite de ${maxReplies} mensajes. Borrá uno para guardar otro.`,
                    `Limit of ${maxReplies} reached. Delete one to add another.`,
                    `Limite de ${maxReplies} atingido. Apague uma para adicionar outra.`
                  )
                : pickLang(
                    language,
                    "Ej: Estoy por Palermo, pongo depto y tengo ducha lista...",
                    "E.g. Around Palermo, can host with shower ready...",
                    "Ex: Estou em Palermo, tenho local..."
                  )
            }
          />
          {isUnlimited && privateAlbums.length > 0 && !isAtLimit && (
            <div className="space-y-1">
              <label
                htmlFor="saved-reply-vault-select"
                className="text-[11px] font-sans font-semibold text-glass-secondary flex items-center gap-1.5"
              >
                <FolderLock className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Adjuntar bóveda privada automáticamente (opcional)",
                    "Attach private vault automatically (optional)",
                    "Anexar cofre privado automaticamente (opcional)"
                  )}
                </span>
              </label>
              <select
                id="saved-reply-vault-select"
                value={selectedAlbumId}
                onChange={(e) => setSelectedAlbumId(e.target.value)}
                className="w-full min-h-[40px] rounded-xl px-3 text-xs font-sans text-glass-primary satin-well-input border-0 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">
                  {pickLang(language, "Solo texto (sin bóveda)", "Text only (no vault)", "Só texto")}
                </option>
                {privateAlbums.map((alb) => (
                  <option key={alb.id} value={alb.id}>
                    {alb.title} ({alb.photos.length})
                  </option>
                ))}
              </select>
            </div>
          )}

          {!isUnlimited && isAtLimit && onUpgrade && (
            <StealthButton
              type="button"
              variant="amber"
              size="default"
              onClick={() => onUpgrade()}
              className="w-full min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Subir hasta 20 respuestas + adjuntar bóveda con Unlimited",
                  "Unlock up to 20 saved replies + attach vault with Unlimited",
                  "Desbloqueie 20 respostas + cofre com Unlimited"
                )}
              </span>
            </StealthButton>
          )}

          <StealthButton
            type="submit"
            variant="primary"
            size="default"
            soundEffect="none"
            disabled={isAtLimit || !draft.trim()}
            data-testid="save-reply-submit-btn"
            className="w-full min-h-[44px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>
              {isAtLimit
                ? pickLang(
                    language,
                    `Librería llena (${maxReplies}/${maxReplies})`,
                    `Library full (${maxReplies}/${maxReplies})`,
                    `Biblioteca cheia (${maxReplies}/${maxReplies})`
                  )
                : pickLang(
                    language,
                    "Guardar en preferidos",
                    "Save to library",
                    "Salvar nos favoritos"
                  )}
            </span>
          </StealthButton>
        </form>
      </div>
    </TacticalBottomSheet>
  );
};
