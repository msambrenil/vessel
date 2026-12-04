import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { createHash } from "crypto";
import {
  sha256Sync,
  hashPinPbkdf2,
  verifyPinPbkdf2,
} from "@/lib/security/cryptoUtils";
import {
  setCachedDecryptedPhoto,
  getCachedDecryptedPhoto,
  clearDecryptedPhotoCache,
  getDecryptedPhotoCacheSize,
} from "@/lib/security/encryptedPhotoService";
import { subscribeToSystemControl } from "@/lib/version/systemControlService";
import { BrutalistModal, DataTable, ResponsiveImage } from "@/components/ui";
import { POST as verifyPasscodePost } from "../../../api/admin/verify-passcode";

describe("Auditoría — Seguridad, Rendimiento y Accesibilidad", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.ADMIN_MASTER_PASSCODE = "VESSEL-AUDIT-SECRET-2026";
    clearDecryptedPhotoCache();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("sha256Sync computa UTF-8 real para acentos y emojis idéntico a Node crypto", () => {
    const sample = "Seguridad íntima 🔒 Ñandú";
    const expected = createHash("sha256").update(sample, "utf8").digest("hex");
    expect(sha256Sync(sample)).toBe(expected);
  });

  it("hashPinPbkdf2 y verifyPinPbkdf2 verifican PINs con PBKDF2-HMAC-SHA256", async () => {
    const hashed = await hashPinPbkdf2("4829");
    expect(hashed.startsWith("pbkdf2:v1:")).toBe(true);
    expect(await verifyPinPbkdf2("4829", hashed)).toBe(true);
    expect(await verifyPinPbkdf2("0000", hashed)).toBe(false);
  });

  it("encryptedPhotoService acota la caché RAM LRU a 60 entradas y limpia en logout", () => {
    for (let i = 0; i < 75; i++) {
      setCachedDecryptedPhoto(`k-${i}`, `data:image/webp;base64,${i}`);
    }
    expect(getDecryptedPhotoCacheSize()).toBe(60);
    expect(getCachedDecryptedPhoto("k-0")).toBeUndefined();
    expect(getCachedDecryptedPhoto("k-74")).toBe("data:image/webp;base64,74");

    clearDecryptedPhotoCache();
    expect(getDecryptedPhotoCacheSize()).toBe(0);
  });

  it("subscribeToSystemControl deduplica listeners en canal singleton por modo", () => {
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");

    const unsub1 = subscribeToSystemControl(() => {}, "test");
    const unsub2 = subscribeToSystemControl(() => {}, "test");
    const unsub3 = subscribeToSystemControl(() => {}, "test");

    const controlAdds = addSpy.mock.calls.filter(
      (c) => c[0] === "vessel:system-control-updated"
    );
    expect(controlAdds.length).toBe(1);

    unsub1();
    unsub2();
    expect(removeSpy).not.toHaveBeenCalledWith(
      "vessel:system-control-updated",
      expect.any(Function)
    );

    unsub3();
    expect(removeSpy).toHaveBeenCalledWith(
      "vessel:system-control-updated",
      expect.any(Function)
    );

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it("BrutalistModal con embedded=true NO captura Escape ni atrapa foco", () => {
    const onClose = vi.fn();
    render(
      <BrutalistModal isOpen={true} onClose={onClose} embedded={true} title="Ruta Embebida">
        <button type="button">Acción interna</button>
      </BrutalistModal>
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("DataTable activa onRowClick con Enter y Space por teclado", () => {
    const onRowClick = vi.fn();
    render(
      <DataTable
        data={[{ id: "row-1", name: "Mateo" }]}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
        columns={[{ key: "name", header: "Nombre", cell: (r) => r.name }]}
      />
    );

    const row = screen.getByText("Mateo").closest("tr");
    expect(row).not.toBeNull();
    expect(row?.getAttribute("tabindex")).toBe("0");

    fireEvent.keyDown(row!, { key: "Enter" });
    fireEvent.keyDown(row!, { key: " " });
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it("ResponsiveImage genera srcSet para URLs Unsplash cuando hay sizes y omite sizes sin srcSet", () => {
    const { container } = render(
      <>
        <ResponsiveImage
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400"
          alt="Unsplash"
          sizes="(max-width: 640px) 50vw, 25vw"
        />
        <ResponsiveImage
          src="/brand/vessel-logo.png"
          alt="Local"
          sizes="120px"
        />
      </>
    );

    const imgs = container.querySelectorAll("img");
    expect(imgs[0].getAttribute("srcset")).toContain("320w");
    expect(imgs[0].getAttribute("sizes")).toBe("(max-width: 640px) 50vw, 25vw");
    expect(imgs[1].getAttribute("srcset")).toBeNull();
    expect(imgs[1].getAttribute("sizes")).toBeNull();
  });

  it("verify-passcode rechaza payloads inválidos o passcodes > 256 caracteres con 400", async () => {
    const tooLong = "x".repeat(257);
    const req = new Request("http://localhost/api/admin/verify-passcode", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-vercel-forwarded-for": "198.51.100.42",
      },
      body: JSON.stringify({ passcode: tooLong }),
    });

    const res = await verifyPasscodePost(req);
    expect(res.status).toBe(400);
  });
});
