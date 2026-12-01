"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { FolderLock } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { UserAlbumManager } from "@/components/account/UserAlbumManager";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";

export default function AccountPhotosPage() {
  const router = useRouter();
  const { language } = useSettings();

  const handleBack = () => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  };

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SubrouteGlassHeader
        onBack={handleBack}
        backLabel={pickLang(language, "Mi Perfil", "Profile", "Perfil")}
        backAriaLabel={pickLang(
          language,
          "Volver a Mi Perfil",
          "Back to My Profile",
          "Voltar ao Perfil"
        )}
        closeAriaLabel={pickLang(
          language,
          "Cerrar Fotos",
          "Close Photos",
          "Fechar Fotos"
        )}
        icon={<FolderLock className="w-4 h-4 text-electricViolet-glow" />}
        title={pickLang(
          language,
          "Fotos & Álbumes",
          "Photos & Vaults",
          "Fotos & Álbuns"
        )}
        subtitle={pickLang(
          language,
          "Fotos públicas y álbumes con llave",
          "Public photos and locked vaults",
          "Fotos públicas e álbuns privados"
        )}
      />

      {/* Contenido Principal */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 lg:px-8 py-4 space-y-4 custom-scrollbar pb-24 max-w-[2200px] w-full mx-auto">
        <UserAlbumManager />
      </main>
    </div>
  );
}
