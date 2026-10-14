"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, MapPin, Users, Clock } from "lucide-react";
import { SpontaneousPlanType } from "@/types/vessel";
import { useNocheViva } from "@/context/domains/NocheVivaContext";
import { useSettings } from "@/context/domains/SettingsContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export const PlanCreatorSheet: React.FC = () => {
  const { isPlanCreatorOpen, closePlanCreator, createPlan } = useNocheViva();
  const { language } = useSettings();

  const [type, setType] = useState<SpontaneousPlanType>("previa");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [zoneNeighborhood, setZoneNeighborhood] = useState("Palermo Soho");
  const [capacity, setCapacity] = useState(4);
  const [durationHours, setDurationHours] = useState(4);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isPlanCreatorOpen) return null;

  const planTypes: { id: SpontaneousPlanType; label: string; icon: string }[] = [
    { id: "previa", label: "Previa", icon: "🍸" },
    { id: "boliche", label: "Boliche", icon: "⚡" },
    { id: "after", label: "After", icon: "🌙" },
    { id: "cruising", label: "Cruising", icon: "🌑" },
    { id: "chill", label: "Chill", icon: "🛋️" },
    { id: "sport", label: "Deporte", icon: "⚽" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await createPlan({
        type,
        title,
        description,
        zoneNeighborhood,
        capacity,
        durationHours,
      });
      setTitle("");
      setDescription("");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      <div
        data-testid="plan-creator-sheet"
        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md overflow-hidden overscroll-none"
      >
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: "spring", damping: 25, stiffness: 280 }}
          className="relative w-full max-w-lg bg-obsidian-surface border border-electricViolet/40 sm:rounded-3xl rounded-t-3xl shadow-[0_0_50px_rgba(139,92,246,0.25)] flex flex-col max-h-[88dvh] sm:max-h-[90dvh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-gradient-to-r from-purple-950/40 via-obsidian-deep to-obsidian-surface shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-lg">⚡</span>
              <div>
                <h3 className="font-mono text-sm font-black uppercase text-white tracking-wider">
                  PUBLICAR PLAN TÁCTICO
                </h3>
                <p className="text-[11px] text-neutral-400 font-sans">
                  Punto de encuentro espontáneo generado por vos
                </p>
              </div>
            </div>

            <button
              onClick={closePlanCreator}
              aria-label="Cerrar creador de plan"
              className="w-8 h-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Formulario Scrollable */}
          <form onSubmit={handleSubmit} className="p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] space-y-4 overflow-y-auto custom-scrollbar flex-1 text-xs">
            {/* Tipo de Plan */}
            <div>
              <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-2">
                Tipo de Plan:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {planTypes.map((pt) => {
                  const isSelected = type === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSubBass(50, 0.1);
                        setType(pt.id);
                      }}
                      className={`p-2 rounded-xl border font-mono text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-electricViolet/25 border-electricViolet text-electricViolet-glow shadow-sm"
                          : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                      }`}
                    >
                      <span>{pt.icon}</span>
                      <span>{pt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Título */}
            <div>
              <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                Título del Plan:
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Previa con gin & música antes de ir a Crobar"
                required
                maxLength={70}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-electricViolet"
              />
            </div>

            {/* Descripción */}
            <div>
              <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                Detalles / Qué onda:
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explicá el clima del plan, requisitos de sintonía, si hay terraza o consumición."
                rows={3}
                maxLength={200}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white font-sans text-xs focus:outline-none focus:border-electricViolet resize-none"
              />
            </div>

            {/* Barrio y Cupos */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-electricViolet" />
                  <span>Barrio / Zona:</span>
                </label>
                <select
                  value={zoneNeighborhood}
                  onChange={(e) => setZoneNeighborhood(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-white font-mono text-xs focus:outline-none focus:border-electricViolet"
                >
                  <option value="Palermo Soho">Palermo Soho</option>
                  <option value="San Telmo">San Telmo</option>
                  <option value="Recoleta">Recoleta</option>
                  <option value="Chacarita">Chacarita</option>
                  <option value="Almagro">Almagro</option>
                  <option value="Saavedra / Núñez">Saavedra / Núñez</option>
                  <option value="Río Cuarto Centro">Río Cuarto Centro</option>
                </select>
              </div>

              <div>
                <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-1 flex items-center gap-1">
                  <Users className="w-3 h-3 text-emerald-400" />
                  <span>Cupos ({capacity}):</span>
                </label>
                <select
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-white font-mono text-xs focus:outline-none focus:border-electricViolet"
                >
                  <option value={2}>2 personas</option>
                  <option value={4}>4 personas</option>
                  <option value={6}>6 personas</option>
                  <option value={8}>8 personas</option>
                  <option value={10}>10 personas</option>
                </select>
              </div>
            </div>

            {/* Duración */}
            <div>
              <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" />
                <span>Expira en:</span>
              </label>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-white font-mono text-xs focus:outline-none focus:border-electricViolet"
              >
                <option value={2}>2 horas</option>
                <option value={4}>4 horas</option>
                <option value={6}>6 horas</option>
              </select>
            </div>

            {/* Botón de Envío */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting || !title.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-electricViolet to-purple-600 text-white font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.35)] hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSubmitting ? "Publicando..." : "Publicar Plan Ahora"}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
