"use client";

import { useEffect, useRef } from "react";

/**
 * useModalBackHandler
 *
 * Sincroniza la apertura de un modal o pantalla completa con el historial del navegador.
 * Permite que el botón físico "Atrás" de Android o el gesto nativo de deslizamiento
 * lateral (edge swipe) en iOS/Android cierre el modal en lugar de salir de la PWA.
 *
 * @param isOpen Si el modal está activo en pantalla
 * @param onClose Callback para cerrar el modal
 * @param modalId Identificador único del modal para el estado de historial
 */
export function useModalBackHandler(
  isOpen: boolean,
  onClose: () => void,
  modalId: string
): void {
  const isPushedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    const stateKey = `vessel_modal_${modalId}`;

    // Solo insertar estado si no lo habíamos insertado ya en esta sesión
    if (!isPushedRef.current) {
      try {
        window.history.pushState({ [stateKey]: true }, "");
        isPushedRef.current = true;
      } catch {
        // Fallback silencioso en entornos restringidos
      }
    }

    const handlePopState = (e: PopStateEvent) => {
      // Si el evento popstate contiene aún la clave de este modal, ignorarlo.
      if (e.state && (e.state as Record<string, unknown>)[stateKey]) {
        return;
      }
      isPushedRef.current = false;
      onCloseRef.current();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      // Si el modal se desmontó por acción de UI (ej: botón X), revertir la entrada del historial
      if (isPushedRef.current) {
        isPushedRef.current = false;
        try {
          window.history.back();
        } catch {
          // Ignorar excepciones en entornos no interactivos
        }
      }
    };
  }, [isOpen, modalId]);
}
