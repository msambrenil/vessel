"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { StaffMember } from "@/types/admin";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  BrutalistButton,
  GlassEffectContainer,
  VESSEL_TOKENS,
} from "@/components/ui";
import {
  ShieldAlert,
  ExternalLink,
  ChevronDown,
  Clock,
  Check,
  Menu,
} from "lucide-react";
import { AdminTabId } from "@/components/admin/AdminNav";
import { CURRENT_SYSTEM_VERSION } from "@/lib/version/systemVersion";

interface AdminHeaderProps {
  currentStaff: StaffMember;
  staffList: StaffMember[];
  onSwitchStaff: (staffId: string) => void;
  activeDuressCount: number;
  pendingReportsCount: number;
  activeTab?: AdminTabId;
  onOpenMobileNav?: () => void;
}

const TAB_TITLES: Record<AdminTabId, { module: string; title: string }> = {
  dashboard: { module: "NEGOCIO", title: "Telemetría & KPIs en Vivo" },
  users: { module: "COMUNIDAD", title: "Gestión de Usuarios & Dossier 360°" },
  moderation: { module: "COMUNIDAD", title: "Cola de Denuncias & Seguridad" },
  hotspots: { module: "CATÁLOGO", title: "Puntos de Encuentro Tácticos" },
  kinks: { module: "CATÁLOGO", title: "Morbos & Fetiches de la Matriz" },
  memberships: { module: "GOBERNANZA", title: "Límites de Uso Plan Free & MRR" },
  staff: { module: "GOBERNANZA", title: "Equipo Operativo & Roles RBAC" },
  audit: { module: "GOBERNANZA", title: "Registro de Auditoría Inmutable" },
  beta: { module: "GOBERNANZA", title: "Llaves VIP & Beta Testers" },
  system: { module: "GOBERNANZA", title: "Versión del Sistema & Control Remoto" },
};

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  currentStaff,
  staffList,
  onSwitchStaff,
  activeDuressCount,
  pendingReportsCount,
  activeTab = "dashboard",
  onOpenMobileNav,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [timeStr, setTimeStr] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeTabInfo = TAB_TITLES[activeTab] || { module: "VESSEL OPS", title: "Centro de Comando" };

  useEffect(() => {
    const update = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, "0");
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const seconds = now.getSeconds().toString().padStart(2, "0");
      setTimeStr(`${hours}:${minutes}:${seconds}`);
    };
    update();
    const interval = setInterval(update, 1000);

    const handleVisibility = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        update();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Cerrar dropdown al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const getRoleBadge = (role: StaffMember["role"]) => {
    switch (role) {
      case "superadmin":
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-electricViolet/20 text-electricViolet-glow font-bold border border-electricViolet/40 tracking-wider">
            ROOT // SUPERADMIN
          </span>
        );
      case "moderator":
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-bold border border-blue-500/40 tracking-wider">
            MODERACIÓN & SEGURIDAD
          </span>
        );
      case "support":
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/40 tracking-wider">
            SOPORTE & CARE
          </span>
        );
    }
  };

  return (
    <header className="w-full liquid-glass-sticky-bar sticky top-0 z-30 select-none">
      <div className="w-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Lado Izquierdo: Breadcrumb contextual en Desktop / Botón Hamburger y Brand en Móvil */}
        <div className="flex items-center gap-3">
          {/* Móvil: Botón de abrir menú lateral + logo */}
          <div className="lg:hidden flex items-center gap-2">
            {onOpenMobileNav && (
              <BrutalistButton
                variant="glass"
                size="icon"
                onClick={onOpenMobileNav}
                className="p-2 min-h-[44px] min-w-[44px] !rounded-xl text-glass-primary flex items-center justify-center cursor-pointer touch-manipulation"
                title="Abrir menú de navegación"
                aria-label="Abrir menú de navegación"
              >
                <Menu className="w-5 h-5 text-electricViolet-glow" />
              </BrutalistButton>
            )}
            <Link
              href="/"
              className="flex items-center gap-2 group cursor-pointer focus:outline-none min-h-[44px]"
              title="Volver al Radar de la App"
            >
              <div className="p-1.5 rounded-lg liquid-glass-pill">
                <VesselLogo size={18} showWordmark={false} />
              </div>
              <span className="text-xs font-black tracking-widest text-glass-primary uppercase font-mono">
                VESSEL<span className="text-electricViolet-glow font-normal"> // OPS</span>
              </span>
            </Link>
          </div>

          {/* Desktop: Breadcrumb táctico de la sección activa */}
          <div className="hidden lg:flex items-center gap-2.5">
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full liquid-glass-pill text-glass-muted font-bold uppercase tracking-widest">
              {activeTabInfo.module}
            </span>
            <span className="text-glass-muted font-mono text-xs">/</span>
            <h1 className="text-sm font-bold text-glass-primary font-mono tracking-tight">
              {activeTabInfo.title}
            </h1>
          </div>

          {/* Reloj HUD & Badge de Estado de Matriz */}
          <div className="hidden md:flex items-center gap-3 pl-4 border-l border-glass-rim text-xs font-mono">
            <div className="flex items-center gap-1.5 text-glass-muted">
              <Clock className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{timeStr || "00:00:00"} LOC</span>
            </div>

            {/* Badge de Versión Activa */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-electricViolet/15 text-electricViolet-glow ring-1 ring-inset ring-electricViolet/30">
              <span className="w-1.5 h-1.5 rounded-full bg-electricViolet-glow animate-pulse" />
              <span>{CURRENT_SYSTEM_VERSION}</span>
            </div>

            {/* Badge nítido de Entorno Activo */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 ring-1 ring-inset ring-emerald-500/30 text-[10px] font-mono font-bold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>FIRESTORE REAL-TIME</span>
            </div>
          </div>
        </div>

        {/* Alertas Críticas & Selector de Operador */}
        <div className="flex items-center gap-3">
          {/* Indicador de Coacción / Duress Activo */}
          {activeDuressCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-bloodNeon/20 ring-1 ring-inset ring-bloodNeon text-bloodNeon text-xs font-mono font-bold animate-pulse">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{activeDuressCount} DURESS ACTIVO</span>
            </div>
          )}

          {/* Selector de Personal (Staff Switcher) con min 44px touch target */}
          <div className="relative" ref={dropdownRef}>
            <BrutalistButton
              variant={isDropdownOpen ? "tactical" : "glass"}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-haspopup="menu"
              aria-expanded={isDropdownOpen}
              className="flex items-center gap-2.5 px-3 py-1.5 min-h-[44px] !rounded-xl text-left transition-all cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden satin-well-input ring-1 ring-glass-rim flex-shrink-0">
                {currentStaff.avatarUrl ? (
                  <img
                    src={currentStaff.avatarUrl}
                    alt={currentStaff.name}
                    referrerPolicy="no-referrer"
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-electricViolet-glow font-mono">
                    {currentStaff.name[0]}
                  </div>
                )}
              </div>
              <div className="hidden sm:block">
                <div className="text-[10px] text-glass-muted font-mono uppercase tracking-wider leading-none">
                  Operador conectado
                </div>
                <div className="text-xs font-bold text-glass-primary font-mono mt-0.5 leading-none">
                  {currentStaff.name}
                </div>
              </div>
              <div className="hidden lg:block ml-1">
                {getRoleBadge(currentStaff.role)}
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-glass-muted ml-0.5 transition-transform duration-200 ${
                  isDropdownOpen ? "rotate-180 text-glass-primary" : ""
                }`}
              />
            </BrutalistButton>

            {/* Dropdown Liquid Glass de cambio rápido de operador */}
            {isDropdownOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={VESSEL_TOKENS.motion.morphDropletSpring}
                style={{ transformOrigin: "top right" }}
                className={`absolute right-0 mt-2 w-80 ${VESSEL_TOKENS.materials.sheet} text-glass-primary rounded-2xl p-2.5 z-50`}
              >
                <div className="px-3 py-2 border-b border-glass-rim">
                  <div className="text-[11px] font-mono font-bold text-glass-primary uppercase tracking-wider">
                    Cambiar de operador
                  </div>
                  <div className="text-[10px] font-mono text-glass-muted mt-0.5">
                    Control de accesos y permisos por rol (RBAC)
                  </div>
                </div>
                <GlassEffectContainer
                  namespace="admin-staff-switcher"
                  spacing={6}
                  className="w-full flex flex-col gap-1.5 mt-2 max-h-64 overflow-y-auto"
                >
                  {staffList.map((member) => {
                    const isSelected = currentStaff.id === member.id;
                    return (
                      <BrutalistButton
                        key={member.id}
                        role="menuitemradio"
                        aria-checked={isSelected}
                        variant="ghost"
                        onClick={() => {
                          onSwitchStaff(member.id);
                          setIsDropdownOpen(false);
                          audioEngine.playPulse();
                        }}
                        className={`relative w-full min-h-[44px] flex items-center gap-3 p-2.5 !rounded-xl text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "text-glass-primary"
                            : "hover:bg-white/10 dark:hover:bg-neutral-800/60 text-glass-secondary"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="admin-staff-active-lens"
                            transition={VESSEL_TOKENS.motion.lensLiquidSpring}
                            className={`absolute inset-0 rounded-xl ${VESSEL_TOKENS.materials.lensViolet} pointer-events-none`}
                          />
                        )}
                        <div className="relative z-10 w-8 h-8 rounded-full overflow-hidden satin-well-input ring-1 ring-glass-rim flex-shrink-0">
                          {member.avatarUrl ? (
                            <img
                              src={member.avatarUrl}
                              alt={member.name}
                              referrerPolicy="no-referrer"
                              crossOrigin="anonymous"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-electricViolet-glow font-mono">
                              {member.name[0]}
                            </div>
                          )}
                        </div>
                        <div className="relative z-10 flex-1 min-w-0">
                          <div className="text-xs font-bold text-glass-primary font-mono truncate">
                            {member.name}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {getRoleBadge(member.role)}
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="relative z-10 w-4 h-4 text-electricViolet-glow flex-shrink-0" />
                        )}
                      </BrutalistButton>
                    );
                  })}
                </GlassEffectContainer>
              </motion.div>
            )}
          </div>

          {/* Enlace directo a la app cliente con min 44px touch target */}
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] min-w-[44px] rounded-full liquid-glass-prominent text-white text-xs font-bold font-mono tracking-wider transition-all cursor-pointer touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
            title="Ir al Radar de la aplicación"
          >
            <span>APP RADAR</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
};

