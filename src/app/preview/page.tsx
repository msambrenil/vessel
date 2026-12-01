"use client";

import React, { useState } from "react";
import { isProd } from "@/lib/env";
import NotFound from "@/app/not-found";
import {
  Compass,
  Zap,
  MessageCircle,
  User,
  Radio,
  Flame,
  ShieldCheck,
  Sparkles,
  Lock,
  Layers,
  Sliders,
} from "lucide-react";
import {
  SegmentedTabGroup,
  SectionHeroHeader,
  StealthAvatar,
  StealthBadge,
  StealthButton,
  StealthCard,
  StealthChoiceChip,
  StealthDrawer,
  StealthInput,
  StealthModal,
  StealthSelect,
  StealthSwitch,
  StealthTextarea,
  TacticalSearchInput,
  TelemetryPill,
} from "@/components/ui";

interface MockProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  distance: string;
  role: string;
  bio: string;
  kinkMatch: string;
  image: string;
  readyNow: boolean;
}

const MOCK_PROFILES: MockProfile[] = [
  {
    id: "1",
    name: "Mateo",
    age: 29,
    location: "Palermo Soho",
    distance: "~150m",
    role: "Versátil",
    bio: "Dev y Melodic Techno. Café de especialidad.",
    kinkMatch: "88% afinidad",
    image:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80",
    readyNow: true,
  },
  {
    id: "2",
    name: "Facundo",
    age: 24,
    location: "Colegiales",
    distance: "~300m",
    role: "Activo",
    bio: "Entrenador. Gym y asado. Puedo viajar o recibir.",
    kinkMatch: "75% afinidad",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80",
    readyNow: true,
  },
  {
    id: "3",
    name: "Santi",
    age: 22,
    location: "Chacarita",
    distance: "~550m",
    role: "Pasivo",
    bio: "Crobar hoy. Arte, sintetizadores y noche.",
    kinkMatch: "92% afinidad",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80",
    readyNow: false,
  },
  {
    id: "4",
    name: "Rodrigo",
    age: 36,
    location: "Recoleta",
    distance: "~800m",
    role: "Dominante",
    bio: "Dungeon privado y protocolos consensuados.",
    kinkMatch: "95% afinidad",
    image:
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600&auto=format&fit=crop&q=80",
    readyNow: false,
  },
];

type PreviewTab = "system" | "radar";

export default function StyleLabPreviewPage() {
  if (isProd()) {
    return <NotFound />;
  }
  return <StyleLabPreviewContent />;
}

