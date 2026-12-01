"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  AdminPageHeader,
  Badge,
  BrutalistButton,
  DataTable,
  EmptyState,
  Input,
  KpiStatCard,
  SearchInput,
  StealthCard,
  useToast,
} from "@/components/ui";
import {
  createVipInviteCode,
  listVipInviteCodes,
  toggleVipInviteCodeStatus,
  VipInviteRecord,
} from "@/lib/firebase/inviteService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  Ticket,
  Plus,
  Copy,
  RefreshCw,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Users,
} from "lucide-react";

/**
 * BetaManagementTab — Reconvertido en consola operativa de Invitaciones & Pases VIP.
 * Emite códigos de acceso con tope de usos, lista códigos activos/pausados y permite revocar en 1 clic.
 */
export const BetaManagementTab: React.FC = () => {
  const { showToast } = useToast();
  const [invites, setInvites] = useState<VipInviteRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [customCode, setCustomCode] = useState("");
  const [maxUses, setMaxUses] = useState(10);
  const [note, setNote] = useState("");

  const loadInvites = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await listVipInviteCodes();
      setInvites(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInvites();
  }, [loadInvites]);

  const handleCopyInviteLink = async (code: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://vessel.app";
    const shareUrl = `${origin}/?vip=${encodeURIComponent(code)}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    audioEngine.playPulse();
    showToast({ message: `Link VIP copiado (${code})`, tone: "success" });
  };

  const handleCreateVip = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      audioEngine.playSubBass(60);
      const finalCode =
        customCode.trim() || `VESSEL-VIP-${Math.floor(100 + Math.random() * 899)}`;
      const res = await createVipInviteCode({
        code: finalCode,
        maxUses: Math.max(1, Number(maxUses) || 10),
        note: note.trim() || "Pase VIP emitido en Ops",
      });

      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(res.shareUrl).catch(() => {});
      }

      if (res.success) {
        showToast({ message: `Pase ${res.code} creado y link copiado.`, tone: "success" });
      } else {
        showToast({
          message: res.error || `Link listo (${res.code})`,
          tone: "warning",
        });
      }

      setCustomCode("");
      setNote("");
      await loadInvites();
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleStatus = async (record: VipInviteRecord) => {
    const nextActive = record.isActive === false;
    const ok = await toggleVipInviteCodeStatus(record.code, nextActive);
    if (ok) {
      audioEngine.playPulse();
      setInvites((prev) =>
        prev.map((item) =>
          item.code === record.code ? { ...item, isActive: nextActive } : item
        )
      );
      showToast({
        message: `${record.code} ${nextActive ? "reactivado" : "revocado"}.`,
        tone: nextActive ? "success" : "info",
      });
    } else {
      showToast({ message: "No se pudo actualizar el código en Firestore.", tone: "danger" });
    }
  };

  const stats = useMemo(() => {
    const activeCount = invites.filter((i) => i.isActive !== false).length;
    const totalRedemptions = invites.reduce((acc, i) => acc + (i.usesCount || 0), 0);
    const pausedOrExhausted = invites.filter(
      (i) => i.isActive === false || (i.maxUses > 0 && i.usesCount >= i.maxUses)
    ).length;
    return { activeCount, totalRedemptions, pausedOrExhausted };
  }, [invites]);

  const filteredInvites = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return invites;
    return invites.filter(
      (i) =>
        i.code.toLowerCase().includes(q) ||
        (i.note && i.note.toLowerCase().includes(q))
    );
  }, [invites, searchQuery]);

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Invitaciones y pases VIP"
        subtitle="Emisión, seguimiento de canjes y revocación de accesos exclusivos."
        icon={<Ticket className="w-5 h-5" />}
        actions={
          <BrutalistButton
            variant="ghost"
            size="sm"
            onClick={() => void loadInvites()}
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </BrutalistButton>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          tone="emerald"
          title="Códigos activos"
          value={stats.activeCount}
          icon={<CheckCircle2 className="w-4 h-4" />}
          footerLabel="Total emitidos"
          footerValue={`${invites.length} códigos`}
        />
        <KpiStatCard
          tone="violet"
          title="Canjes realizados"
          value={stats.totalRedemptions}
          icon={<Users className="w-4 h-4" />}
          footerLabel="Acceso"
          footerValue="BetaVipGateScreen"
        />
        <KpiStatCard
          title="Pausados o agotados"
          value={stats.pausedOrExhausted}
          icon={<PauseCircle className="w-4 h-4" />}
          footerLabel="Estado"
          footerValue="Sin ingresos disponibles"
        />
      </div>

      {/* Emisor de Pases VIP */}
      <StealthCard tone="card" padding="md" radius="lg" className="space-y-4">
        <div>
          <h3 className="text-sm font-bold text-glass-primary">Emitir nuevo pase VIP</h3>
          <p className="text-xs text-glass-secondary mt-0.5">
            Si dejás el código vacío, se genera automáticamente con formato VESSEL-VIP-XXX y copia el link directo.
          </p>
        </div>

        <form onSubmit={handleCreateVip} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <Input
            label="Código (opcional)"
            type="text"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="Ej: VESSEL-VIP-105"
          />

          <Input
            label="Usos máximos"
            type="number"
            min={1}
            max={500}
            value={maxUses}
            onChange={(e) => setMaxUses(Number(e.target.value))}
          />

          <Input
            label="Nota / Campaña"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej: Tanda Palermo / Lanzamiento"
          />

          <BrutalistButton
            type="submit"
            variant="primary"
            disabled={isCreating}
            isLoading={isCreating}
            className="w-full"
          >
            <Plus className="w-4 h-4" />
            <span>Crear y copiar link</span>
          </BrutalistButton>
        </form>
      </StealthCard>

      {/* Tabla de Pases Emitidos */}
      <div className="space-y-3">
        <div className="w-full sm:max-w-sm">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            ariaLabel="Buscar códigos VIP"
            placeholder="Buscar por código o nota..."
          />
        </div>

        <div className="satin-surface-card rounded-2xl overflow-hidden shadow-card-elevation">
          <DataTable
            data={filteredInvites}
            rowKey={(item) => item.code}
            caption="Listado de códigos e invitaciones VIP"
            emptyState={
              <EmptyState
                icon={<Ticket className="w-6 h-6" />}
                title="Sin códigos emitidos aún"
                description="Creá tu primer pase VIP arriba o utilizá los códigos maestros de lanzamiento."
              />
            }
            columns={[
              {
                key: "code",
                header: "Código",
                sortValue: (r) => r.code,
                cell: (item) => (
                  <span className="font-mono font-bold text-xs text-glass-primary">
                    {item.code}
                  </span>
                ),
              },
              {
                key: "note",
                header: "Nota / Campaña",
                cell: (item) => (
                  <span className="text-xs text-glass-secondary">
                    {item.note || "Pase VIP"}
                  </span>
                ),
              },
              {
                key: "uses",
                header: "Canjes",
                sortValue: (r) => r.usesCount || 0,
                cell: (item) => (
                  <span className="text-xs font-semibold tabular-nums text-glass-primary">
                    {item.usesCount || 0} / {item.maxUses > 0 ? item.maxUses : "∞"}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Estado",
                cell: (item) => {
                  const exhausted = item.maxUses > 0 && item.usesCount >= item.maxUses;
                  if (item.isActive === false) {
                    return <Badge variant="danger" size="xs">Revocado</Badge>;
                  }
                  if (exhausted) {
                    return <Badge variant="amber" size="xs">Agotado</Badge>;
                  }
                  return <Badge variant="emerald" size="xs">Activo</Badge>;
                },
              },
              {
                key: "actions",
                header: "Acciones",
                align: "right",
                cell: (item) => {
                  const isActive = item.isActive !== false;
                  return (
                    <div className="flex items-center justify-end gap-2">
                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() => void handleCopyInviteLink(item.code)}
                        title={`Copiar link ?vip=${item.code}`}
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar link</span>
                      </BrutalistButton>
                      <BrutalistButton
                        variant={isActive ? "danger" : "mint"}
                        size="sm"
                        onClick={() => void handleToggleStatus(item)}
                      >
                        {isActive ? (
                          <>
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>Revocar</span>
                          </>
                        ) : (
                          <>
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Activar</span>
                          </>
                        )}
                      </BrutalistButton>
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};
