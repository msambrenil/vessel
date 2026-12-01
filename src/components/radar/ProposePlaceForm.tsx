"use client";

import React, { useState } from "react";
import { Plus, X, ChevronLeft, MapPin, ShieldAlert, Sparkles } from "lucide-react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistSelect,
  BrutalistTextarea,
} from "@/components/ui";
import { HotspotCategory } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/translations";

interface ProposePlaceFormProps {
  embedded?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ProposePlaceForm: React.FC<ProposePlaceFormProps> = ({
  embedded = false,
  onClose,
  onSuccess,
}) => {
  const { proposeHotspot } = useLogistics();
  const { language } = useSettings();

  const [proposeName, setProposeName] = useState("");
  const [proposeCategory, setProposeCategory] = useState<HotspotCategory>("cruising_area");
  const [proposeAddress, setProposeAddress] = useState("");
  const [proposeDescription, setProposeDescription] = useState("");
  const [proposeDiscretion, setProposeDiscretion] = useState<"high" | "medium" | "low">("high");
  const [proposeBestHours, setProposeBestHours] = useState("");
  const [proposeError, setProposeError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleProposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposeName.trim()) {
      setProposeError(
        pickLang(language, "El nombre del lugar es obligatorio.", "Place name is required.", "O nome do local é obrigatório.")
      );
      return;
    }
    if (!proposeAddress.trim()) {
      setProposeError(
        pickLang(language, "La dirección o zona aproximada es obligatoria.", "Address or zone is required.", "O endereço ou região aproximada é obrigatório.")
      );
      return;
    }

    try {
      setIsSubmitting(true);
      await proposeHotspot({
        name: proposeName.trim(),
        category: proposeCategory,
        address: proposeAddress.trim(),
        description: proposeDescription.trim(),
        discretionLevel: proposeDiscretion,
        bestHours: proposeBestHours.trim() || undefined,
      });

      setProposeName("");
      setProposeAddress("");
      setProposeDescription("");
      setProposeBestHours("");
      setProposeError("");
      if (onSuccess) onSuccess();
      onClose();
    } catch {
      setProposeError(
        pickLang(language, "Error al enviar propuesta.", "Error submitting proposal.", "Erro ao enviar sugestão.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = pickLang(language, "Proponer Nuevo Punto Táctico", "Propose Tactical Hotspot", "Sugerir Novo Ponto Tático");

  const formFields = (
    <form onSubmit={handleProposeSubmit} className="space-y-4 font-sans text-xs">
      {proposeError && (
        <div className="p-3 rounded-xl bg-bloodNeon/20 border border-bloodNeon/50 text-bloodNeon text-xs font-mono flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{proposeError}</span>
        </div>
      )}

      {/* Fila 1: Nombre del Espacio */}
      <div>
        <BrutalistInput
          label={pickLang(language, "Nombre del Punto / Espacio *", "Spot / Venue Name *", "Nome do Ponto / Local *")}
          required
          placeholder={pickLang(
            language,
            "Ej. Bosques de Palermo Cruising, Sauna Dédalo...",
            "E.g. Central Park Cruising, Club X...",
            "Ex: Parque Ibirapuera Cruising, Sauna X..."
          )}
          value={proposeName}
          onChange={(e) => setProposeName(e.target.value)}
        />
      </div>

      {/* Fila 2: Categoría + Discreción (2 columnas en tablet/desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <BrutalistSelect
          label={pickLang(language, "Categoría *", "Category *", "Categoria *")}
          value={proposeCategory}
          onChange={(val) => setProposeCategory(val as HotspotCategory)}
          options={[
            { value: "cruising_area", label: pickLang(language, "Áreas de Cruising", "Cruising Areas", "Áreas de Cruising") },
            { value: "darkroom_club", label: "Darkroom / Club" },
            { value: "sauna", label: "Sauna Gay" },
            { value: "queer_bar", label: "Bar Queer" },
          ]}
        />

        <BrutalistSelect
          label={pickLang(language, "Discreción Requerida", "Discretion Level", "Nível de Discrição")}
          value={proposeDiscretion}
          onChange={(val) => setProposeDiscretion(val as "high" | "medium" | "low")}
          options={[
            { value: "high", label: pickLang(language, "Alta (Zona oculta)", "High (Hidden area)", "Alta (Área reservada)") },
            { value: "medium", label: pickLang(language, "Media (Comercial)", "Medium (Commercial)", "Média (Comercial)") },
            { value: "low", label: pickLang(language, "Baja (Abierto)", "Low (Open space)", "Baixa (Espaço aberto)") },
          ]}
        />
      </div>

      {/* Fila 3: Dirección + Horarios (2 columnas en tablet/desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <BrutalistInput
          label={pickLang(language, "Dirección o Zona Aproximada *", "Address or Area *", "Endereço ou Região Aproximada *")}
          required
          placeholder={pickLang(language, "Ej. Av. Sarmiento & Av. Figueroa Alcorta", "E.g. 5th Ave & 42nd St", "Ex: Av. Paulista & Rua Augusta")}
          value={proposeAddress}
          onChange={(e) => setProposeAddress(e.target.value)}
        />

        <BrutalistInput
          label={pickLang(language, "Mejores Horarios", "Best Hours / Days", "Melhores Horários")}
          placeholder={pickLang(language, "Ej. 23:00 a 04:00 hs, fines de semana", "E.g. 11 PM to 4 AM, weekends", "Ex: 23h às 04h, fins de semana")}
          value={proposeBestHours}
          onChange={(e) => setProposeBestHours(e.target.value)}
        />
      </div>

      {/* Fila 4: Descripción táctica y códigos de acceso */}
      <div>
        <BrutalistTextarea
          label={pickLang(language, "Descripción Táctica & Códigos de Acceso", "Tactical Notes & Access Codes", "Descrição Tática & Dicas de Acesso")}
          rows={3}
          placeholder={pickLang(
            language,
            "Indicaciones para ingresar, poca luz, códigos de contacto, referencias clave...",
            "Access instructions, lighting, contact codes, entry tips...",
            "Como entrar, iluminação, referências do ponto e dicas importantes..."
          )}
          value={proposeDescription}
          onChange={(e) => setProposeDescription(e.target.value)}
        />
      </div>

      {/* Footer de Acciones con targets táctiles confortables */}
      <div className="pt-3 border-t border-glass-rim flex items-center justify-end gap-3">
        <BrutalistButton
          type="button"
          variant="ghost"
          size="compact"
          soundEffect="none"
          onClick={onClose}
          className="!px-5 !py-2.5 !rounded-xl !border-0 text-glass-muted hover:text-glass-primary font-mono text-xs min-h-[44px]"
        >
          {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
        </BrutalistButton>
        <BrutalistButton
          type="submit"
          variant="glass-prominent"
          size="compact"
          soundEffect="pulse"
          disabled={isSubmitting}
          className="!px-6 !py-2.5 !rounded-xl font-mono text-xs font-bold min-h-[44px]"
        >
          {isSubmitting
            ? pickLang(language, "Enviando...", "Submitting...", "Enviando...")
            : pickLang(language, "Enviar a Validación", "Submit for Validation", "Enviar para Validação")}
        </BrutalistButton>
      </div>
    </form>
  );

  // Render para modo embebido (página completa /radar/places/new)
  if (embedded) {
    return (
      <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-glass-canvas text-glass-primary select-none">
        {/* Cabecera superior sticky */}
        <header className="h-12 border-b border-glass-rim liquid-glass-sticky-bar flex items-center justify-between px-3 sm:px-6 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <BrutalistButton
              type="button"
              variant="ghost"
              size="compact-icon"
              onClick={onClose}
              className="!p-2 !min-w-[44px] !min-h-[44px] flex items-center justify-center !rounded-full text-glass-muted hover:text-glass-primary"
              aria-label={pickLang(language, "Volver", "Back", "Voltar")}
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </BrutalistButton>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electricViolet animate-pulse" />
              <h1 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-glass-primary">
                {title}
              </h1>
            </div>
          </div>
        </header>

        {/* Contenido centrado con tarjeta Satin estructurada para Desktop y Mobile */}
        <div className="flex-1 p-3 sm:p-6 lg:p-8 overflow-y-auto overscroll-contain flex flex-col items-center justify-start sm:justify-center">
          <div className="w-full max-w-2xl satin-surface-card border-0 rounded-2xl sm:rounded-3xl p-4 sm:p-7 space-y-5 my-auto">
            {/* Cabecera contextual dentro de la tarjeta */}
            <div className="border-b border-glass-rim pb-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="p-2 rounded-xl bg-electricViolet/15 text-electricViolet-glow shrink-0 mt-0.5">
                  <Plus className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-bold font-sans tracking-[-0.01em] text-glass-primary">
                    {pickLang(language, "Sumar Espacio a la Comunidad", "Add Venue to Community", "Adicionar Local à Comunidade")}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-glass-muted font-sans mt-0.5 leading-relaxed">
                    {pickLang(
                      language,
                      "Aportá un punto de cruising, sauna o espacio nocturno para revisión y georreferenciación.",
                      "Submit a cruising area, sauna, or nightlife hotspot for community geo-validation.",
                      "Sugira uma área de cruising, sauna ou balada para revisão e geolocalização."
                    )}
                  </p>
                </div>
              </div>
            </div>

            {formFields}
          </div>
        </div>
      </div>
    );
  }

  // Render para modo modal emergente
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-scrim-backdrop backdrop-blur-xl animate-in fade-in"
    >
      <div
        className="w-full max-w-2xl liquid-glass-sheet border-0 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4 overflow-y-auto flex flex-col"
        style={{
          maxHeight: "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))",
        }}
      >
        <div className="flex items-center justify-between border-b border-glass-rim pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-electricViolet/15 text-electricViolet-glow">
              <Plus className="w-4 h-4" />
            </span>
            <h3 className="font-bold text-glass-primary font-mono text-sm uppercase tracking-wider">{title}</h3>
          </div>
          <BrutalistButton
            type="button"
            variant="ghost"
            size="compact-icon"
            soundEffect="none"
            onClick={onClose}
            aria-label={pickLang(language, "Cerrar modal de propuesta", "Close proposal modal", "Fechar modal de sugestão")}
            className="!p-1 !rounded-lg text-glass-muted hover:text-glass-primary min-w-[44px] min-h-[44px]"
          >
            <X className="w-4 h-4" />
          </BrutalistButton>
        </div>
        <div className="flex-1 overflow-y-auto pr-0.5">
          {formFields}
        </div>
      </div>
    </div>
  );
};