function StyleLabPreviewContent() {
  const [previewTab, setPreviewTab] = useState<PreviewTab>("system");
  const [searchQuery, setSearchQuery] = useState("");
  const [codename, setCodename] = useState("ALEX_RAW");
  const [pinCode, setPinCode] = useState("4829");
  const [selectedRole, setSelectedRole] = useState("versatile");
  const [notes, setNotes] = useState("Encuentro discreto en Palermo Soho.");
  const [selectedChips, setSelectedChips] = useState<string[]>([
    "ready",
    "verified",
  ]);
  const [fogEnabled, setFogEnabled] = useState(true);
  const [burnOnView, setBurnOnView] = useState(false);
  const [antiGhost, setAntiGhost] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<MockProfile | null>(
    null
  );
  const [activeNavNode, setActiveNavNode] = useState<
    "radar" | "signal" | "chat" | "profile"
  >("radar");

  const toggleChip = (id: string) => {
    setSelectedChips((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-[100dvh] bg-transparent text-glass-primary p-4 sm:p-6 pb-28">
      <div className="w-full max-w-5xl mx-auto space-y-6">
        <SectionHeroHeader
          title="VESSEL · Obsidian Stealth Craft"
          subtitle="Catálogo interactivo de primitivas sin bordes de alambre, jerarquía tonal de obsidiana y ergonomía táctil de 44px."
          tag="Design System 2026"
          variant="violet"
          icon={<Layers className="w-5 h-5" />}
          actions={
            <SegmentedTabGroup
              ariaLabel="Modo de vista previa"
              activeTab={previewTab}
              onChange={setPreviewTab}
              variant="violet"
              tabs={[
                {
                  id: "system",
                  label: "Primitivas UI",
                  icon: <Sliders className="w-3.5 h-3.5" />,
                },
                {
                  id: "radar",
                  label: "Simulador Radar",
                  icon: <Compass className="w-3.5 h-3.5" />,
                },
              ]}
            />
          }
        />

        {previewTab === "system" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 1. Buttons & Tactile Actions */}
            <StealthCard tone="surface" padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-sans font-bold tracking-[-0.015em] text-white">
                    Botones tácticos (`StealthButton`)
                  </h2>
                  <p className="text-xs font-sans text-neutral-400">
                    Mínimo 44×44px, compresión `active:scale-[0.97]` y cero bordes.
                  </p>
                </div>
                <StealthBadge variant="violet" size="xs">
                  Acción
                </StealthBadge>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <StealthButton variant="primary">
                  <Zap className="w-4 h-4" />
                  <span>Primario</span>
                </StealthButton>
                <StealthButton variant="secondary">Secundario</StealthButton>
                <StealthButton variant="mint">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Disponible</span>
                </StealthButton>
                <StealthButton variant="danger">
                  <Flame className="w-4 h-4" />
                  <span>Burn on view</span>
                </StealthButton>
                <StealthButton variant="amber">
                  <Sparkles className="w-4 h-4" />
                  <span>Unlimited</span>
                </StealthButton>
                <StealthButton variant="ghost">Fantasma</StealthButton>
              </div>

              <div className="pt-2 flex flex-wrap gap-2.5">
                <StealthButton
                  variant="tactical"
                  onClick={() => setIsModalOpen(true)}
                >
                  Abrir StealthModal
                </StealthButton>
                <StealthButton
                  variant="secondary"
                  onClick={() => setIsDrawerOpen(true)}
                >
                  Abrir StealthDrawer
                </StealthButton>
              </div>
            </StealthCard>

            {/* 2. Chips, Badges & S2 Telemetry */}
            <StealthCard tone="surface" padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-sans font-bold tracking-[-0.015em] text-white">
                    Chips, insignias y telemetría S2
                  </h2>
                  <p className="text-xs font-sans text-neutral-400">
                    `StealthChoiceChip`, `StealthBadge` en Sentence case y `TelemetryPill` en `font-mono`.
                  </p>
                </div>
                <StealthBadge variant="emerald" size="xs" pulse>
                  En vivo
                </StealthBadge>
              </div>

              <div className="flex flex-wrap gap-2">
                <StealthChoiceChip
                  selected={selectedChips.includes("ready")}
                  onClick={() => toggleChip("ready")}
                  variant="violet"
                  icon={<Zap className="w-3.5 h-3.5" />}
                  label="Listos ahora"
                  count={8}
                />
                <StealthChoiceChip
                  selected={selectedChips.includes("verified")}
                  onClick={() => toggleChip("verified")}
                  variant="emerald"
                  icon={<ShieldCheck className="w-3.5 h-3.5" />}
                  label="Verificados 3D"
                />
                <StealthChoiceChip
                  selected={selectedChips.includes("host")}
                  onClick={() => toggleChip("host")}
                  variant="amber"
                  label="Con lugar propio"
                />
                <StealthChoiceChip
                  selected={selectedChips.includes("intense")}
                  onClick={() => toggleChip("intense")}
                  variant="crimson"
                  icon={<Flame className="w-3.5 h-3.5" />}
                  label="Química intensa"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <StealthBadge variant="violet">Resonancia mutua</StealthBadge>
                <StealthBadge variant="emerald">Anti-Ghost 99%</StealthBadge>
                <StealthBadge variant="blood">Efímero</StealthBadge>
                <StealthBadge variant="amber">Unlimited</StealthBadge>
                <TelemetryPill bodyState="open" distanceLabel="~150m" />
                <TelemetryPill
                  bodyState="dormant"
                  distanceLabel="2.4km"
                  isRemote
                />
              </div>
            </StealthCard>

            {/* 3. Forms (16px Mobile Safe) */}
            <StealthCard tone="surface" padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-sans font-bold tracking-[-0.015em] text-white">
                    Formularios (`StealthInput` / `StealthSelect`)
                  </h2>
                  <p className="text-xs font-sans text-neutral-400">
                    Tipografía `text-base sm:text-sm` segura contra auto-zoom en iOS Safari.
                  </p>
                </div>
                <StealthBadge variant="neutral" size="xs" mono>
                  16px mobile
                </StealthBadge>
              </div>

              <TacticalSearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Buscar perfil, barrio o kink..."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <StealthInput
                  label="Nombre en clave"
                  value={codename}
                  onChange={(e) => setCodename(e.target.value)}
                  placeholder="Ej. Klaus"
                />
                <StealthInput
                  label="PIN de encuentro (telemetría)"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  maxLength={4}
                  mono
                  leftIcon={<Lock className="w-4 h-4" />}
                />
              </div>

              <StealthSelect
                label="Rol preferido"
                value={selectedRole}
                onChange={setSelectedRole}
                options={[
                  { value: "top", label: "Activo" },
                  { value: "versatile", label: "Versátil" },
                  { value: "bottom", label: "Pasivo" },
                  { value: "side", label: "Side / Sin penetración" },
                ]}
              />

              <StealthTextarea
                label="Nota privada cifrada"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={180}
                showCount
                rows={2}
              />
            </StealthCard>

            {/* 4. Tonal Surfaces & Switches */}
            <StealthCard tone="surface" padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-sans font-bold tracking-[-0.015em] text-white">
                    Superficies tonales y switches (`StealthSwitch`)
                  </h2>
                  <p className="text-xs font-sans text-neutral-400">
                    Separación espacial puramente tonal sobre `#060608` ➔ `#0D0D12` ➔ `#14141C`.
                  </p>
                </div>
                <StealthBadge variant="cyan" size="xs">
                  A11y AA
                </StealthBadge>
              </div>

              <div className="space-y-2.5">
                <StealthCard tone="card" padding="sm" elevated={false}>
                  <StealthSwitch
                    checked={fogEnabled}
                    onChange={setFogEnabled}
                    variant="violet"
                    icon="eye"
                    label="Privacidad facial adaptativa"
                    description="Desenfoque inteligente hasta doble consentimiento"
                  />
                </StealthCard>

                <StealthCard tone="card" padding="sm" elevated={false}>
                  <StealthSwitch
                    checked={antiGhost}
                    onChange={setAntiGhost}
                    variant="emerald"
                    icon="lock"
                    label="Pacto Anti-Ghost activo"
                    description="Confirmación con PIN de 4 dígitos al llegar"
                  />
                </StealthCard>

                <StealthCard tone="card" padding="sm" elevated={false}>
                  <StealthSwitch
                    checked={burnOnView}
                    onChange={setBurnOnView}
                    variant="blood"
                    icon="bell"
                    label=" Capturas efímeras (Burn on view)"
                    description="Autodestrucción inmediata tras visualización"
                  />
                </StealthCard>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-1">
                <StealthCard tone="deep" padding="sm" elevated={false}>
                  <span className="text-[11px] font-sans font-semibold text-neutral-300 block">
                    Deep
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    #040406
                  </span>
                </StealthCard>
                <StealthCard tone="surface" padding="sm" elevated={false}>
                  <span className="text-[11px] font-sans font-semibold text-neutral-300 block">
                    Surface
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    #0D0D12
                  </span>
                </StealthCard>
                <StealthCard tone="card" padding="sm" elevated={false}>
                  <span className="text-[11px] font-sans font-semibold text-neutral-300 block">
                    Card
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    #14141C
                  </span>
                </StealthCard>
                <StealthCard tone="hover" padding="sm" elevated={false}>
                  <span className="text-[11px] font-sans font-semibold text-neutral-300 block">
                    Hover
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    #1C1C26
                  </span>
                </StealthCard>
              </div>
            </StealthCard>
          </div>
        ) : (
          /* Mobile Radar Preview Built 100% with Canonical Stealth Primitives */
          <div className="flex justify-center">
            <StealthCard
              tone="deep"
              padding="none"
              className="w-full max-w-[420px] rounded-[32px] overflow-hidden flex flex-col min-h-[760px] relative shadow-[0_24px_70px_rgba(0,0,0,0.9)]"
            >
              {/* Simulated Header */}
              <div className="px-4 py-3 bg-obsidian-surface flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[12px] bg-electricViolet flex items-center justify-center font-sans font-extrabold text-sm text-white shadow-violet-soft">
                    V
                  </div>
                  <div className="flex flex-col">
                    <span className="font-sans font-bold text-sm tracking-[-0.015em] text-white">
                      VESSEL
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">
                      Listo · 42m
                    </span>
                  </div>
                </div>
                <StealthBadge variant="violet" size="sm" pulse>
                  Eco activo
                </StealthBadge>
              </div>

              {/* Filter Chips */}
              <div className="px-3 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
                <StealthChoiceChip
                  size="sm"
                  selected={selectedChips.includes("ready")}
                  onClick={() => toggleChip("ready")}
                  label="Todos"
                  count={24}
                />
                <StealthChoiceChip
                  size="sm"
                  variant="emerald"
                  selected={selectedChips.includes("verified")}
                  onClick={() => toggleChip("verified")}
                  label="Cerca (~150m)"
                />
                <StealthChoiceChip
                  size="sm"
                  variant="crimson"
                  selected={selectedChips.includes("intense")}
                  onClick={() => toggleChip("intense")}
                  label="Listos ahora"
                />
              </div>

              {/* Active Pact Card */}
              <div className="px-3 pb-2">
                <StealthCard
                  tone="violet"
                  padding="sm"
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-[12px] bg-electricViolet/25 flex items-center justify-center font-mono text-xs font-semibold text-electricViolet-glow shrink-0">
                      4829
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-sans font-bold text-white truncate">
                        Cita agendada con Mateo
                      </p>
                      <p className="text-[11px] font-sans text-neutral-300 truncate">
                        Palermo Soho · <span className="font-mono">22:30</span>
                      </p>
                    </div>
                  </div>
                  <StealthButton
                    size="sm"
                    variant="primary"
                    onClick={() => setSelectedProfile(MOCK_PROFILES[0])}
                  >
                    Ver pacto
                  </StealthButton>
                </StealthCard>
              </div>

              {/* Grid */}
              <div className="flex-1 px-3 pb-24 grid grid-cols-2 gap-2.5">
                {MOCK_PROFILES.map((profile) => (
                  <StealthCard
                    key={profile.id}
                    as="button"
                    tone="card"
                    padding="none"
                    onClick={() => setSelectedProfile(profile)}
                    className="overflow-hidden group"
                  >
                    <div className="aspect-[3/4] w-full relative overflow-hidden bg-obsidian-card">
                      <img
                        src={profile.image}
                        alt={profile.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep/95 via-obsidian-deep/20 to-transparent" />
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                        <TelemetryPill
                          bodyState={profile.readyNow ? "open" : "dormant"}
                          distanceLabel={profile.distance}
                        />
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-0.5 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="font-sans font-bold text-sm text-white">
                            {profile.name}, {profile.age}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <StealthBadge variant="neutral" size="xs">
                            {profile.role}
                          </StealthBadge>
                          <span className="text-[11px] font-sans text-neutral-300 truncate">
                            {profile.location}
                          </span>
                        </div>
                      </div>
                    </div>
                  </StealthCard>
                ))}
              </div>

              {/* Thumb-First 4-Node Navigation */}
              <div className="absolute bottom-0 inset-x-0 bg-obsidian-surface/95 backdrop-blur-xl px-2 py-2 grid grid-cols-4 gap-1">
                <StealthButton
                  variant={activeNavNode === "radar" ? "tactical" : "ghost"}
                  size="sm"
                  onClick={() => setActiveNavNode("radar")}
                  className="flex-col !py-1.5 !h-12"
                >
                  <Compass className="w-4 h-4 text-electricViolet-glow" />
                  <span className="text-[10px]">Ciudad</span>
                </StealthButton>
                <StealthButton
                  variant={activeNavNode === "signal" ? "tactical" : "ghost"}
                  size="sm"
                  onClick={() => setActiveNavNode("signal")}
                  className="flex-col !py-1.5 !h-12"
                >
                  <Radio className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px]">Eco</span>
                </StealthButton>
                <StealthButton
                  variant={activeNavNode === "chat" ? "tactical" : "ghost"}
                  size="sm"
                  onClick={() => setActiveNavNode("chat")}
                  className="flex-col !py-1.5 !h-12"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-[10px]">Hilos</span>
                </StealthButton>
                <StealthButton
                  variant={activeNavNode === "profile" ? "tactical" : "ghost"}
                  size="sm"
                  onClick={() => setActiveNavNode("profile")}
                  className="flex-col !py-1.5 !h-12"
                >
                  <User className="w-4 h-4" />
                  <span className="text-[10px]">Perfil</span>
                </StealthButton>
              </div>
            </StealthCard>
          </div>
        )}
      </div>

      {/* Canonical StealthModal Showcase */}
      <StealthModal
        isOpen={isModalOpen || Boolean(selectedProfile)}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProfile(null);
        }}
        title={
          selectedProfile
            ? `${selectedProfile.name}, ${selectedProfile.age}`
            : "Confirmación de pacto táctico"
        }
        subtitle={
          selectedProfile
            ? `${selectedProfile.location} · ${selectedProfile.distance}`
            : "Contención segura en viewport móvil sin bordes de alambre"
        }
        footer={
          <div className="flex gap-2.5">
            <StealthButton
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setIsModalOpen(false);
                setSelectedProfile(null);
              }}
            >
              Cerrar
            </StealthButton>
            <StealthButton
              variant="primary"
              className="flex-1"
              onClick={() => {
                setIsModalOpen(false);
                setSelectedProfile(null);
              }}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Abrir hilo</span>
            </StealthButton>
          </div>
        }
      >
        {selectedProfile ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <StealthAvatar
                src={selectedProfile.image}
                alt={selectedProfile.name}
                codename={selectedProfile.name}
                size="lg"
                bodyState={selectedProfile.readyNow ? "open" : "dormant"}
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <StealthBadge variant="violet" size="sm">
                    {selectedProfile.kinkMatch}
                  </StealthBadge>
                  <StealthBadge variant="neutral" size="sm">
                    {selectedProfile.role}
                  </StealthBadge>
                </div>
                <p className="text-sm font-sans text-neutral-300">
                  {selectedProfile.bio}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-sans text-neutral-300 leading-relaxed">
              Este diálogo utiliza `StealthModal` con cabecera y pie fijos, cuerpo intermedio desplazable y foco atrapado accesible.
            </p>
            <StealthCard tone="card" padding="md" elevated={false}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-sans font-semibold text-neutral-300">
                  Código Rendezvous PIN
                </span>
                <span className="text-base font-mono font-bold text-electricViolet-glow">
                  {pinCode}
                </span>
              </div>
            </StealthCard>
          </div>
        )}
      </StealthModal>

      {/* Canonical StealthDrawer Showcase */}
      <StealthDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        side="right"
        title="Panel lateral StealthDrawer"
        subtitle="Inspección ergonómica con portal y retorno de foco"
        footer={
          <StealthButton
            variant="primary"
            className="w-full"
            onClick={() => setIsDrawerOpen(false)}
          >
            Guardar preferencias
          </StealthButton>
        }
      >
        <div className="space-y-4">
          <StealthCard tone="card" padding="md" elevated={false}>
            <p className="text-sm font-sans text-neutral-300 leading-relaxed">
              `StealthDrawer` soporta apertura lateral (`right`, `left`) e inferior (`bottom`) respetando safe-area insets y navegación hacia atrás.
            </p>
          </StealthCard>
          <StealthSwitch
            checked={fogEnabled}
            onChange={setFogEnabled}
            variant="violet"
            icon="eye"
            label="Modo niebla activo"
            description="Protección visual inmediata en espacios públicos"
          />
        </div>
      </StealthDrawer>
    </div>
  );
}
