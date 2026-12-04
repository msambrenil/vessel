"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "@/lib/navigation/router";
import { StaffMember } from "@/types/admin";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { isLocalEnvironment } from "@/lib/storage/localStorageSync";
import {
  BrutalistButton,
  Avatar,
  Badge,
  VESSEL_TOKENS,
} from "@/components/ui";
import {
  ExternalLink,
  ChevronDown,
  Check,
  Menu,
  Sun,
  Moon,
} from "lucide-react";
import { AdminTabId } from "@/components/admin/AdminNav";
import { CURRENT_SYSTEM_VERSION } from "@/lib/version/systemVersionMeta";

interface AdminHeaderProps {
  currentStaff: StaffMember;
  staffList: StaffMember[];
  onSwitchStaff: (staffId: string) => void;
  pendingReportsCount: number;
  activeTab?: AdminTabId;
  onOpenMobileNav?: () => void;
}

const TAB_TITLES: Record<AdminTabId, { module: string; title: string }> = {
  dashboard: { module: "Operación diaria", title: "Resumen y estado en vivo" },
  community: { module: "Operación diaria", title: "Comunidad, perfiles y denuncias" },
  catalog: { module: "Producto", title: "Catálogo de morbos y lugares" },
  growth: { module: "Crecimiento", title: "Invitaciones VIP, membresías y cuotas" },
  system: { module: "Plataforma", title: "Versión del sistema y Feature Flags" },
  governance: { module: "Plataforma", title: "Equipo operativo y auditoría" },
};

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  currentStaff,
  staffList,
  onSwitchStaff,
  pendingReportsCount,
  activeTab = "dashboard",
  onOpenMobileNav,
}) => {
  const { resolvedGlassTheme, setGlassAppearance } = useSettings();
  const isDarkTheme = resolvedGlassTheme === "dark";
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const allowLocalSimulation = isLocalEnvironment();

  const activeTabInfo = TAB_TITLES[activeTab] || { module: "VESSEL Ops", title: "Administración" };

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  const getRoleBadge = (role: StaffMember["role"]) => {
    switch (role) {
      case "superadmin":
        return <Badge variant="violet" size="xs">Superadmin</Badge>;
      case "moderator":
        return <Badge variant="cyan" size="xs">Moderación</Badge>;
      case "support":
        return <Badge variant="emerald" size="xs">Soporte</Badge>;
    }
  };

  const toggleAppearance = () => {
    audioEngine.playPulse();
    setGlassAppearance(isDarkTheme ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 lg:top-4 z-30 w-full liquid-glass-sticky-bar lg:rounded-[24px] lg:mx-4 lg:mt-4 lg:w-auto lg:ring-1 lg:ring-inset lg:ring-glass-rim/55 lg:shadow-[var(--vessel-glass-chrome-shadow)] select-none font-sans">
      <div className="w-full max-w-[2200px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        {/* Izquierda: Menú móvil / Breadcrumb Desktop */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="lg:hidden flex items-center gap-2">
            {onOpenMobileNav && (
              <BrutalistButton
                variant="glass"
                size="icon"
                onClick={onOpenMobileNav}
                title="Abrir menú de navegación"
                aria-label="Abrir menú de navegación"
              >
                <Menu className="w-5 h-5 text-[var(--vessel-accent-ink)]" />
              </BrutalistButton>
            )}
            <Link
              href="/"
              className="flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl min-h-[44px]"
              title="Volver a VESSEL"
            >
              <div className="p-1.5 rounded-lg liquid-glass-pill">
                <VesselLogo size={18} showWordmark={false} />
              </div>
              <span className="text-xs font-extrabold tracking-tight text-glass-primary">
                VESSEL Ops
              </span>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-2.5 min-w-0">
            <Badge variant="neutral" size="xs">
              {activeTabInfo.module}
            </Badge>
            <span className="text-glass-muted text-xs" aria-hidden="true">/</span>
            <h1 className="text-sm font-bold text-glass-primary tracking-tight truncate">
              {activeTabInfo.title}
            </h1>
          </div>

          <div className="hidden md:flex items-center gap-2 pl-4 border-l border-glass-rim text-xs">
            <Badge variant="violet" size="xs" mono>
              {CURRENT_SYSTEM_VERSION}
            </Badge>
            {pendingReportsCount > 0 && (
              <Badge variant="danger" size="xs">
                {pendingReportsCount} denuncias
              </Badge>
            )}
          </div>
        </div>

        {/* Derecha: Apariencia Dual, Operador y Enlace Cliente */}
        <div className="flex items-center gap-2">
          <BrutalistButton
            type="button"
            variant="glass"
            size="icon"
            onClick={toggleAppearance}
            aria-label={
              isDarkTheme
                ? "Cambiar consola a modo claro"
                : "Cambiar consola a modo oscuro"
            }
            title={isDarkTheme ? "Modo claro" : "Modo oscuro"}
          >
            {isDarkTheme ? (
              <Sun className="w-4 h-4 text-[var(--vessel-amber-ink)]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
            )}
          </BrutalistButton>

          {allowLocalSimulation ? (
            <div className="relative" ref={dropdownRef}>
              <BrutalistButton
                variant={isDropdownOpen ? "tactical" : "glass"}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-haspopup="menu"
                aria-expanded={isDropdownOpen}
                className="px-3 py-1.5 gap-2.5 text-left"
              >
                <Avatar
                  src={currentStaff.avatarUrl}
                  alt={currentStaff.name}
                  codename={currentStaff.name}
                  size="sm"
                />
                <div className="hidden sm:block">
                  <div className="text-[11px] text-glass-muted leading-none">
                    Operador (local)
                  </div>
                  <div className="text-xs font-bold text-glass-primary mt-0.5 leading-none">
                    {currentStaff.name}
                  </div>
                </div>
                <div className="hidden xl:block ml-1">
                  {getRoleBadge(currentStaff.role)}
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-glass-muted transition-transform duration-200 ${
                    isDropdownOpen ? "rotate-180 text-glass-primary" : ""
                  }`}
                />
              </BrutalistButton>

              {isDropdownOpen && (
                <div
                  role="menu"
                  className={`m3e-reveal absolute right-0 mt-2 w-80 ${VESSEL_TOKENS.materials.sheet} text-glass-primary rounded-2xl p-2.5 z-50 space-y-1.5`}
                >
                  <div className="px-3 py-2 border-b border-glass-rim">
                    <div className="text-xs font-bold text-glass-primary">
                      Simular rol en entorno local
                    </div>
                    <div className="text-[11px] text-glass-muted mt-0.5">
                      Control de accesos por rol (RBAC)
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
                    {staffList.map((member) => {
                      const isSelected = currentStaff.id === member.id;
                      return (
                        <BrutalistButton
                          key={member.id}
                          role="menuitemradio"
                          aria-checked={isSelected}
                          variant={isSelected ? "subtle" : "ghost"}
                          onClick={() => {
                            onSwitchStaff(member.id);
                            setIsDropdownOpen(false);
                            audioEngine.playPulse();
                          }}
                          className="w-full justify-start gap-3 p-2.5 text-left"
                        >
                          <Avatar
                            src={member.avatarUrl}
                            alt={member.name}
                            codename={member.name}
                            size="sm"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-glass-primary truncate">
                              {member.name}
                            </div>
                            <div className="mt-0.5">{getRoleBadge(member.role)}</div>
                          </div>
                          {isSelected && (
                            <Check className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0" />
                          )}
                        </BrutalistButton>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5 px-3 py-1.5 min-h-[44px] rounded-xl satin-surface-card">
              <Avatar
                src={currentStaff.avatarUrl}
                alt={currentStaff.name}
                codename={currentStaff.name}
                size="sm"
              />
              <div className="hidden sm:block">
                <div className="text-xs font-bold text-glass-primary leading-none">
                  {currentStaff.name}
                </div>
                <div className="mt-1">{getRoleBadge(currentStaff.role)}</div>
              </div>
            </div>
          )}

          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] min-w-[44px] rounded-full bg-electricViolet hover:bg-electricViolet-hover text-white text-xs font-semibold shadow-violet-soft transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
            title="Ir a la app cliente"
          >
            <span className="hidden sm:inline">App Cliente</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
};
