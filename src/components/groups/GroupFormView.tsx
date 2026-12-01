"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  Camera,
  Globe,
  Lock,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  GROUP_CATEGORIES,
  GroupCategory,
  GroupVisibility,
  MAX_GROUPS_CREATED_PER_USER,
  MAX_GROUP_DESCRIPTION_LENGTH,
  MAX_GROUP_NAME_LENGTH,
  VesselGroup,
} from "@/types/vessel";
import { useGroups, useSettings } from "@/context/VesselContext";
import {
  AlertBanner,
  BrutalistButton,
  BrutalistInput,
  BrutalistTextarea,
  StealthCard,
  StealthChoiceChip,
  SubrouteGlassHeader,
  TacticalAvatar,
  TacticalBadge,
  useToast,
} from "@/components/ui";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import { compressImage } from "@/lib/firebase/storageService";
import { GroupCategoryIcon, getGroupCategoryLabel } from "./groupCategoryUi";

const QUICK_RULE_PRESETS_ES = [
  "Respeto mutuo",
  "Cero spam o promos",
  "Sin capturas de pantalla",
  "Solo mayores +18",
];

const QUICK_RULE_PRESETS_EN = [
  "Mutual respect",
  "No spam",
  "No screenshots",
  "18+ only",
];

const QUICK_RULE_PRESETS_PT = [
  "Respeito mútuo",
  "Sem spam ou divulgação",
  "Sem prints",
  "Apenas +18",
];

interface GroupFormViewProps {
  mode: "create" | "edit";
  existingGroup?: VesselGroup;
  onSaved?: (group: VesselGroup) => void;
  onCancel?: () => void;
}

