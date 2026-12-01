"use client";

import React from "react";
import { LocationPrivacySection } from "../LocationPrivacySection";
import { BoundariesListCard } from "../BoundariesListCard";

export const BoundariesTab: React.FC = () => {
  return (
    <div className="space-y-4 animate-fade-in select-none">
      {/* 1. SECCIÓN DE PRIVACIDAD DE UBICACIÓN, ANTI-TRIANGULACIÓN Y BATERÍA */}
      <LocationPrivacySection />

      {/* 2. SECCIÓN DE LÍMITES Y DESPEDIDA SIN DRAMA */}
      <BoundariesListCard />
    </div>
  );
};
