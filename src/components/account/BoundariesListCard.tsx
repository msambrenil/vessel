"use client";

import React, { useState } from "react";
import { RotateCcw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { useChat, useRadarMatrix, useSettings } from "@/context/VesselContext";
import { BoundaryManagerModal } from "@/components/chat/BoundaryManagerModal";
import { BOUNDARY_PROTOCOLS_CATALOG } from "@/data/energyCatalog";
import { pickLang } from "@/lib/i18n/translations";
import {
  BrutalistButton,
  EmptyState,
  SectionHeroHeader,
  StealthCard,
  TacticalAvatar,
  TacticalBadge,
  TacticalBadgeVariant,
} from "@/components/ui";

const PROTOCOL_BADGE_VARIANT: Record<string, TacticalBadgeVariant> = {
  polite_archive: "emerald",
  pause: "amber",
  stealth_fade: "violet",
  hard_boundary: "blood",
  custom: "neutral",
};

/**
 * BoundariesListCard — Sección reusable de Límites y Despedida Sin Drama.
 */
export const BoundariesListCard: React.FC = () => {
  const {
    boundaries: connectionBoundaries,
    removeBoundaryProtocol,
  } = useChat();
  const { profiles } = useRadarMatrix();
  const { language } = useSettings();

  const [editingBoundaryProfileId, setEditingBoundaryProfileId] = useState<
    string | null
  >(null);

  const activeBoundariesCount = Object.keys(connectionBoundaries).length;

  const chatStatusLabel: Record<string, string> = {
    active: pickLang(language, "Activo", "Active", "Ativo"),
    muted: pickLang(language, "Silenciado", "Muted", "Silenciado"),
    readonly: pickLang(
      language,
      "Solo lectura",
      "Read-only",
      "Somente leitura"
    ),
    disconnected: pickLang(
      language,
      "Desconectado",
      "Disconnected",
      "Desconectado"
    ),
  };

  const protocolLabelFallback: Record<string, string> = {
    polite_archive: pickLang(
      language,
      "Cierre respetuoso",
      "Polite close",
      "Despedida numa boa"
    ),
    pause: pickLang(language, "Modo pausa", "Pause mode", "Em pausa"),
    stealth_fade: pickLang(
      language,
      "Modo sigilo",
      "Stealth fade",
      "Saída silenciosa"
    ),
    hard_boundary: pickLang(
      language,
      "Límite estricto",
      "Strict boundary",
      "Limite estrito"
    ),
    custom: pickLang(
      language,
      "Personalizado",
      "Custom",
      "Personalizado"
    ),
  };

  return (
    <>
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        testId="boundaries-list-card"
        className="space-y-4 select-none text-glass-primary"
      >
        <SectionHeroHeader
          compact
          variant="violet"
          icon={<ShieldCheck className="w-5 h-5" />}
          title={pickLang(
            language,
            "Límites y despedida sin drama",
            "Boundaries & gradual fade",
            "Limites e despedida sem climão"
          )}
          tag={`${activeBoundariesCount} ${pickLang(
            language,
            "activos",
            "active",
            "ativos"
          )}`}
          subtitle={pickLang(
            language,
            "Protocolos activos sin bloqueos hostiles ni escenas digitales",
            "Active protocols with zero harsh blocks or digital hostility",
            "Protocolos ativos para encerrar conversas com respeito"
          )}
        />

        {activeBoundariesCount > 0 ? (
          <div className="space-y-2.5">
            {Object.entries(connectionBoundaries).map(([pId, bound]) => {
              const targetP = profiles.find((p) => p.id === pId);
              const protoDef = BOUNDARY_PROTOCOLS_CATALOG.find(
                (b) => b.id === bound.protocol
              );
              const badgeVariant =
                PROTOCOL_BADGE_VARIANT[bound.protocol] || "neutral";

              return (
                <StealthCard
                  key={pId}
                  tone="deep"
                  padding="sm"
                  radius="md"
                  elevated={false}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <TacticalAvatar
                      src={targetP?.avatarUrl}
                      alt={targetP?.codename || pId}
                      codename={targetP?.codename || pId}
                      size="sm"
                      borderVariant="neutral"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-sans font-bold text-glass-primary truncate">
                          {targetP?.codename || pId}
                        </span>
                        <TacticalBadge variant={badgeVariant} size="xs">
                          {protoDef?.badge ||
                            protocolLabelFallback[bound.protocol] ||
                            bound.protocol}
                        </TacticalBadge>
                      </div>
                      <span className="text-xs font-sans text-glass-secondary block truncate mt-0.5">
                        {pickLang(language, "Chat:", "Chat:", "Conversa:")}{" "}
                        <strong className="text-glass-primary font-semibold">
                          {chatStatusLabel[bound.chatStatus] || bound.chatStatus}
                        </strong>{" "}
                        ·{" "}
                        {pickLang(language, "Álbumes:", "Albums:", "Álbuns:")}{" "}
                        <strong className="text-glass-primary font-semibold">
                          {bound.publicAlbumsVisible
                            ? pickLang(
                                language,
                                "Públicos",
                                "Public",
                                "Públicos"
                              )
                            : pickLang(
                                language,
                                "Ocultos",
                                "Hidden",
                                "Ocultos"
                              )}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <BrutalistButton
                      variant="secondary"
                      size="icon"
                      onClick={() => setEditingBoundaryProfileId(pId)}
                      title={pickLang(
                        language,
                        "Editar límites de esta conexión",
                        "Edit connection boundaries",
                        "Editar limites desta conexão"
                      )}
                      aria-label={pickLang(
                        language,
                        "Editar límites de esta conexión",
                        "Edit connection boundaries",
                        "Editar limites desta conexão"
                      )}
                    >
                      <SlidersHorizontal
                        className="w-4 h-4"
                        aria-hidden="true"
                      />
                    </BrutalistButton>
                    <BrutalistButton
                      variant="secondary"
                      size="icon"
                      onClick={() => removeBoundaryProtocol(pId)}
                      title={pickLang(
                        language,
                        "Restaurar conexión completa",
                        "Restore full connection",
                        "Restaurar conexão completa"
                      )}
                      aria-label={pickLang(
                        language,
                        "Restaurar conexión completa",
                        "Restore full connection",
                        "Restaurar conexão completa"
                      )}
                      className="hover:!bg-mintNeon hover:!text-white"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    </BrutalistButton>
                  </div>
                </StealthCard>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<ShieldCheck className="w-6 h-6" />}
            iconTone="violet"
            title={pickLang(
              language,
              "No tenés conexiones limitadas activas.",
              "No limited connections active.",
              "Você não tem conexões com limites ativos."
            )}
            description={pickLang(
              language,
              "Podés activar la despedida sin drama o soft-block de cualquier usuario directamente desde su chat o tarjeta en el radar.",
              "You can configure gradual disconnect for any profile directly from chat or radar.",
              "Você pode configurar a despedida sem climão direto na conversa ou no perfil pelo radar."
            )}
          />
        )}
      </StealthCard>

      {editingBoundaryProfileId && (
        <BoundaryManagerModal
          profileId={editingBoundaryProfileId}
          onClose={() => setEditingBoundaryProfileId(null)}
        />
      )}
    </>
  );
};
