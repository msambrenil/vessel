"use client";

import React from "react";
import { motion } from "framer-motion";
import { Timer, HeartHandshake, Moon } from "lucide-react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import { ExitProtocol } from "@/types/vessel";
import {
  GlassEffectContainer,
  StealthCard,
  VESSEL_TOKENS,
} from "@/components/ui";

export const ExitProtocolSelector: React.FC = () => {
  const { myExitProtocol, setMyExitProtocol } = useLogistics();
  const { t } = useSettings();

  const options: {
    protocol: ExitProtocol;
    icon: React.ReactNode;
    title: string;
    subtitle: string;
  }[] = [
    {
      protocol: "fast_encounter",
      icon: <Timer className="w-4 h-4 text-amber-400" />,
      title: t.tacticalSuite.exitProtocol.fastEncounter,
      subtitle: "Acción puntual sin sobremesa; ideal para agendas ajustadas",
    },
    {
      protocol: "chill_cuddle",
      icon: <HeartHandshake className="w-4 h-4 text-emerald-400" />,
      title: t.tacticalSuite.exitProtocol.chillCuddle,
      subtitle: "Ducha, charla amena y post-encuentro de 20 a 30 minutos",
    },
    {
      protocol: "sleepover",
      icon: <Moon className="w-4 h-4 text-electricViolet-glow" />,
      title: t.tacticalSuite.exitProtocol.sleepover,
      subtitle: "Posibilidad de pasar la noche si la química física es excelente",
    },
  ];

  return (
    <div className="space-y-2 text-xs">
      <label className="font-mono text-[11px] text-glass-muted uppercase tracking-wider block">
        {t.tacticalSuite.exitProtocol.title}:
      </label>
      <GlassEffectContainer
        namespace="exit-protocol-selector"
        spacing={8}
        className="w-full flex flex-col gap-1.5 sm:grid sm:grid-cols-3 sm:gap-2.5"
      >
        {options.map((opt) => {
          const isSelected = myExitProtocol === opt.protocol;
          return (
            <StealthCard
              key={opt.protocol}
              as="button"
              tone={isSelected ? "violet" : "glass"}
              padding="sm"
              radius="md"
              elevated={isSelected}
              onClick={() => setMyExitProtocol(opt.protocol)}
              className="relative w-full text-left flex sm:flex-col items-center sm:items-start justify-between select-none"
            >
              {isSelected && (
                <motion.span
                  layoutId="exit-protocol-active-lens"
                  transition={VESSEL_TOKENS.motion.lensLiquidSpring}
                  className={`absolute inset-0 rounded-[14px] ${VESSEL_TOKENS.materials.lensViolet} pointer-events-none`}
                />
              )}
              <div className="relative z-10 flex sm:flex-col items-center sm:items-start gap-2.5 sm:w-full min-w-0">
                <div className="flex items-center justify-between sm:w-full">
                  <span className="w-8 h-8 rounded-[10px] satin-well-input flex items-center justify-center shrink-0">
                    {opt.icon}
                  </span>
                  <span
                    className={`hidden sm:flex w-3.5 h-3.5 rounded-full border-0 items-center justify-center shrink-0 ${
                      isSelected ? "bg-electricViolet shadow-violet-soft" : "bg-concrete"
                    }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="font-mono text-xs block text-glass-primary font-bold">
                    {opt.title}
                  </span>
                  <p className="text-[10px] text-glass-muted font-normal leading-tight mt-0.5 line-clamp-2">
                    {opt.subtitle}
                  </p>
                </div>
              </div>
              <span
                className={`relative z-10 sm:hidden w-3.5 h-3.5 rounded-full border-0 flex items-center justify-center shrink-0 ${
                  isSelected ? "bg-electricViolet shadow-violet-soft" : "bg-concrete"
                }`}
              >
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
            </StealthCard>
          );
        })}
      </GlassEffectContainer>
    </div>
  );
};
