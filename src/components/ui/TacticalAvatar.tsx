"use client";

import React, { useState, useEffect } from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VESSEL_TOKENS } from "./design-system/tokens";

export type TacticalAvatarSize = "xs" | "sm" | "default" | "lg" | "xl";
export type TacticalAvatarBorder =
  | "violet"
  | "emerald"
  | "amber"
  | "neutral"
  | "blood";
export type TacticalAvatarPing = "blood" | "violet" | "emerald";

export interface TacticalAvatarProps {
  src?: string | null;
  alt: string;
  codename?: string;
  size?: TacticalAvatarSize;
  borderVariant?: TacticalAvatarBorder;
  isFogMode?: boolean;
  hasUnreadPing?: boolean;
  pingVariant?: TacticalAvatarPing;
  bodyState?: "open" | "occupied" | "dormant" | null;
  statusBadge?: React.ReactNode;
  onClick?: () => void;
  soundEffect?: "pulse" | "subbass" | "none";
  ariaLabel?: string;
  className?: string;
  testId?: string;
}

export const TacticalAvatar: React.FC<TacticalAvatarProps> = ({
  src,
  alt,
  codename,
  size = "default",
  borderVariant = "violet",
  isFogMode = false,
  hasUnreadPing = false,
  pingVariant = "blood",
  bodyState,
  statusBadge,
  onClick,
  soundEffect = "pulse",
  ariaLabel,
  className = "",
  testId = "tactical-avatar",
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const handleClick = () => {
    if (!onClick) return;
    if (soundEffect === "pulse") {
      audioEngine.playPulse();
    } else if (soundEffect === "subbass") {
      audioEngine.playSubBass(60);
    }
    onClick();
  };

  const sizeClasses: Record<TacticalAvatarSize, string> = {
    xs: "w-8 h-8 rounded-full text-xs",
    sm: "w-10 h-10 min-w-[40px] min-h-[40px] rounded-full text-xs",
    default: "w-14 h-14 min-w-[48px] min-h-[48px] rounded-full text-sm",
    lg: "w-16 h-16 min-w-[56px] min-h-[56px] rounded-full text-base",
    xl: "w-20 h-20 min-w-[64px] min-h-[64px] rounded-full text-lg",
  };

  const borderClasses: Record<TacticalAvatarBorder, string> = {
    violet: "ring-2 ring-electricViolet/50 shadow-[0_4px_12px_rgba(224,90,71,0.18)] border-0",
    emerald: "ring-2 ring-mintNeon/50 shadow-[0_4px_12px_rgba(46,125,91,0.18)] border-0",
    amber: "ring-2 ring-champagneGold/50 shadow-[0_4px_12px_rgba(196,116,36,0.18)] border-0",
    blood: "ring-2 ring-bloodNeon/50 shadow-[0_4px_12px_rgba(214,61,66,0.18)] border-0",
    neutral: "ring-1 ring-glass-rim shadow-card-elevation border-0",
  };

  const pingColorClasses: Record<TacticalAvatarPing, string> = {
    blood: "bg-bloodNeon",
    violet: "bg-electricViolet",
    emerald: "bg-mintNeon",
  };

  const initials = (codename || alt || "??").slice(0, 2).toUpperCase();

  const hitSlopClass =
    onClick && (size === "xs" || size === "sm")
      ? VESSEL_TOKENS.touch.hitSlop
      : "";

  const baseContainerClasses = `relative shrink-0 select-none transition-all duration-200 ${sizeClasses[size]} ${className}`.trim();

  const renderContent = () => (
    <>
      <div
        className={`w-full h-full overflow-hidden rounded-full bg-obsidian-card ${borderClasses[borderVariant]}`}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-all duration-300 ${
              isFogMode ? "filter blur-[3px]" : ""
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-sans font-bold tracking-[-0.01em] bg-gradient-to-br from-obsidian-hover to-obsidian-card text-electricViolet-glow">
            {initials}
          </div>
        )}
      </div>

      {hasUnreadPing && (
        <span
          data-testid="tactical-avatar-ping"
          className={`absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full animate-ping ring-2 ring-glass-canvas border-0 pointer-events-none z-10 ${pingColorClasses[pingVariant]}`}
        />
      )}

      {bodyState === "open" && (
        <span
          data-testid="tactical-avatar-bodystate-open"
          className="absolute bottom-0 right-0 w-3 h-3 bg-mintNeon rounded-full ring-2 ring-glass-canvas border-0 z-10 pointer-events-none"
        />
      )}

      {bodyState === "occupied" && (
        <span
          data-testid="tactical-avatar-bodystate-occupied"
          className="absolute bottom-0 right-0 w-3 h-3 bg-bloodNeon rounded-full ring-2 ring-glass-canvas border-0 z-10 pointer-events-none"
        />
      )}

      {statusBadge && (
        <div className="absolute -bottom-0.5 -right-0.5 z-10 pointer-events-none">
          {statusBadge}
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        data-testid={testId}
        onClick={handleClick}
        aria-label={ariaLabel || alt}
        title={ariaLabel || alt}
        className={`${baseContainerClasses} ${hitSlopClass} border-0 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian`.trim()}
      >
        {renderContent()}
      </button>
    );
  }

  return (
    <div
      data-testid={testId}
      className={baseContainerClasses}
      {...(!src || imgError
        ? { role: "img", "aria-label": ariaLabel || alt }
        : {})}
    >
      {renderContent()}
    </div>
  );
};

export type StealthAvatarSize = TacticalAvatarSize;
export type StealthAvatarBorder = TacticalAvatarBorder;
export type StealthAvatarPing = TacticalAvatarPing;
export type StealthAvatarProps = TacticalAvatarProps;
export type AvatarProps = TacticalAvatarProps;
export const StealthAvatar = TacticalAvatar;
export const Avatar = TacticalAvatar;
