"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import { Ban, RotateCcw, ShieldCheck, SlidersHorizontal, UserCheck } from "lucide-react";
import { useChat, useRadarMatrix, useSettings } from "@/context/VesselContext";
import { BOUNDARY_PROTOCOLS_CATALOG } from "@/data/energyCatalog";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import {
  BrutalistButton,
  EmptyState,
  SectionBlockHeader,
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
 * BoundariesListCard — Sección reusable de Usuarios Bloqueados y Límites.
 */
export const BoundariesListCard: React.FC = () => {
  const router = useRouter();
  const {
    boundaries: connectionBoundaries,
    removeBoundaryProtocol,
  } = useChat();
  const { profiles } = useRadarMatrix();
  const { language } = useSettings();

  const [unblockedNotice, setUnblockedNotice] = useState<string | null>(null);

  const allEntries = useMemo(
    () => Object.entries(connectionBoundaries || {}),
    [connectionBoundaries]
  );
  const blockedEntries = useMemo(
    () => allEntries.filter(([, bound]) => bound.protocol === "hard_boundary"),
    [allEntries]
  );
  const softEntries = useMemo(
    () => allEntries.filter(([, bound]) => bound.protocol !== "hard_boundary"),
    [allEntries]
  );

  const activeBoundariesCount = allEntries.length;

  const handleUnblock = (profileId: string, displayName: string) => {
    removeBoundaryProtocol(profileId);
    setUnblockedNotice(
      pickLang(
        language,
        `${displayName} desbloqueado correctamente`,
        `${displayName} unblocked`,
        `${displayName} desbloqueado com sucesso`
      )
    );
    setTimeout(() => setUnblockedNotice(null), 3000);
  };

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
      "Bloqueado",
      "Blocked",
      "Bloqueado"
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
        radius="xl"
        elevated={false}
        testId="boundaries-list-card"
        className="space-y-4 select-none text-glass-primary"
      >
        <SectionBlockHeader
          tone="amber"
          icon={<SlidersHorizontal className="w-4.5 h-4.5" />}
          title={pickLang(
            language,
            "Límites y despedida sin drama",
            "Boundaries & gradual fade",
            "Limites e despedida sem climão"
          )}
          badge={
            <TacticalBadge variant="neutral" size="xs" className="tabular-nums">
              {activeBoundariesCount}{" "}
              {pickLang(language, "activos", "active", "ativos")}
            </TacticalBadge>
          }
          subtitle={pickLang(
            language,
            "Usuarios bloqueados y protocolos de desconexión sin escenas",
            "Blocked users and gradual disconnect protocols",
            "Usuários bloqueados e protocolos para encerrar conversas"
          )}
        />

        {unblockedNotice && (
          <div
            role="status"
            className="rounded-xl px-3 py-2 text-xs font-sans font-medium bg-emerald-500/15 text-[var(--vessel-sage-ink)]"
          >
            {unblockedNotice}
          </div>
        )}

        {activeBoundariesCount > 0 ? (
          <div className="space-y-4 border-t border-glass-rim/25 pt-3.5">
            {/* Sección dedicada de Usuarios Bloqueados */}
            {blockedEntries.length > 0 && (
              <div
                data-testid="blocked-users-section"
                className="space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-1.5 text-xs font-sans font-bold text-bloodNeon">
                    <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pickLang(
                        language,
                        "Usuarios bloqueados",
                        "Blocked users",
                        "Usuários bloqueados"
                      )}
                    </span>
                  </div>
                  <TacticalBadge variant="blood" size="xs" className="tabular-nums">
                    {blockedEntries.length}
                  </TacticalBadge>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  {blockedEntries.map(([pId, bound]) => {
                    const targetP = profiles.find((p) => p.id === pId);
                    const displayName = targetP?.codename || pId;

                    return (
                      <div
                        key={pId}
                        data-testid={`blocked-user-row-${pId}`}
                        className="flex items-center justify-between gap-3 rounded-xl satin-well-input p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <TacticalAvatar
                            src={targetP?.avatarUrl}
                            alt={displayName}
                            codename={displayName}
                            size="sm"
                            borderVariant="neutral"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs sm:text-sm font-sans font-bold text-glass-primary truncate">
                                {displayName}
                              </span>
                              <TacticalBadge variant="blood" size="xs">
                                {pickLang(
                                  language,
                                  "Bloqueado",
                                  "Blocked",
                                  "Bloqueado"
                                )}
                              </TacticalBadge>
                            </div>
                            <span className="text-xs font-sans text-glass-secondary block truncate mt-0.5">
                              {bound.appliedAt
                                ? `${pickLang(
                                    language,
                                    "Desde",
                                    "Since",
                                    "Desde"
                                  )} ${bound.appliedAt}`
                                : pickLang(
                                    language,
                                    "Oculto en radar, chat y álbumes",
                                    "Hidden from radar, chat & albums",
                                    "Oculto no radar, conversa e álbuns"
                                  )}
                            </span>
                          </div>
                        </div>

                        <BrutalistButton
                          type="button"
                          variant="secondary"
                          size="compact"
                          onClick={() => handleUnblock(pId, displayName)}
                          data-testid={`unblock-user-btn-${pId}`}
                          aria-label={pickLang(
                            language,
                            `Desbloquear a ${displayName}`,
                            `Unblock ${displayName}`,
                            `Desbloquear ${displayName}`
                          )}
                          className="min-h-[44px] px-3 shrink-0"
                        >
                          <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {pickLang(
                              language,
                              "Desbloquear",
                              "Unblock",
                              "Desbloquear"
                            )}
                          </span>
                        </BrutalistButton>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Conexiones con límites graduales */}
            {softEntries.length > 0 && (
              <div className={`space-y-2.5 ${blockedEntries.length > 0 ? "border-t border-glass-rim/25 pt-3.5" : ""}`}>
                {blockedEntries.length > 0 && (
                  <div className="flex items-center gap-1.5 px-1 text-xs font-sans font-semibold text-glass-secondary">
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pickLang(
                        language,
                        "Límites graduales",
                        "Gradual boundaries",
                        "Limites graduais"
                      )}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  {softEntries.map(([pId, bound]) => {
                    const targetP = profiles.find((p) => p.id === pId);
                    const protoDef = BOUNDARY_PROTOCOLS_CATALOG.find(
                      (b) => b.id === bound.protocol
                    );
                    const badgeVariant =
                      PROTOCOL_BADGE_VARIANT[bound.protocol] || "neutral";

                    return (
                      <div
                        key={pId}
                        className="flex items-center justify-between gap-3 rounded-xl satin-well-input p-3"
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
                          onClick={() => {
                            safeStartViewTransition(() => {
                              router.push(`/chat/${pId}/boundaries`);
                            });
                          }}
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
                    </div>
                  );
                })}
                </div>
              </div>
            )}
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
              "Podés bloquear o activar la despedida sin drama de cualquier usuario directamente desde su chat o tarjeta en el radar.",
              "You can block or configure gradual disconnect for any profile directly from chat or radar.",
              "Você pode bloquear ou configurar a despedida sem climão direto na conversa ou no perfil pelo radar."
            )}
          />
        )}
      </StealthCard>
    </>
  );
};
