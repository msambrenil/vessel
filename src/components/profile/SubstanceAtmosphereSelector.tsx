"use client";

import React from "react";
import { motion } from "framer-motion";
import { useRadarMatrix, useSettings } from "@/context/VesselContext";
import { SubstanceAtmosphere } from "@/types/vessel";
import { SUBSTANCE_ATMOSPHERE_CATALOG } from "@/data/substanceCatalog";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { Check, Martini } from "lucide-react";
import {
  GlassEffectContainer,
  StealthCard,
  VESSEL_TOKENS,
} from "@/components/ui";

export const SubstanceAtmosphereSelector: React.FC = () => {
  const { mySubstanceAtmosphere, setMySubstanceAtmosphere } = useRadarMatrix();
  const { language } = useSettings();

  const handleSelect = (vibe: SubstanceAtmosphere) => {
    setMySubstanceAtmosphere(vibe);
    audioEngine.playSubBass(60);
  };

  const langKey = language === "en" ? "en" : "es";

  return (
    <div className="flex flex-col gap-2.5">
      <div>
        <span className="font-mono text-xs font-bold text-glass-primary flex items-center gap-1.5 uppercase tracking-wider">
          <Martini className="w-3.5 h-3.5 text-electricViolet-glow shrink-0" />
          <span>Atmósfera de Consumo & Sustancias</span>
        </span>
        <span className="text-[10.5px] text-glass-muted">
          Define la sintonía de tu encuentro (Zero-Knowledge, guardado local)
        </span>
      </div>

      {/* Grid de 4 Opciones Tácticas con Lente Líquida (2 cols en mobile, 4 en desktop) */}
      <GlassEffectContainer
        namespace="substance-atmosphere"
        spacing={8}
        className="w-full grid grid-cols-2 md:grid-cols-4 gap-2"
      >
        {(Object.keys(SUBSTANCE_ATMOSPHERE_CATALOG) as SubstanceAtmosphere[]).map((key) => {
          const item = SUBSTANCE_ATMOSPHERE_CATALOG[key];
          const isSelected = mySubstanceAtmosphere === key;

          return (
            <StealthCard
              key={key}
              as="button"
              tone={isSelected ? "violet" : "glass"}
              padding="sm"
              radius="md"
              elevated={isSelected}
              onClick={() => handleSelect(key)}
              className="relative text-left flex flex-col justify-between min-h-[82px]"
            >
              {isSelected && (
                <motion.span
                  layoutId="substance-atmosphere-active-lens"
                  transition={VESSEL_TOKENS.motion.lensLiquidSpring}
                  className={`absolute inset-0 rounded-[14px] ${VESSEL_TOKENS.materials.lensViolet} pointer-events-none`}
                />
              )}
              <div className="relative z-10 flex items-start justify-between mb-1.5 w-full">
                <span className="text-lg leading-none">{item.icon}</span>
                {isSelected && (
                  <div className="w-4 h-4 rounded-full bg-electricViolet text-white flex items-center justify-center shadow-xs">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
              </div>

              <div className="relative z-10 w-full">
                <span className="text-xs font-bold block leading-tight text-glass-primary">
                  {item.title[langKey]}
                </span>
                <span className="text-[9.5px] text-glass-muted block line-clamp-1 mt-0.5">
                  {item.subtitle[langKey]}
                </span>
              </div>
            </StealthCard>
          );
        })}
      </GlassEffectContainer>
    </div>
  );
};
