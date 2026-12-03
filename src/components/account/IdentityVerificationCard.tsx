"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  Camera,
  Check,
  Crown,
  EyeOff,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useAuth, useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  BrutalistButton,
  InfoMetricTile,
  SectionBlockHeader,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

export const IdentityVerificationCard: React.FC = () => {
  const router = useRouter();
  const { myProfile } = useAuth();
  const { language, t } = useSettings();

  const handleOpenIdentityVerify = () => {
    audioEngine.playPulse();
    safeStartViewTransition(() => {
      router.push("/account/verify");
    });
  };

  const verification = myProfile.verification;
  const isVerified = Boolean(verification?.isVerified);
  const livenessLabel =
    t?.account?.livenessMethod ||
    pickLang(
      language,
      "Biometría Facial 3D",
      "3D Face Liveness",
      "Biometria Facial 3D"
    );
  const zkCertLabel =
    t?.account?.zkCertLabel ||
    pickLang(
      language,
      "Certificado criptográfico",
      "Cryptographic certificate",
      "Certificado criptográfico"
    );

  const validationMethodLabel =
    verification?.method === "biometric_liveness"
      ? livenessLabel
      : verification?.method === "oauth_google"
      ? "Google OAuth"
      : pickLang(
          language,
          "Documento ID criptográfico",
          "Cryptographic ID document",
          "Documento ID criptográfico"
        );

  return (
    <StealthCard
      tone="card"
      padding="md"
      radius="xl"
      elevated={false}
      testId="identity-verification-card"
      className="space-y-4 select-none h-full"
    >
      <SectionBlockHeader
        tone={isVerified ? "emerald" : "blood"}
        icon={
          isVerified ? (
            <ShieldCheck className="w-4.5 h-4.5" />
          ) : (
            <ShieldAlert className="w-4.5 h-4.5" />
          )
        }
        title={pickLang(
          language,
          "Identidad digital y verificación",
          "Digital identity & verification",
          "Identidade digital e verificação"
        )}
        subtitle={pickLang(
          language,
          "Protección anti-bot y privacidad facial",
          "Anti-bot protection and facial privacy",
          "Proteção contra fakes e privacidade facial"
        )}
        badge={
          <TacticalBadge variant={isVerified ? "emerald" : "blood"} size="xs">
            {isVerified
              ? pickLang(language, "Verificado", "Verified", "Verificado")
              : pickLang(language, "Pendiente", "Unverified", "Pendente")}
          </TacticalBadge>
        }
      />

      {isVerified ? (
        <div className="space-y-3 border-t border-glass-rim/25 pt-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <InfoMetricTile
              icon={<Check className="w-4 h-4" />}
              label={pickLang(
                language,
                "Autenticidad",
                "Authenticity",
                "Autenticidade"
              )}
              value={pickLang(
                language,
                "Humano real verificado",
                "Verified real person",
                "Pessoa real verificada"
              )}
              tone="emerald"
            />

            <InfoMetricTile
              icon={<ShieldCheck className="w-4 h-4" />}
              label={pickLang(language, "Validación", "Method", "Método")}
              value={validationMethodLabel}
              tone="violet"
            />

            <InfoMetricTile
              icon={
                myProfile.isFogMode ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Camera className="w-4 h-4" />
                )
              }
              label={pickLang(
                language,
                "Privacidad facial",
                "Facial privacy",
                "Privacidade facial"
              )}
              value={
                myProfile.isFogMode
                  ? pickLang(
                      language,
                      "Modo Niebla (difuminada)",
                      "Fog Mode (blurred)",
                      "Modo Névoa (desfocada)"
                    )
                  : pickLang(
                      language,
                      "Foto real nítida",
                      "Clear real photo",
                      "Foto real nítida"
                    )
              }
              tone={myProfile.isFogMode ? "violet" : "default"}
            />
          </div>

          {verification?.certificateHash && (
            <InfoMetricTile
              icon={<KeyRound className="w-4 h-4" />}
              label={zkCertLabel}
              value={verification.certificateHash}
              tone="default"
            />
          )}

          <BrutalistButton
            variant="secondary"
            size="default"
            onClick={handleOpenIdentityVerify}
            className="w-full min-h-[44px]"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>
              {pickLang(
                language,
                "Re-verificar identidad",
                "Re-verify identity",
                "Revalidar identidade"
              )}
            </span>
          </BrutalistButton>
        </div>
      ) : (
        <div className="space-y-3 border-t border-glass-rim/25 pt-3.5">
          <div className="flex items-start gap-2.5 rounded-xl bg-bloodNeon/10 px-3.5 py-2.5 text-xs font-sans text-glass-primary leading-relaxed">
            <ShieldAlert
              className="w-4 h-4 text-[var(--vessel-crimson-ink)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-glass-secondary">
              <strong className="text-glass-primary">
                {pickLang(
                  language,
                  "Verificación pendiente: ",
                  "Verification required: ",
                  "Verificação pendente: "
                )}
              </strong>
              {pickLang(
                language,
                "Validamos que sos una persona real para evitar bots. Podés mantener tu foto difuminada en Modo Niebla y conservar el sello.",
                "We verify real people to prevent bots while letting you keep your photo blurred in Fog Mode.",
                "Validamos que você é uma pessoa real. Você pode manter sua foto desfocada no Modo Névoa com selo verificado."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <InfoMetricTile
              icon={<Crown className="w-4 h-4" />}
              label="Radar VIP"
              value={pickLang(
                language,
                "Prioridad en grilla",
                "Priority visibility",
                "Destaque na grade"
              )}
              tone="emerald"
            />
            <InfoMetricTile
              icon={<Zap className="w-4 h-4" />}
              label="+20 Karma"
              value={pickLang(
                language,
                "Impulso en Score de respeto",
                "Respect Score boost",
                "Bônus no Score de respeito"
              )}
              tone="violet"
            />
            <InfoMetricTile
              icon={<ShieldCheck className="w-4 h-4" />}
              label={pickLang(language, "Escudo", "Shield", "Escudo")}
              value={pickLang(
                language,
                "Filtrá cuentas no verificadas",
                "Filter unverified accounts",
                "Filtre contas não verificadas"
              )}
              tone="amber"
            />
            <InfoMetricTile
              icon={<Lock className="w-4 h-4" />}
              label={pickLang(language, "Privacidad", "Privacy", "Privacidade")}
              value="Zero-Knowledge local"
              tone="default"
            />
          </div>

          <BrutalistButton
            variant="mint"
            size="default"
            onClick={handleOpenIdentityVerify}
            className="w-full min-h-[44px]"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>
              {pickLang(
                language,
                "Verificar identidad",
                "Verify identity",
                "Verificar identidade"
              )}
            </span>
          </BrutalistButton>
        </div>
      )}
    </StealthCard>
  );
};
