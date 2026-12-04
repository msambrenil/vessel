import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const storageMocks = vi.hoisted(() => ({
  ref: vi.fn((_storage: unknown, path: string) => ({ fullPath: path })),
  uploadBytesResumable: vi.fn(),
  uploadString: vi.fn(),
  getDownloadURL: vi.fn(),
}));

vi.mock("firebase/storage", () => ({
  getStorage: vi.fn(() => ({ app: {} })),
  ref: storageMocks.ref,
  uploadBytesResumable: storageMocks.uploadBytesResumable,
  uploadString: storageMocks.uploadString,
  getDownloadURL: storageMocks.getDownloadURL,
}));

import { isFirebaseStorageEnabled } from "@/lib/env";
import { uploadMediaFile } from "@/lib/firebase/storageService";
import { uploadAndEncryptVaultPhoto } from "@/lib/security/encryptedPhotoService";

describe("VITE_FIREBASE_STORAGE_ENABLED — Flag para saltear Storage en plan Spark gratis", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.VITE_FIREBASE_STORAGE_ENABLED;
    delete process.env.NEXT_PUBLIC_FIREBASE_STORAGE_ENABLED;
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("isFirebaseStorageEnabled() retorna false por defecto y acepta 'true'/'1' como opt-in", () => {
    expect(isFirebaseStorageEnabled()).toBe(false);

    process.env.VITE_FIREBASE_STORAGE_ENABLED = "false";
    expect(isFirebaseStorageEnabled()).toBe(false);

    process.env.VITE_FIREBASE_STORAGE_ENABLED = "0";
    expect(isFirebaseStorageEnabled()).toBe(false);

    process.env.VITE_FIREBASE_STORAGE_ENABLED = "true";
    expect(isFirebaseStorageEnabled()).toBe(true);

    process.env.VITE_FIREBASE_STORAGE_ENABLED = "1";
    expect(isFirebaseStorageEnabled()).toBe(true);

    delete process.env.VITE_FIREBASE_STORAGE_ENABLED;
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_ENABLED = "true";
    expect(isFirebaseStorageEnabled()).toBe(true);
  });

  it("uploadMediaFile saltea uploadBytesResumable y retorna dataUrl inmediato cuando el flag está inactivo", async () => {
    const progressEvents: number[] = [];
    const blob = new Blob(["vessel-media"], { type: "video/mp4" });

    const result = await uploadMediaFile("uid-spark-1", "album-public", blob, (pct) => {
      progressEvents.push(pct);
    });

    expect(storageMocks.uploadBytesResumable).not.toHaveBeenCalled();
    expect(storageMocks.getDownloadURL).not.toHaveBeenCalled();
    expect(result.isCloudStorage).toBe(false);
    expect(result.url.startsWith("data:")).toBe(true);
    expect(progressEvents[progressEvents.length - 1]).toBe(100);
  });

  it("uploadAndEncryptVaultPhoto saltea uploadString y retorna sobre cifrado inmediato cuando el flag está inactivo", async () => {
    const sampleDataUrl =
      "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=";

    const result = await uploadAndEncryptVaultPhoto(sampleDataUrl, "uid-spark-1");

    expect(storageMocks.uploadString).not.toHaveBeenCalled();
    expect(storageMocks.getDownloadURL).not.toHaveBeenCalled();
    expect(result.isCloudStored).toBe(true);
    expect(result.encryptedPayload.startsWith("vessel-enc:v1:")).toBe(true);
  });
});
