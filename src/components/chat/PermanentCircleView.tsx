"use client";

import React, { useState, useMemo } from "react";
import { useCircle } from "@/context/VesselContext";
import { CircleMember, CircleMemberCategory } from "@/types/vessel";
import { TacticalAvatar } from "@/components/ui/TacticalAvatar";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import {
  Users,
  Flame,
  MessageSquare,
  Trash2,
  Search,
  ShieldCheck,
  Sparkles,
  HeartHandshake,
} from "lucide-react";

interface PermanentCircleViewProps {
  onOpenChat: (partnerId: string) => void;
}

export const PermanentCircleView: React.FC<PermanentCircleViewProps> = ({
  onOpenChat,
}) => {
  const { circleMembers, removeFromCircle } = useCircle();

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<
    "all" | CircleMemberCategory
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMembers = useMemo(() => {
    return circleMembers.filter((member) => {
      if (
        activeCategoryFilter !== "all" &&
        member.category !== activeCategoryFilter
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return member.partnerCodename.toLowerCase().includes(query);
      }
      return true;
    });
  }, [circleMembers, activeCategoryFilter, searchQuery]);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header explicativo */}
      <div className="p-4 rounded-xl bg-obsidian-surface border border-obsidian-border space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-mintNeon" />
            <h2 className="font-mono text-sm font-black uppercase tracking-wider text-obsidian-light">
              TU CÍRCULO PERMANENTE
            </h2>
          </div>
          <span className="font-mono text-xs text-mintNeon px-2 py-0.5 rounded bg-mintNeon/10 border border-mintNeon/30">
            {circleMembers.length} {circleMembers.length === 1 ? "vínculo" : "vínculos"}
          </span>
        </div>
        <p className="text-xs text-obsidian-muted leading-relaxed">
          Contactos conservados por mutuo acuerdo tras pactos concluidos. Estos chats nunca caducan.
        </p>
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-glass-muted pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Buscar en Círculo Permanente"
            placeholder="Buscar por alias o codename..."
            className="w-full satin-well-input border-0 rounded-xl pl-9 pr-4 py-2.5 text-base sm:text-xs text-glass-primary placeholder:text-glass-muted focus:outline-none focus:ring-1 focus:ring-mintNeon transition-colors font-mono min-h-[44px]"
          />
        </div>

        {/* Filtros por Categoría */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <BrutalistButton
            type="button"
            variant={activeCategoryFilter === "all" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setActiveCategoryFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all min-h-[36px] ${
              activeCategoryFilter === "all"
                ? "bg-mintNeon text-obsidian-deep font-bold"
                : "bg-obsidian-surface text-obsidian-muted hover:text-obsidian-light border border-obsidian-border"
            }`}
          >
            Todos ({circleMembers.length})
          </BrutalistButton>
          <BrutalistButton
            type="button"
            variant={activeCategoryFilter === "repeat" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setActiveCategoryFilter("repeat")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all min-h-[36px] ${
              activeCategoryFilter === "repeat"
                ? "bg-amberPulse text-obsidian-deep font-bold"
                : "bg-obsidian-surface text-obsidian-muted hover:text-obsidian-light border border-obsidian-border"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Para Repetir ({circleMembers.filter((m) => m.category === "repeat").length})
          </BrutalistButton>
          <BrutalistButton
            type="button"
            variant={activeCategoryFilter === "friendship" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setActiveCategoryFilter("friendship")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all min-h-[36px] ${
              activeCategoryFilter === "friendship"
                ? "bg-electricViolet-glow text-obsidian-deep font-bold"
                : "bg-obsidian-surface text-obsidian-muted hover:text-obsidian-light border border-obsidian-border"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Amigos ({circleMembers.filter((m) => m.category === "friendship").length})
          </BrutalistButton>
        </div>
      </div>

      {/* Lista de Miembros */}
      {filteredMembers.length === 0 ? (
        <div className="p-8 rounded-xl bg-obsidian-surface/50 border border-dashed border-obsidian-border text-center space-y-3">
          <Sparkles className="w-8 h-8 text-obsidian-muted mx-auto" />
          <h3 className="font-mono text-sm uppercase tracking-wider text-obsidian-light">
            {searchQuery ? "Sin resultados de búsqueda" : "Círculo en reposo"}
          </h3>
          <p className="text-xs text-obsidian-muted max-w-xs mx-auto">
            {searchQuery
              ? "Probá buscar con otro término o limpiá el filtro."
              : "Cuando completes un pacto y ambos elijan conservar el hilo a la mañana siguiente, aparecerán aquí para siempre."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredMembers.map((member) => {
            const isRepeat = member.category === "repeat";
            const addedFormatted = new Date(member.addedAt).toLocaleDateString(
              "es-AR",
              { day: "numeric", month: "short" }
            );

            return (
              <div
                key={member.partnerId}
                className="p-3.5 rounded-xl bg-obsidian-surface border border-obsidian-border hover:border-obsidian-border/80 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <TacticalAvatar
                    alt={member.partnerCodename}
                    codename={member.partnerCodename}
                    size="default"
                    borderVariant={isRepeat ? "amber" : "neutral"}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-obsidian-light truncate">
                        {member.partnerCodename}
                      </span>
                      <span
                        className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border ${
                          isRepeat
                            ? "bg-amberPulse/10 text-amberPulse border-amberPulse/30"
                            : "bg-electricViolet/10 text-electricViolet-glow border-electricViolet/30"
                        }`}
                      >
                        {isRepeat ? "🔥 Repetir" : "🤝 Amistad"}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-obsidian-muted">
                      Desde {addedFormatted}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <BrutalistButton
                    variant="secondary"
                    size="sm"
                    onClick={() => onOpenChat(member.partnerId)}
                    className="min-h-[38px] px-3 font-mono text-xs uppercase"
                  >
                    <MessageSquare className="w-3.5 h-3.5 mr-1" />
                    Chat
                  </BrutalistButton>
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFromCircle(member.partnerId)}
                    title="Remover del Círculo"
                    className="w-9 h-9 rounded-lg border border-obsidian-border bg-obsidian-elevated/40 text-obsidian-muted hover:text-red-400 hover:border-red-500/40 flex items-center justify-center transition-colors min-w-[36px] min-h-[36px] p-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </BrutalistButton>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
