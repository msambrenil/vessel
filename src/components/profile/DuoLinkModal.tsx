"use client";

import React, { useState, useMemo } from "react";
import {
  useLogistics,
  useRadarMatrix,
  useAuth,
  useSettings,
} from "@/context/VesselContext";
import { VesselProfile } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  Users,
  X,
  Link as LinkIcon,
  Unlink,
  Search,
  Check,
  Star,
  Sparkles,
  ShieldCheck,
  QrCode,
  Copy,
  Share2,
} from "lucide-react";
import { generateQrMatrix } from "@/lib/qr/tacticalQrEngine";
import { BrutalistButton, BrutalistModal, BrutalistInput, SearchInput } from "@/components/ui";

export const DuoLinkModal: React.FC = () => {
  const {
    isDuoModalOpen,
    closeDuoModal,
    myDuoLink,
    linkDuoPartner,
    unlinkDuoPartner,
  } = useLogistics();
  const { profiles, favoriteProfileIds } = useRadarMatrix();
  const { myProfile } = useAuth();
  const { language } = useSettings();

  const [duoSubTab, setDuoSubTab] = useState<"link" | "qr">("link");
  const [partnerCodeInput, setPartnerCodeInput] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPartner, setSelectedPartner] = useState<VesselProfile | null>(null);
  const [jointTitle, setJointTitle] = useState("");

  const myDuoCode = useMemo(() => {
    const prefix = (myProfile.codename || "VESSEL").slice(0, 4).toUpperCase();
    return `DUO-${prefix}-7X`;
  }, [myProfile.codename]);

  const qrMatrix = useMemo(() => {
    const payload = `vessel:duo:${myProfile.codename || "user"}:${myDuoCode}`;
    return generateQrMatrix(payload);
  }, [myProfile.codename, myDuoCode]);

  const favIds = useMemo(() => favoriteProfileIds || [], [favoriteProfileIds]);

  // Perfiles candidatos (excluyendo al usuario propio)
  const candidateProfiles = useMemo(() => {
    return profiles.filter((p) => p.codename !== myProfile.codename);
  }, [profiles, myProfile.codename]);

  // Perfiles favoritos candidatos
  const favoriteCandidates = useMemo(() => {
    return candidateProfiles.filter((p) => favIds.includes(p.id));
  }, [candidateProfiles, favIds]);

  // Perfiles filtrados por búsqueda
  const filteredCandidates = useMemo(() => {
    if (!searchQuery.trim()) return candidateProfiles.slice(0, 8);
    const q = searchQuery.toLowerCase();
    return candidateProfiles.filter(
      (p) =>
        p.codename.toLowerCase().includes(q) ||
        p.tagline?.toLowerCase().includes(q) ||
        p.statement?.toLowerCase().includes(q)
    );
  }, [candidateProfiles, searchQuery]);

  if (!isDuoModalOpen) return null;

  const handleLink = () => {
    if (!selectedPartner) return;
    const finalTitle = jointTitle.trim() || `${myProfile.codename} & ${selectedPartner.codename}`;
    linkDuoPartner(selectedPartner, finalTitle);
  };

  return (
    <BrutalistModal
      isOpen={isDuoModalOpen}
      onClose={closeDuoModal}
      icon={
        <div className="p-2 rounded-xl bg-electricViolet/20 text-electricViolet-glow">
          <Users className="w-5 h-5" />
        </div>
      }
      title={
        <div className="flex items-center gap-1.5">
          <span>
            {pickLang(
              language,
              "MODO DÚO // PAREJA VINCULADA",
              "DUO MODE // PARTNER LINK",
              "MODO DUPLA // PARCEIRO VINCULADO"
            )}
          </span>
          <span className="text-[9px] px-2 py-0.5 rounded-full bg-electricViolet text-white font-extrabold shadow-violet-soft">
            {myDuoLink?.isLinked
              ? pickLang(language, "ACTIVO", "ACTIVE", "ATIVO")
              : pickLang(language, "DISPONIBLE", "AVAILABLE", "DISPONÍVEL")}
          </span>
        </div>
      }
      subtitle={pickLang(
        language,
        "Conexión transparente para parejas abiertas y vínculos éticos",
        "Transparent connection for open couples and ethical dynamics",
        "Conexão transparente para casais abertos e dinâmicas consensuais"
      )}
      maxWidth="md"
      ariaLabel="Modo Dúo"
      contentClassName="p-4 space-y-4"
    >
      {myDuoLink?.isLinked ? (
            /* ESTADO 1: PAREJA ACTUALMENTE VINCULADA */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl satin-surface-card space-y-3">
                <div className="flex items-center justify-center gap-3 py-2">
                  <div className="relative">
                    <img
                      src={myProfile.avatarUrl}
                      alt={myProfile.codename}
                      className="w-16 h-16 rounded-2xl object-cover shadow-violet-glow"
                    />
                    <span className="absolute -bottom-1 -right-1 text-[9px] font-mono bg-electricViolet text-white font-black px-1.5 py-0.2 rounded-md">
                      VOS
                    </span>
                  </div>

                  <div className="p-2 rounded-full bg-electricViolet/20 text-electricViolet animate-pulse">
                    <LinkIcon className="w-4 h-4" />
                  </div>

                  <div className="relative">
                    <img
                      src={myDuoLink.partnerAvatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"}
                      alt={myDuoLink.partnerCodename || "Pareja"}
                      className="w-16 h-16 rounded-2xl object-cover shadow-violet-glow"
                    />
                    <span className="absolute -bottom-1 -right-1 text-[9px] font-mono bg-electricViolet text-white font-black px-1.5 py-0.2 rounded-md">
                      PAREJA
                    </span>
                  </div>
                </div>

                <div className="text-center space-y-1">
                  <h4 className="font-mono text-sm font-bold text-glass-primary tracking-wide">
                    {myDuoLink.jointTitle || `${myProfile.codename} & ${myDuoLink.partnerCodename}`}
                  </h4>
                  <p className="text-xs text-glass-muted font-sans">
                    Vinculado con <strong className="text-electricViolet">@{myDuoLink.partnerCodename}</strong>
                  </p>
                </div>
              </div>

              <div className="p-3 satin-surface-card rounded-xl text-xs text-glass-secondary space-y-1.5">
                <div className="flex items-center gap-1.5 text-electricViolet font-mono font-bold text-[11px] uppercase">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Beneficios activos en la Matriz</span>
                </div>
                <p className="text-[11px] text-glass-muted leading-relaxed">
                  Tu perfil ahora muestra la insignia <strong className="text-glass-primary">👥 DÚO</strong> en las tarjetas de radar. Ambos pueden coordinar encuentros juntos y acceder a chats compartidos.
                </p>
              </div>

              <BrutalistButton
                type="button"
                variant="crimson"
                onClick={() => {
                  audioEngine.playError();
                  unlinkDuoPartner();
                }}
                className="w-full rounded-[14px] font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Unlink className="w-4 h-4" />
                <span>Desvincular Modo Dúo</span>
              </BrutalistButton>
            </div>
          ) : (
            /* ESTADO 2: VINCULAR NUEVA PAREJA */
            <div className="space-y-4">
              <p className="text-xs text-glass-secondary leading-relaxed font-sans">
                {pickLang(
                  language,
                  "Vinculá tu perfil con tu pareja para buscar personas, tríos o citas compartidas. Ambos perfiles se mostrarán conectados en la Matriz.",
                  "Link your profile with your partner to find mutual dates, couples or threesomes.",
                  "Vincule seu perfil ao do seu parceiro para buscar pessoas, ménages ou encontros juntos. Os dois perfis aparecem conectados no Radar."
                )}
              </p>

              {/* Selector de Modo: Vincular por Perfil/Código vs Generar Mi QR */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[14px] satin-well-input">
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    audioEngine.playPulse();
                    setDuoSubTab("link");
                  }}
                  className={`py-2 px-3 rounded-[10px] font-mono text-xs font-bold transition-all flex items-center justify-center gap-1.5 border-0 ${
                    duoSubTab === "link"
                      ? "bg-electricViolet text-white shadow-violet-soft font-bold"
                      : "text-glass-muted hover:text-glass-primary"
                  }`}
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>{pickLang(language, "Vincular Pareja", "Link Partner", "Vincular Parceiro")}</span>
                </BrutalistButton>
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    audioEngine.playPulse();
                    setDuoSubTab("qr");
                  }}
                  className={`py-2 px-3 rounded-[10px] font-mono text-xs font-bold transition-all flex items-center justify-center gap-1.5 border-0 ${
                    duoSubTab === "qr"
                      ? "bg-electricViolet text-white shadow-violet-soft font-bold"
                      : "text-glass-muted hover:text-glass-primary"
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{pickLang(language, "Mi Código QR", "My QR Code", "Meu QR Code")}</span>
                </BrutalistButton>
              </div>

              {duoSubTab === "qr" ? (
                /* SUB-PESTAÑA QR: MOSTRAR MI QR Y CÓDIGO DE PAREJA */
                <div className="space-y-3.5 text-center animate-fade-in">
                  <div className="p-5 rounded-3xl bg-white text-neutral-950 flex flex-col items-center justify-center shadow-card-elevation">
                    <div className="w-48 h-48 flex items-center justify-center bg-white p-1">
                      <svg
                        viewBox="-2 -2 33 33"
                        className="w-full h-full"
                        role="img"
                        aria-label={pickLang(language, "Código QR de Modo Dúo", "Duo Mode QR Code", "QR Code do Modo Dupla")}
                      >
                        <rect x="-2" y="-2" width="33" height="33" fill="#FFFFFF" />
                        {qrMatrix.map((row, rIdx) =>
                          row.map((cell, cIdx) => {
                            if (!cell) return null;
                            return (
                              <rect
                                key={`${rIdx}-${cIdx}`}
                                x={cIdx}
                                y={rIdx}
                                width={1}
                                height={1}
                                fill="#09090B"
                              />
                            );
                          })
                        )}
                      </svg>
                    </div>
                    <div className="pt-3 w-full bg-neutral-50/80 rounded-b-2xl pb-1">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">
                        {pickLang(language, "Tu Código de Pareja", "Your Partner Code", "Seu Código de Casal")}
                      </span>
                      <span className="text-base font-mono font-black text-neutral-950 tracking-wider">
                        {myDuoCode}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <BrutalistButton
                      type="button"
                      variant="glass"
                      onClick={async () => {
                        audioEngine.playPulse();
                        if (navigator.clipboard) {
                          await navigator.clipboard.writeText(myDuoCode);
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 2000);
                        }
                      }}
                      className="flex-1 py-2.5 px-3 rounded-[14px] text-glass-primary font-mono text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      {copiedCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      <span>
                        {copiedCode
                          ? pickLang(language, "¡Copiado!", "Copied!", "Copiado!")
                          : pickLang(language, "Copiar Código", "Copy Code", "Copiar Código")}
                      </span>
                    </BrutalistButton>
                  </div>
                  <p className="text-[11px] text-glass-muted font-sans leading-relaxed">
                    {pickLang(
                      language,
                      "Mostrale este código o QR a tu pareja. Al ingresarlo en su VESSEL, ambos perfiles quedarán enlazados automáticamente en la Matriz con tarjeta doble.",
                      "Show this QR code to your partner to link both profiles on the Matrix.",
                      "Mostre este código ou QR para o seu parceiro. Ao inserir no VESSEL dele, os dois perfis ficam conectados automaticamente no Radar."
                    )}
                  </p>
                </div>
              ) : (
                /* SUB-PESTAÑA LINK: SELECCIONAR O INGRESAR CÓDIGO */
                <>
                  {/* Ingreso Rápido de Código de Pareja */}
                  <BrutalistInput
                    label={pickLang(language, "Código de Pareja (Opcional)", "Partner Code", "Código de Parceiro (Opcional)")}
                    type="text"
                    value={partnerCodeInput}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setPartnerCodeInput(val);
                      // Auto match candidate
                      const found = candidateProfiles.find(
                        (c) =>
                          c.codename.toUpperCase() === val ||
                          val.includes(c.codename.slice(0, 4).toUpperCase())
                      );
                      if (found) {
                        setSelectedPartner(found);
                      }
                    }}
                    placeholder={pickLang(
                      language,
                      "Ej: DUO-SANT-7X o @CODENAME",
                      "E.g. DUO-SANT-7X or @CODENAME",
                      "Ex: DUO-SANT-7X ou @CODENAME"
                    )}
                    className="font-mono"
                  />

                  {/* Título de Pareja */}
                  <BrutalistInput
                    label={pickLang(language, "Nombre o Título Conjunto", "Joint Title", "Nome ou Título em Conjunto")}
                    type="text"
                    value={jointTitle}
                    onChange={(e) => setJointTitle(e.target.value)}
                    placeholder={
                      selectedPartner
                        ? `${myProfile.codename} & ${selectedPartner.codename}`
                        : pickLang(
                            language,
                            "Ej: Santi & Nico // Pareja Abierta",
                            "E.g. Alex & Sam // Open Couple",
                            "Ex: Rafa & Gui // Casal Aberto"
                          )
                    }
                    className="font-mono"
                  />

              {/* Selector de Pareja */}
              <div className="space-y-2">
                <label className="font-mono text-[11px] text-glass-muted uppercase tracking-wider block">
                  {pickLang(language, "Elegir Pareja", "Select Partner", "Escolher Parceiro")}
                </label>

                {/* Acceso Rápido desde Favoritos */}
                {favoriteCandidates.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-amber-500 flex items-center gap-1 font-bold">
                      <Star className="w-3 h-3 fill-current" />
                      <span>Tus Favoritos (Acceso Rápido)</span>
                    </span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {favoriteCandidates.map((p) => {
                        const isSelected = selectedPartner?.id === p.id;
                        return (
                          <BrutalistButton
                            key={p.id}
                            type="button"
                            variant="glass"
                            onClick={() => {
                              audioEngine.playPulse();
                              setSelectedPartner(p);
                            }}
                            className={`p-1.5 rounded-[14px] flex items-center gap-2 flex-shrink-0 transition-all ${
                              isSelected
                                ? "bg-electricViolet text-white shadow-violet-soft"
                                : "satin-surface-card text-glass-secondary"
                            }`}
                          >
                            <img
                              src={p.avatarUrl}
                              alt={p.codename}
                              className="w-8 h-8 rounded-lg object-cover"
                            />
                            <div className="text-left font-mono pr-1">
                              <div className={`text-xs font-bold leading-tight ${isSelected ? "text-white" : "text-glass-primary"}`}>{p.codename}</div>
                              <div className={`text-[9px] ${isSelected ? "text-white/80" : "text-glass-muted"}`}>{p.role || "Perfil"}</div>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-white ml-1" />}
                          </BrutalistButton>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Buscador de Candidatos */}
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  ariaLabel="Buscar candidatos de pareja"
                  placeholder="Buscar por apodo o bio..."
                />

                {/* Lista de Perfiles Candidatos */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {filteredCandidates.map((p) => {
                    const isSelected = selectedPartner?.id === p.id;
                    return (
                      <BrutalistButton
                        key={p.id}
                        type="button"
                        variant="glass"
                        onClick={() => {
                          audioEngine.playPulse();
                          setSelectedPartner(p);
                        }}
                        className={`p-2 rounded-[14px] flex items-center gap-2.5 transition-all text-left ${
                          isSelected
                            ? "bg-electricViolet text-white shadow-violet-soft"
                            : "satin-surface-card text-glass-secondary"
                        }`}
                      >
                        <img
                          src={p.avatarUrl}
                          alt={p.codename}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`text-xs font-bold font-mono truncate ${isSelected ? "text-white" : "text-glass-primary"}`}>{p.codename}</div>
                          <div className={`text-[10px] truncate ${isSelected ? "text-white/80" : "text-glass-muted"}`}>{p.age} años • {p.role}</div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-white flex-shrink-0" />}
                      </BrutalistButton>
                    );
                  })}
                </div>
              </div>

              {/* Botón de Confirmación */}
              <BrutalistButton
                type="button"
                variant={selectedPartner ? "primary" : "secondary"}
                disabled={!selectedPartner}
                onClick={handleLink}
                className={`w-full py-3 rounded-[14px] font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${
                  !selectedPartner ? "opacity-40 cursor-not-allowed" : ""
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {selectedPartner
                    ? `Vincular con @${selectedPartner.codename}`
                    : "Seleccioná una pareja para vincular"}
                </span>
                </BrutalistButton>
            </>
          )}
        </div>
      )}
    </BrutalistModal>
  );
};
