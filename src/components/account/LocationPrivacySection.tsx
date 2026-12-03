"use client";

import React from "react";
import {
  Battery,
  BatteryCharging,
  EyeOff,
  Layers,
  Lock,
  MapPin,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import { GeoPrivacyLevel } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  BrutalistSwitch,
  DisclosurePanel,
  InfoMetricTile,
  SectionBlockHeader,
  SelectableOptionCard,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

export const LocationPrivacySection: React.FC = () => {
  const { language } = useSettings();
  const {
    geoPrivacyLevel,
    setGeoPrivacyLevel,
    batteryEngineState,
    manualEcoSaver,
    toggleEcoSaverMode,
    myGeohashCell,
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
    <StealthCard
      as="section"
      tone="card"
      padding="md"
      radius="xl"
      elevated={false}
      testId="privacy-location-card"
      className="space-y-4 text-glass-primary select-none"
    >
      <SectionBlockHeader
        tone="primary"
        icon={<MapPin className="w-4.5 h-4.5" />}
        title={pickLang(
          language,
          "Privacidad de ubicación",
          "Location privacy",
          "Privacidade de localização"
        )}
        badge={
          <TacticalBadge variant="emerald" size="xs">
            {pickLang(language, "Protegido", "Protected", "Protegido")}
          </TacticalBadge>
        }
        subtitle={pickLang(
          language,
          "Tu dirección real nunca sale de tu dispositivo",
          "Your real address never leaves your device",
          "Seu endereço real nunca sai do aparelho"
        )}
      />

      <p className="text-xs font-sans text-glass-secondary flex items-start sm:items-center gap-2 rounded-xl satin-well-input px-3.5 py-2.5 leading-relaxed">
        <Lock
          className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0 mt-0.5 sm:mt-0"
          aria-hidden="true"
        />
        <span>
          {pickLang(
            language,
            "Tus coordenadas exactas nunca se comparten. Elegí con qué detalle ven tu distancia en el radar.",
            "Your exact coordinates are never shared. Choose how precisely others see your distance.",
            "Suas coordenadas exatas nunca são compartilhadas. Escolha como outros veem sua distância."
          )}
        </span>
      </p>

      <div
        role="radiogroup"
        aria-label={pickLang(
          language,
          "Nivel de privacidad de ubicación",
          "Location privacy level",
          "Nível de privacidade de localização"
        )}
        className="grid grid-cols-1 lg:grid-cols-3 gap-3"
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
            className="h-full"
          />
        ))}
      </div>

      {/* Herramientas de GPS y ahorro de batería integradas */}
      <div
        data-testid="privacy-tools-card"
        className="border-t border-glass-rim/25 pt-3.5"
      >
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
              className="tabular-nums"
            >
              {batteryEngineState.level}%
            </TacticalBadge>
          }
        >
          <div className="space-y-3.5 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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

              <InfoMetricTile
                icon={<Layers className="w-4 h-4" />}
                label={pickLang(
                  language,
                  "Zona cifrada actual",
                  "Encrypted zone",
                  "Região criptografada"
                )}
                value={myGeohashCell.hash}
                sublabel={pickLang(
                  language,
                  "Sin coordenadas exactas",
                  "No exact coordinates",
                  "Sem coordenadas exatas"
                )}
                tone="violet"
              />
            </div>

            <div className="border-t border-glass-rim/25 pt-3">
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
            </div>
          </div>
        </DisclosurePanel>
      </div>
    </StealthCard>
  );
};
