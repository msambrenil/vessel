"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  Battery,
  BatteryCharging,
  EyeOff,
  Layers,
  Lock,
  MapPin,
  Plane,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { GeoPrivacyLevel } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import { formatTripDateRange } from "@/lib/geo/argentinaDestinations";
import {
  ActionLinkTile,
  AlertBanner,
  BrutalistSwitch,
  DisclosurePanel,
  InfoMetricTile,
  SectionHeroHeader,
  SelectableOptionCard,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

export const LocationPrivacySection: React.FC = () => {
  const router = useRouter();
  const { language, featureFlags } = useSettings();
  const travelModeEnabled = featureFlags?.travelModeEnabled !== false;
  const {
    geoPrivacyLevel,
    setGeoPrivacyLevel,
    batteryEngineState,
    manualEcoSaver,
    toggleEcoSaverMode,
    myGeohashCell,
    travelMode,
  } = useLogistics();

  const privacyOptions: {
    id: GeoPrivacyLevel;
    title: string;
    description: string;
    badge: string;
    badgeVariant: "emerald" | "violet" | "neutral";
    icon: React.ReactNode;
  }[] = [
    {
      id: "exact_discretized",
      title: pickLang(
        language,
        "Distancia aproximada por rangos",
        "Approximate range distance",
        "Distância aproximada por faixas"
      ),
      description: pickLang(
        language,
        "Tus coordenadas exactas nunca se comparten. Tu distancia se redondea en rangos seguros (<50 m, ~150 m, ~300 m, ~1 km) para evitar triangulación.",
        "Your exact coordinates are never shared. Distance is rounded into safe ranges to prevent triangulation.",
        "Suas coordenadas exatas nunca são compartilhadas. A distância é arredondada em faixas seguras para evitar triangulação."
      ),
      badge: pickLang(language, "Recomendado", "Recommended", "Recomendado"),
      badgeVariant: "emerald",
      icon: <MapPin className="w-4 h-4" />,
    },
    {
      id: "geohash_cell_150m",
      title: pickLang(
        language,
        "Por zona o manzana (~150 m)",
        "Neighborhood block (~150 m)",
        "Por quarteirão (~150 m)"
      ),
      description: pickLang(
        language,
        "Oculta los metros específicos y solo muestra si estás dentro de la misma zona o manzana.",
        "Hides exact meters and only shows whether you are in the same 150 m block.",
        "Oculta os metros exatos e mostra apenas se você está na mesma região aproximada."
      ),
      badge: pickLang(
        language,
        "Alta privacidad",
        "High privacy",
        "Alta privacidade"
      ),
      badgeVariant: "violet",
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: "strict_stealth",
      title: pickLang(
        language,
        "Sigilo total de distancia",
        "Total distance stealth",
        "Sigilo total de distância"
      ),
      description: pickLang(
        language,
        "Oculta por completo tu distancia métrica. Aparecés en el radar sin revelar qué tan cerca estás.",
        "Completely hides metric distance while remaining visible on the radar.",
        "Oculta completamente a sua distância em metros, mantendo seu perfil visível no radar."
      ),
      badge: pickLang(
        language,
        "Máxima discreción",
        "Maximum stealth",
        "Máxima discrição"
      ),
      badgeVariant: "neutral",
      icon: <EyeOff className="w-4 h-4" />,
    },
  ];

  const getBatteryModeHumanLabel = (mode: string) => {
    switch (mode) {
      case "foreground_active":
        return {
          title: pickLang(
            language,
            "Uso activo",
            "Active foreground",
            "Uso ativo"
          ),
          frequency: pickLang(
            language,
            "Cada 30 segundos",
            "Every 30 seconds",
            "A cada 30 segundos"
          ),
          accuracy: pickLang(
            language,
            "Alta precisión GPS",
            "High GPS accuracy",
            "Alta precisão GPS"
          ),
          badgeVariant: "violet" as const,
        };
      case "background_coarse":
        return {
          title: pickLang(
            language,
            "Segundo plano",
            "Background",
            "Segundo plano"
          ),
          frequency: pickLang(
            language,
            "Cada 15 minutos",
            "Every 15 minutes",
            "A cada 15 minutos"
          ),
          accuracy: pickLang(
            language,
            "Ahorro de red",
            "Network saver",
            "Economia de rede"
          ),
          badgeVariant: "neutral" as const,
        };
      case "passive_geofence":
        return {
          title: pickLang(
            language,
            "Reposo pasivo",
            "Passive idle",
            "Repouso passivo"
          ),
          frequency: pickLang(
            language,
            "Al cambiar de zona",
            "On zone change",
            "Ao mudar de região"
          ),
          accuracy: pickLang(
            language,
            "Modo pasivo",
            "Passive mode",
            "Modo passivo"
          ),
          badgeVariant: "neutral" as const,
        };
      case "eco_saver":
        return {
          title: pickLang(
            language,
            "Ahorro activo",
            "Eco saver active",
            "Economia ativa"
          ),
          frequency: pickLang(
            language,
            "Cada 5 minutos",
            "Every 5 minutes",
            "A cada 5 minutos"
          ),
          accuracy: pickLang(
            language,
            "Bajo consumo",
            "Low power",
            "Baixo consumo"
          ),
          badgeVariant: "emerald" as const,
        };
      default:
        return {
          title: mode,
          frequency: pickLang(
            language,
            "Automático",
            "Automatic",
            "Automático"
          ),
          accuracy: pickLang(language, "Estándar", "Standard", "Padrão"),
          badgeVariant: "neutral" as const,
        };
    }
  };

  const currentModeInfo = getBatteryModeHumanLabel(batteryEngineState.mode);

  return (
    <div className="space-y-4 text-glass-primary">
      {/* 1. ESCUDO DE PRIVACIDAD DE UBICACIÓN & ANTI-TRIANGULACIÓN */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        testId="privacy-location-card"
        className="space-y-4"
      >
        <SectionHeroHeader
          compact
          variant="violet"
          icon={<ShieldCheck className="w-5 h-5" />}
          title={pickLang(
            language,
            "Privacidad de ubicación",
            "Location privacy",
            "Privacidade de localização"
          )}
          tag={pickLang(language, "Protegido", "Protected", "Protegido")}
          subtitle={pickLang(
            language,
            "Tu dirección real nunca se comparte ni se revela",
            "Your real address is never shared or exposed",
            "Seu endereço real nunca é compartilhado nem exibido"
          )}
        />

        <AlertBanner
          tone="info"
          compact
          icon={<Lock className="w-4 h-4" />}
          description={pickLang(
            language,
            "Tus coordenadas exactas nunca salen de tu dispositivo. Elegí con qué detalle ven tu distancia en el radar.",
            "Your exact coordinates never leave your device. Choose how precisely others see your distance.",
            "Suas coordenadas exatas nunca saem do aparelho. Escolha como outros veem sua distância no radar."
          )}
        />

        <div
          role="radiogroup"
          aria-label={pickLang(
            language,
            "Nivel de privacidad de ubicación",
            "Location privacy level",
            "Nível de privacidade de localização"
          )}
          className="space-y-2.5"
        >
          {privacyOptions.map((opt) => (
            <SelectableOptionCard
              key={opt.id}
              selected={geoPrivacyLevel === opt.id}
              onSelect={() => setGeoPrivacyLevel(opt.id)}
              icon={opt.icon}
              title={opt.title}
              description={opt.description}
              badge={
                <TacticalBadge variant={opt.badgeVariant} size="xs">
                  {opt.badge}
                </TacticalBadge>
              }
              testId={`privacy-option-${opt.id}`}
            />
          ))}
        </div>
      </StealthCard>

      {/* 2. HERRAMIENTAS DE UBICACIÓN, MODO VIAJERO & BATERÍA */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        testId="privacy-tools-card"
        className="space-y-3"
      >
        {travelModeEnabled && (
          <ActionLinkTile
            tone="violet"
            testId="privacy-travel-mode-tile"
            icon={<Plane className="w-4 h-4" />}
            title={pickLang(
              language,
              "Modo Viajero (Exploración Argentina)",
              "Travel Mode (Zone Explorer)",
              "Modo Viajante (Exploração)"
            )}
            subtitle={
              travelMode.isActive
                ? `${pickLang(language, "Activo", "Active", "Ativo")}: ${travelMode.cityName}${
                    formatTripDateRange(travelMode.arrivalDate, travelMode.departureDate, language)
                      ? ` · ${formatTripDateRange(travelMode.arrivalDate, travelMode.departureDate, language)}`
                      : ""
                  }`
                : pickLang(
                    language,
                    "Explorar ciudades y barrios antes de moverte",
                    "Explore cities and zones before arriving",
                    "Explorar cidades e bairros antes de ir"
                  )
            }
            badge={
              travelMode.isActive ? (
                <TacticalBadge variant="emerald" size="xs">
                  {pickLang(language, "Activo", "Active", "Ativo")}
                </TacticalBadge>
              ) : undefined
            }
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/radar/travel");
              });
            }}
          />
        )}

        <DisclosurePanel
          tone="neutral"
          testId="privacy-battery-disclosure"
          icon={
            batteryEngineState.isCharging ? (
              <BatteryCharging
                className="w-4 h-4 text-[var(--vessel-sage-ink)]"
                aria-hidden="true"
              />
            ) : (
              <Battery
                className="w-4 h-4 text-[var(--vessel-sage-ink)]"
                aria-hidden="true"
              />
            )
          }
          summary={pickLang(
            language,
            "GPS, ahorro de batería y zona cifrada",
            "GPS, battery saver & encrypted zone",
            "GPS, economia de bateria e região cifrada"
          )}
          badge={
            <TacticalBadge
              variant={manualEcoSaver ? "emerald" : currentModeInfo.badgeVariant}
              size="xs"
              suppressHydrationWarning
            >
              {batteryEngineState.level}%
            </TacticalBadge>
          }
        >
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <InfoMetricTile
                icon={<Zap className="w-4 h-4" />}
                label={pickLang(
                  language,
                  "Frecuencia de actualización",
                  "Update frequency",
                  "Frequência de atualização"
                )}
                value={currentModeInfo.frequency}
                sublabel={currentModeInfo.title}
                tone="violet"
              />

              <InfoMetricTile
                icon={<ShieldCheck className="w-4 h-4" />}
                label={pickLang(
                  language,
                  "Precisión del sensor",
                  "Sensor accuracy",
                  "Precisão do sensor"
                )}
                value={currentModeInfo.accuracy}
                sublabel={
                  batteryEngineState.isCharging
                    ? pickLang(
                        language,
                        "Conectado a corriente",
                        "Charging",
                        "Carregando"
                      )
                    : undefined
                }
                tone="emerald"
              />
            </div>

            <StealthCard tone="deep" padding="sm" radius="md" elevated={false}>
              <BrutalistSwitch
                checked={manualEcoSaver}
                onChange={() => toggleEcoSaverMode()}
                variant="emerald"
                label={pickLang(
                  language,
                  "Forzar modo ahorro de energía",
                  "Force Eco-Saver mode",
                  "Forçar economia de energia"
                )}
                description={pickLang(
                  language,
                  "Espacia las lecturas de GPS a 5 minutos para cuidar la batería.",
                  "Reduces GPS polling to 5 minutes to preserve battery life.",
                  "Espaça as leituras de GPS para 5 minutos para economizar bateria."
                )}
                aria-label={pickLang(
                  language,
                  "Conmutar Modo Ahorro Eco-Saver",
                  "Toggle Eco-Saver mode",
                  "Alternar modo de economia de bateria"
                )}
              />
            </StealthCard>

            <InfoMetricTile
              icon={<Layers className="w-4 h-4" />}
              label={pickLang(
                language,
                "Zona de conexión cifrada",
                "Encrypted connection cell",
                "Célula de conexão criptografada"
              )}
              value={myGeohashCell.hash}
              sublabel={pickLang(
                language,
                "Permite encontrar perfiles cercanos sin guardar coordenadas exactas",
                "Matches nearby profiles without storing exact coordinates",
                "Encontra perfis próximos sem salvar suas coordenadas exatas"
              )}
              tone="violet"
            />
          </div>
        </DisclosurePanel>
      </StealthCard>
    </div>
  );
};
