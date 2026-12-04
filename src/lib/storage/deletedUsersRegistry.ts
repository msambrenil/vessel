import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
  getActiveAppMode,
  AppMode,
} from "@/lib/storage/localStorageSync";

/**
 * Registro de IDs de usuarios eliminados definitivamente por administradores (Tombstones).
 * Separado de adminService para evitar arrastrar la consola operativa y mocks al arranque del cliente.
 */
export const getDeletedUserIds = (mode: AppMode = getActiveAppMode()): string[] => {
  return loadFromStorage<string[]>(STORAGE_KEYS.DELETED_USER_IDS, [], mode) || [];
};

export const recordDeletedUserId = (userId: string, mode: AppMode = getActiveAppMode()): void => {
  if (!userId) return;
  const current = getDeletedUserIds(mode);
  if (!current.includes(userId)) {
    const updated = [...current, userId];
    saveToStorage(STORAGE_KEYS.DELETED_USER_IDS, updated, mode);
  }
};

export const isDeletedUserId = (
  userId?: string | null,
  mode: AppMode = getActiveAppMode()
): boolean => {
  if (!userId) return false;
  const list = getDeletedUserIds(mode);
  return list.includes(userId);
};
