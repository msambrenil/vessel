"use client";

import React from "react";
import { BrutalistModal } from "./BrutalistModal";
import { BrutalistButton } from "./BrutalistButton";

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  isLoading?: boolean;
  children?: React.ReactNode;
}

/**
 * Standardized accessible confirmation modal built on BrutalistModal + Button.
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  tone = "danger",
  isLoading = false,
  children,
}) => {
  return (
    <BrutalistModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="sm"
      footer={
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <BrutalistButton
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelLabel}
          </BrutalistButton>
          <BrutalistButton
            type="button"
            variant={tone === "danger" ? "danger" : "primary"}
            onClick={() => void onConfirm()}
            isLoading={isLoading}
          >
            {confirmLabel}
          </BrutalistButton>
        </div>
      }
    >
      <div className="space-y-3 font-sans">
        <p className="text-xs sm:text-sm text-glass-secondary leading-relaxed m3e-text-pretty">
          {description}
        </p>
        {children}
      </div>
    </BrutalistModal>
  );
};
