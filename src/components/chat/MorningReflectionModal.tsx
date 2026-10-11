"use client";

import React, { useState } from "react";
import { useCircle, useAuth, useRadarMatrix } from "@/context/VesselContext";
import { MorningReflectionChoice } from "@/types/vessel";
import { BrutalistModal } from "@/components/ui/BrutalistModal";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { TacticalAvatar } from "@/components/ui/TacticalAvatar";
import {
  Sparkles,
  Flame,
  Users,
  Moon,
  ShieldCheck,
  CheckCircle2,
  HeartHandshake,
} from "lucide-react";

export const MorningReflectionModal: React.FC = () => {
  const {
    isMorningModalOpen,
    activeReflectionPact,
    closeMorningModal,
    submitReflection,
  } = useCircle();

  const { currentUserUid } = useAuth();
  const { getProfileById } = useRadarMatrix();
  const currentUserId = currentUserUid || "my_profile_user";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<"matched" | "silent_purged" | "pending" | null>(null);

  if (!isMorningModalOpen || !activeReflectionPact) return null;

  // Determinar cuál es la otra parte en el pacto
  const isPartyA = activeReflectionPact.partyA?.userId === currentUserId;
  const partner = isPartyA ? activeReflectionPact.partyB : activeReflectionPact.partyA;
  const partnerId = partner?.userId || "unknown_partner";
  const partnerProfile = getProfileById?.(partnerId);
  const partnerCodename = partnerProfile?.codename || "Compañero";

  const handleSelectChoice = async (choice: MorningReflectionChoice) => {
    setIsSubmitting(true);
    try {
      // Simulación de respuesta de la contraparte si no existe aún (para fluidez en dev/test: match mutuo si elijo repeat o friendship)
      const simulatedPartnerChoice: MorningReflectionChoice =
        choice === "perfect_as_is" ? "perfect_as_is" : choice;

      const result = await submitReflection(
        activeReflectionPact.id,
        partnerId,
        choice,
        {
          partnerCodename,
          simulatedPartnerChoice,
        }
      );

      setOutcome(result);
      setTimeout(() => {
        setIsSubmitting(false);
        setOutcome(null);
      }, 1800);
    } catch {
      setIsSubmitting(false);
      closeMorningModal();
    }
  };

  return (
    <BrutalistModal
      isOpen={isMorningModalOpen}
      onClose={closeMorningModal}
      maxWidth="md"
      title="DIÁLOGO CONFIDENCIAL"
      subtitle="El pacto concluyó anoche. Tu respuesta es 100% privada."
      icon={<Sparkles className="w-5 h-5 text-electricViolet-glow" />}
    >
      <div className="p-4 sm:p-6 space-y-6">
        {outcome ? (
          <div className="py-8 text-center space-y-4 animate-fade-in">
            {outcome === "matched" ? (
              <>
                <div className="w-16 h-16 mx-auto rounded-full bg-mintNeon/10 border border-mintNeon/30 flex items-center justify-center text-mintNeon shadow-[0_0_25px_rgba(0,255,163,0.2)]">
                  <HeartHandshake className="w-8 h-8" />
                </div>
                <h3 className="font-mono text-xl font-black uppercase tracking-wider text-obsidian-light">
                  ¡HILO CONSERVADO EN TU CÍRCULO!
                </h3>
                <p className="text-sm text-obsidian-muted max-w-xs mx-auto">
                  Ambos coincidieron en mantenerse conectados. El contacto y su chat ahora son permanentes.
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto rounded-full bg-obsidian-elevated border border-obsidian-border flex items-center justify-center text-obsidian-muted">
                  <Moon className="w-8 h-8" />
                </div>
                <h3 className="font-mono text-xl font-black uppercase tracking-wider text-obsidian-light">
                  DESVANECIMIENTO SILENCIOSO
                </h3>
                <p className="text-sm text-obsidian-muted max-w-xs mx-auto">
                  El hilo se cerró con discreción y respeto mutuo. Sin avisos de rechazo.
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Header del Compañero */}
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-obsidian-surface border border-obsidian-border">
              <TacticalAvatar
                alt={partnerCodename}
                codename={partnerCodename}
                size="default"
                borderVariant="neutral"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-base text-obsidian-light tracking-wide truncate">
                    {partnerCodename}
                  </span>
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-electricViolet/10 text-electricViolet-glow border border-electricViolet/30">
                    Encuentro Concluido
                  </span>
                </div>
                <p className="text-xs text-obsidian-muted truncate mt-0.5">
                  ¿Querés conservar este Hilo de conversación?
                </p>
              </div>
            </div>

            {/* Opciones de Elección Confidencial */}
            <div className="space-y-3">
              {/* Opción 1: Repetir */}
              <button
                type="button"
                onClick={() => handleSelectChoice("repeat")}
                disabled={isSubmitting}
                className="w-full text-left p-4 rounded-xl border border-obsidian-border bg-obsidian-surface hover:border-amberPulse hover:bg-amberPulse/5 transition-all group active:scale-[0.99] touch-manipulation min-h-[56px] focus:outline-none focus:ring-1 focus:ring-amberPulse"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-amberPulse/10 border border-amberPulse/30 flex items-center justify-center text-amberPulse shrink-0 group-hover:scale-105 transition-transform">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-sm uppercase tracking-wider text-obsidian-light group-hover:text-amberPulse transition-colors">
                        Repetir (Hubo fuego)
                      </span>
                      <span className="text-[10px] font-mono text-amberPulse/80 uppercase">
                        Química 🔥
                      </span>
                    </div>
                    <p className="text-xs text-obsidian-muted mt-1 leading-relaxed">
                      Me gustaría volver a verlo. Si ambos eligen repetir, se agrega como conexión favorita a tu Círculo.
                    </p>
                  </div>
                </div>
              </button>

              {/* Opción 2: Amistad */}
              <button
                type="button"
                onClick={() => handleSelectChoice("friendship")}
                disabled={isSubmitting}
                className="w-full text-left p-4 rounded-xl border border-obsidian-border bg-obsidian-surface hover:border-electricViolet hover:bg-electricViolet/5 transition-all group active:scale-[0.99] touch-manipulation min-h-[56px] focus:outline-none focus:ring-1 focus:ring-electricViolet"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-electricViolet/10 border border-electricViolet/30 flex items-center justify-center text-electricViolet-glow shrink-0 group-hover:scale-105 transition-transform">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-sm uppercase tracking-wider text-obsidian-light group-hover:text-electricViolet-glow transition-colors">
                        Amistad / Seguir en contacto
                      </span>
                      <span className="text-[10px] font-mono text-electricViolet-glow uppercase">
                        Vínculo 🤝
                      </span>
                    </div>
                    <p className="text-xs text-obsidian-muted mt-1 leading-relaxed">
                      Buena onda para charlar, salir o planes casuales. Se suma a tu Círculo como amigo permanente.
                    </p>
                  </div>
                </div>
              </button>

              {/* Opción 3: Fue perfecto así */}
              <button
                type="button"
                onClick={() => handleSelectChoice("perfect_as_is")}
                disabled={isSubmitting}
                className="w-full text-left p-4 rounded-xl border border-obsidian-border bg-obsidian-surface hover:border-obsidian-light/30 hover:bg-obsidian-elevated transition-all group active:scale-[0.99] touch-manipulation min-h-[56px] focus:outline-none focus:ring-1 focus:ring-obsidian-border"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-obsidian-elevated border border-obsidian-border flex items-center justify-center text-obsidian-muted shrink-0 group-hover:scale-105 transition-transform">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm uppercase tracking-wider text-obsidian-muted group-hover:text-obsidian-light transition-colors">
                        Fue perfecto así
                      </span>
                      <span className="text-[10px] font-mono text-obsidian-muted uppercase">
                        Sin drama 🌙
                      </span>
                    </div>
                    <p className="text-xs text-obsidian-muted mt-1 leading-relaxed">
                      Quedó como una linda noche de encuentro. El hilo se desvanece en silencio sin emitir avisos de rechazo.
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Aviso de Privacidad y Doble Ceguera */}
            <div className="flex items-center gap-2 p-3 rounded-lg bg-obsidian-elevated/40 border border-obsidian-border/50 text-[11px] text-obsidian-muted font-mono">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Protocolo Anti-Fricción: Si uno de los dos no confirma, nadie es notificado. Cero exposición.
              </span>
            </div>
          </>
        )}
      </div>
    </BrutalistModal>
  );
};