export const GroupFormView: React.FC<GroupFormViewProps> = ({
  mode,
  existingGroup,
  onSaved,
  onCancel,
}) => {
  const router = useRouter();
  const { language } = useSettings();
  const { showToast } = useToast();
  const {
    createGroup,
    updateGroup,
    canCreateMoreGroups,
    createdGroupsCount,
  } = useGroups();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(existingGroup?.name || "");
  const [description, setDescription] = useState(
    existingGroup?.description || ""
  );
  const [category, setCategory] = useState<GroupCategory>(
    existingGroup?.category || "social"
  );
  const [visibility, setVisibility] = useState<GroupVisibility>(
    existingGroup?.visibility || "public"
  );
  const [neighborhood, setNeighborhood] = useState(
    existingGroup?.neighborhood || ""
  );
  const [rules, setRules] = useState<string[]>(existingGroup?.rules || []);
  const [customRule, setCustomRule] = useState("");
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | undefined>(
    existingGroup?.coverImageUrl
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [removeExistingCover, setRemoveExistingCover] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isCreateBlocked = mode === "create" && !canCreateMoreGroups;

  const handleBack = () => {
    if (onCancel) {
      onCancel();
      return;
    }
    safeStartViewTransition(() => {
      router.push(
        existingGroup ? `/groups/${existingGroup.id}/info` : "/chat?tab=groups"
      );
    });
  };

  const handlePickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg(
        pickLang(
          language,
          "Elegí un archivo de imagen válido (JPG, PNG o WebP).",
          "Choose a valid image file (JPG, PNG, or WebP).",
          "Escolha uma imagem válida (JPG, PNG ou WebP)."
        )
      );
      return;
    }

    setCoverFile(file);
    setRemoveExistingCover(false);
    setErrorMsg(null);
    try {
      const compressed = await compressImage(file, 640, 640, 0.8);
      setCoverPreviewUrl(compressed.dataUrl);
    } catch {
      const objectUrl = URL.createObjectURL(file);
      setCoverPreviewUrl(objectUrl);
    }
  };

  const handleRemoveImage = () => {
    setCoverFile(null);
    setCoverPreviewUrl(undefined);
    setRemoveExistingCover(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleToggleRulePreset = (ruleText: string) => {
    setRules((prev) => {
      if (prev.includes(ruleText)) {
        return prev.filter((r) => r !== ruleText);
      }
      if (prev.length >= 4) return prev;
      return [...prev, ruleText];
    });
  };

  const handleAddCustomRule = () => {
    const clean = customRule.trim();
    if (!clean || rules.length >= 4) return;
    if (!rules.includes(clean)) {
      setRules((prev) => [...prev, clean.slice(0, 80)]);
    }
    setCustomRule("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreateBlocked) return;

    const cleanName = name.trim();
    const cleanDesc = description.trim();
    if (!cleanName) {
      setErrorMsg(
        pickLang(
          language,
          "Poné un nombre para identificar al grupo.",
          "Enter a group name.",
          "Dê um nome para identificar o grupo."
        )
      );
      return;
    }
    if (!cleanDesc) {
      setErrorMsg(
        pickLang(
          language,
          "Agregá una descripción breve para que otros sepan de qué va.",
          "Add a short description.",
          "Adicione uma breve descrição sobre o grupo."
        )
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (mode === "create") {
        const res = await createGroup({
          name: cleanName,
          description: cleanDesc,
          category,
          coverImageUrl: coverPreviewUrl,
          coverImageFile: coverFile,
          visibility,
          neighborhood: neighborhood.trim() || undefined,
          rules,
        });

        if (!res.success || !res.group) {
          setErrorMsg(
            res.error ||
              pickLang(
                language,
                "No se pudo crear el grupo.",
                "Could not create group.",
                "Não foi possível criar o grupo."
              )
          );
          return;
        }

        showToast({
          tone: "success",
          message: pickLang(
            language,
            `Grupo "${res.group.name}" creado`,
            `Group "${res.group.name}" created`,
            `Grupo "${res.group.name}" criado`
          ),
        });

        if (onSaved) {
          onSaved(res.group);
        } else {
          safeStartViewTransition(() => {
            router.push(`/groups/${res.group!.id}`);
          });
        }
      } else if (existingGroup) {
        const res = await updateGroup(existingGroup.id, {
          name: cleanName,
          description: cleanDesc,
          category,
          coverImageUrl: removeExistingCover ? null : coverPreviewUrl,
          coverImageFile: coverFile,
          visibility,
          neighborhood: neighborhood.trim(),
          rules,
        });

        if (!res.success || !res.group) {
          setErrorMsg(
            res.error ||
              pickLang(
                language,
                "No se pudo actualizar el grupo.",
                "Could not update group.",
                "Não foi possível atualizar o grupo."
              )
          );
          return;
        }

        showToast({
          tone: "success",
          message: pickLang(
            language,
            "Cambios guardados",
            "Changes saved",
            "Alterações salvas"
          ),
        });

        if (onSaved) {
          onSaved(res.group);
        } else {
          safeStartViewTransition(() => {
            router.push(`/groups/${existingGroup.id}/info`);
          });
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const rulePresets = pickLang(
    language,
    QUICK_RULE_PRESETS_ES,
    QUICK_RULE_PRESETS_EN,
    QUICK_RULE_PRESETS_PT
  );

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-transparent text-glass-primary">
      {mode === "create" && (
        <SubrouteGlassHeader
          title={pickLang(language, "Crear grupo", "Create group", "Criar grupo")}
          subtitle={pickLang(
            language,
            `${createdGroupsCount}/${MAX_GROUPS_CREATED_PER_USER} creados`,
            `${createdGroupsCount}/${MAX_GROUPS_CREATED_PER_USER} created`,
            `${createdGroupsCount}/${MAX_GROUPS_CREATED_PER_USER} criados`
          )}
          icon={<Users className="w-4 h-4" aria-hidden="true" />}
          onBack={handleBack}
          backLabel={pickLang(language, "Grupos", "Groups", "Grupos")}
        />
      )}

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 pb-24 space-y-4"
      >
        {isCreateBlocked && (
          <AlertBanner
            tone="warning"
            title={pickLang(
              language,
              "Límite de creación alcanzado",
              "Creation limit reached",
              "Limite de criação atingido"
            )}
            description={pickLang(
              language,
              `Podés crear hasta ${MAX_GROUPS_CREATED_PER_USER} grupos por cuenta para mantener la comunidad limpia.`,
              `You can create up to ${MAX_GROUPS_CREATED_PER_USER} groups per account.`,
              `Você pode criar até ${MAX_GROUPS_CREATED_PER_USER} grupos por conta para manter a comunidade organizada.`
            )}
          />
        )}

        {errorMsg && (
          <AlertBanner
            tone="danger"
            title={pickLang(
              language,
              "Revisá los datos",
              "Check form fields",
              "Revise os dados"
            )}
            description={errorMsg}
            onDismiss={() => setErrorMsg(null)}
          />
        )}

        {/* Cover Image Picker */}
        <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <TacticalAvatar
                src={coverPreviewUrl}
                alt={name || "Grupo"}
                codename={name || "GR"}
                size="lg"
                borderVariant="violet"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-sans font-semibold text-glass-primary">
                  {pickLang(language, "Imagen del grupo", "Group image", "Imagem do grupo")}
                </p>
                <p className="text-xs font-sans text-glass-muted">
                  {pickLang(
                    language,
                    "Opcional · Se comprime automáticamente",
                    "Optional · Automatically compressed",
                    "Opcional · Compressão automática"
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePickImage}
                className="sr-only"
                aria-label={pickLang(
                  language,
                  "Subir imagen del grupo",
                  "Upload group image",
                  "Enviar imagem do grupo"
                )}
              />
              <BrutalistButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>
                  {coverPreviewUrl
                    ? pickLang(language, "Cambiar", "Change", "Trocar")
                    : pickLang(language, "Subir", "Upload", "Enviar")}
                </span>
              </BrutalistButton>
              {coverPreviewUrl && (
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleRemoveImage}
                  aria-label={pickLang(
                    language,
                    "Quitar imagen",
                    "Remove image",
                    "Remover imagem"
                  )}
                >
                  <Trash2 className="w-4 h-4 text-bloodNeon" aria-hidden="true" />
                </BrutalistButton>
              )}
            </div>
          </div>
        </StealthCard>

        {/* Identity: Name, Description, Neighborhood */}
        <StealthCard tone="card" padding="md" radius="lg" className="space-y-4">
          <BrutalistInput
            label={pickLang(
              language,
              "Nombre del grupo *",
              "Group name *",
              "Nome do grupo *"
            )}
            placeholder={pickLang(
              language,
              "Ej: Afters Techno Palermo",
              "e.g. Palermo Techno Afters",
              "Ex: Afters Techno Pinheiros"
            )}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={MAX_GROUP_NAME_LENGTH}
            required
            hint={`${name.length}/${MAX_GROUP_NAME_LENGTH}`}
          />

          <BrutalistTextarea
            label={pickLang(
              language,
              "Descripción *",
              "Description *",
              "Descrição *"
            )}
            placeholder={pickLang(
              language,
              "Contá de qué se trata el grupo, qué vibra buscan y cuándo se activa...",
              "Describe what the group is about and the vibe...",
              "Conte sobre o grupo, qual a vibe e quando a galera costuma ativar..."
            )}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={MAX_GROUP_DESCRIPTION_LENGTH}
            showCount
            rows={3}
            required
          />

          <BrutalistInput
            label={pickLang(
              language,
              "Barrio o zona (opcional)",
              "Neighborhood / Area (optional)",
              "Bairro ou região (opcional)"
            )}
            placeholder={pickLang(
              language,
              "Ej: Palermo, Centro, Zona Norte...",
              "e.g. Palermo, Downtown...",
              "Ex: Pinheiros, Jardins, Centro..."
            )}
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            maxLength={60}
          />
        </StealthCard>

        {/* Category */}
        <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
          <div className="space-y-0.5">
            <h2 className="text-xs font-sans font-semibold text-glass-secondary">
              {pickLang(
                language,
                "Tipo / Categoría *",
                "Type / Category *",
                "Tipo / Categoria *"
              )}
            </h2>
            <p className="text-[11px] font-sans text-glass-muted">
              {pickLang(
                language,
                "Ayuda a que otros lo encuentren al buscar en Explorar.",
                "Helps others find your group in Explore.",
                "Ajuda outras pessoas a encontrarem o grupo em Explorar."
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {GROUP_CATEGORIES.map((cat) => (
              <StealthChoiceChip
                key={cat.id}
                selected={category === cat.id}
                label={getGroupCategoryLabel(cat.id, language)}
                icon={<GroupCategoryIcon category={cat.id} className="w-3.5 h-3.5" />}
                size="sm"
                variant="violet"
                onClick={() => setCategory(cat.id)}
              />
            ))}
          </div>
        </StealthCard>

        {/* Visibility */}
        <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
          <h2 className="text-xs font-sans font-semibold text-glass-secondary">
            {pickLang(
              language,
              "Visibilidad y acceso",
              "Visibility & Access",
              "Visibilidade e acesso"
            )}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <StealthChoiceChip
              selected={visibility === "public"}
              label={pickLang(
                language,
                "Público (en Explorar)",
                "Public (in Explore)",
                "Público (em Explorar)"
              )}
              icon={<Globe className="w-4 h-4" aria-hidden="true" />}
              variant="emerald"
              onClick={() => setVisibility("public")}
              className="justify-start w-full"
            />
            <StealthChoiceChip
              selected={visibility === "invite_only"}
              label={pickLang(
                language,
                "Solo con enlace",
                "Invite link only",
                "Só com link"
              )}
              icon={<Lock className="w-4 h-4" aria-hidden="true" />}
              variant="violet"
              onClick={() => setVisibility("invite_only")}
              className="justify-start w-full"
            />
          </div>

          <p className="text-[11px] font-sans text-glass-muted leading-relaxed">
            {visibility === "public"
              ? pickLang(
                  language,
                  "Cualquier usuario puede encontrarlo por nombre o categoría y sumarse al instante.",
                  "Anyone can find it by name or category and join immediately.",
                  "Qualquer pessoa pode achar pelo nome ou categoria e entrar na hora."
                )
              : pickLang(
                  language,
                  "No aparece en el buscador público. Solo entra quien reciba tu link o código.",
                  "Hidden from public search. Only people with your invite link or code can join.",
                  "Oculto da busca pública. Só entra quem receber seu link ou código."
                )}
          </p>
        </StealthCard>

        {/* Optional Rules */}
        <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-sans font-semibold text-glass-secondary">
              {pickLang(
                language,
                "Reglas rápidas (opcional)",
                "Quick rules (optional)",
                "Regras rápidas (opcional)"
              )}
            </h2>
            <span className="text-[11px] font-sans tabular-nums text-glass-muted">
              {rules.length}/4
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {rulePresets.map((preset) => (
              <StealthChoiceChip
                key={preset}
                selected={rules.includes(preset)}
                activeStyle="tinted"
                label={preset}
                size="sm"
                variant="neutral"
                onClick={() => handleToggleRulePreset(preset)}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <BrutalistInput
              value={customRule}
              onChange={(e) => setCustomRule(e.target.value)}
              placeholder={pickLang(
                language,
                "Agregar regla personalizada...",
                "Add custom rule...",
                "Adicionar regra personalizada..."
              )}
              maxLength={80}
              disabled={rules.length >= 4}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomRule();
                }
              }}
            />
            <BrutalistButton
              type="button"
              variant="secondary"
              size="icon"
              disabled={!customRule.trim() || rules.length >= 4}
              onClick={handleAddCustomRule}
              aria-label={pickLang(language, "Agregar regla", "Add rule", "Adicionar regra")}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </BrutalistButton>
          </div>

          {rules.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {rules.map((rule) => (
                <TacticalBadge
                  key={rule}
                  variant="violet"
                  size="sm"
                  className="pr-1"
                >
                  <span>{rule}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setRules((prev) => prev.filter((r) => r !== rule))
                    }
                    className="ml-1 rounded-full p-0.5 hover:bg-obsidian-hover cursor-pointer"
                    aria-label={pickLang(
                      language,
                      `Quitar regla ${rule}`,
                      `Remove rule ${rule}`,
                      `Remover regra ${rule}`
                    )}
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </TacticalBadge>
              ))}
            </div>
          )}
        </StealthCard>

        {/* Actions */}
        <div className="flex items-center gap-2.5 pt-1">
          {onCancel && (
            <BrutalistButton
              type="button"
              variant="ghost"
              size="lg"
              onClick={onCancel}
              className="flex-1"
            >
              {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
            </BrutalistButton>
          )}
          <BrutalistButton
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            disabled={isCreateBlocked || !name.trim() || !description.trim()}
            className="flex-1"
            data-testid="submit-group-form-btn"
          >
            {mode === "create"
              ? pickLang(language, "Crear grupo", "Create group", "Criar grupo")
              : pickLang(language, "Guardar cambios", "Save changes", "Salvar alterações")}
          </BrutalistButton>
        </div>
      </form>
    </div>
  );
};
