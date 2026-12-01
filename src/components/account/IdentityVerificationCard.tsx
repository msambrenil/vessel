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
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useAuth, useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/translations";
import {
  AlertBanner,
  BrutalistButton,
  InfoMetricTile,
  SectionHeroHeader,
  StealthCard,
} from "@/components/ui";

export const IdentityVerificationCard: React.FC = () => {
  const router = useRouter();
  const { myProfile, openLivenessModal } = useAuth();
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
      radius="lg"
      elevated={false}
      testId="identity-verification-card"
      className="space-y-4 select-none"
    >
      <SectionHeroHeader
        compact
        variant={isVerified ? "mint" : "blood"}
        icon={
          isVerified ? (
            <ShieldCheck className="w-5 h-5" />
          ) : (
            <ShieldAlert className="w-5 h-5" />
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
        tag={
          isVerified
            ? pickLang(language, "Verificado", "Verified", "Verificado")
            : pickLang(language, "Pendiente", "Unverified", "Pendente")
        }
      />

      {isVerified ? (
        <div className="space-y-3">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <BrutalistButton
              variant="primary"
              size="default"
              onClick={() => openLivenessModal()}
              className="w-full min-h-[44px]"
              title={pickLang(
                language,
                "Prueba de vida biométrica 3D",
                "3D biometric liveness check",
                "Prova de vida biométrica 3D"
              )}
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{livenessLabel}</span>
            </BrutalistButton>

            <BrutalistButton
              variant="secondary"
              size="default"
              onClick={handleOpenIdentityVerify}
              className="w-full min-h-[44px]"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Re-verificar",
                  "Re-verify",
                  "Revalidar"
                )}
              </span>
            </BrutalistButton>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <AlertBanner
            tone="danger"
            icon={<ShieldAlert className="w-4 h-4" />}
            title={pickLang(
              language,
              "Verificación de identidad requerida",
              "Identity verification required",
              "Verificação de identidade necessária"
            )}
            description={pickLang(
              language,
              "Para evitar perfiles falsos y bots, VESSEL valida que sos una persona real. Podés mantener tu foto difuminada en Modo Niebla y conservar el sello verificado.",
              "To prevent fake accounts and bots, VESSEL verifies real people while letting you keep your photo blurred in Fog Mode.",
              "Para evitar perfis falsos, o VESSEL valida que você é uma pessoa real. Você pode manter sua foto desfocada no Modo Névoa com selo verificado."
            )}
          />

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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                  "Verificar con DNI",
                  "Verify with ID",
                  "Verificar com Documento"
                )}
              </span>
            </BrutalistButton>

            <BrutalistButton
              variant="primary"
              size="default"
              onClick={() => openLivenessModal()}
              className="w-full min-h-[44px]"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Prueba facial 3D",
                  "3D face check",
                  "Checagem facial 3D"
                )}
              </span>
            </BrutalistButton>
          </div>
        </div>
      )}
    </StealthCard>
  );
};
