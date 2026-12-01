import { describe, it, expect } from "vitest";
import React from "react";
import { renderHook, act } from "@testing-library/react";
import { SafetyProvider, useSafety } from "@/context/domains/SafetyContext";

describe("SafetyContext — Sigilo & Sonido Táctico", () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SafetyProvider>{children}</SafetyProvider>
  );

  it("debe inicializarse con sigilo inactivo y sonido habilitado", () => {
    const { result } = renderHook(() => useSafety(), { wrapper });

    expect(result.current.stealthMode).toBe(false);
    expect(result.current.soundEnabled).toBe(true);
  });

  it("debe alternar el modo sigilo reactivamente", () => {
    const { result } = renderHook(() => useSafety(), { wrapper });

    expect(result.current.stealthMode).toBe(false);

    act(() => {
      result.current.toggleStealthMode();
    });
    expect(result.current.stealthMode).toBe(true);

    act(() => {
      result.current.toggleStealthMode();
    });
    expect(result.current.stealthMode).toBe(false);
  });

  it("debe alternar el estado de sonido", () => {
    const { result } = renderHook(() => useSafety(), { wrapper });

    expect(result.current.soundEnabled).toBe(true);

    act(() => {
      result.current.toggleSound();
    });
    expect(result.current.soundEnabled).toBe(false);

    act(() => {
      result.current.toggleSound();
    });
    expect(result.current.soundEnabled).toBe(true);
  });
});
