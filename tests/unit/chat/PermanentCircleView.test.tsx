import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { PermanentCircleView } from "@/components/chat/PermanentCircleView";
import { CircleProvider } from "@/context/domains/CircleContext";

describe("PermanentCircleView — Círculo Permanente en Hilos", () => {
  it("renderiza los miembros mock del Círculo en modo de prueba", () => {
    const handleOpenChat = vi.fn();

    render(
      <CircleProvider>
        <PermanentCircleView onOpenChat={handleOpenChat} />
      </CircleProvider>
    );

    expect(screen.getByText("TU CÍRCULO PERMANENTE")).toBeInTheDocument();
    expect(screen.getByText(/KLAUS_030/i)).toBeInTheDocument();
    expect(screen.getByText(/VOID_MONOLITH/i)).toBeInTheDocument();
    expect(screen.getByText(/RECEPTOR_V/i)).toBeInTheDocument();
    expect(screen.getByText(/AMBER_PULSE/i)).toBeInTheDocument();
  });

  it("permite filtrar por categorías (Para Repetir y Amigos)", () => {
    const handleOpenChat = vi.fn();

    render(
      <CircleProvider>
        <PermanentCircleView onOpenChat={handleOpenChat} />
      </CircleProvider>
    );

    // Filtrar por Para Repetir
    const repeatBtn = screen.getByRole("button", { name: /Para Repetir/i });
    fireEvent.click(repeatBtn);

    expect(screen.getByText(/KLAUS_030/i)).toBeInTheDocument();
    expect(screen.getByText(/VOID_MONOLITH/i)).toBeInTheDocument();
    expect(screen.queryByText(/RECEPTOR_V/i)).not.toBeInTheDocument();

    // Filtrar por Amigos
    const friendshipBtn = screen.getByRole("button", { name: /Amigos/i });
    fireEvent.click(friendshipBtn);

    expect(screen.getByText(/RECEPTOR_V/i)).toBeInTheDocument();
    expect(screen.getByText(/AMBER_PULSE/i)).toBeInTheDocument();
    expect(screen.queryByText(/KLAUS_030/i)).not.toBeInTheDocument();
  });

  it("llama a onOpenChat con el ID correspondiente al hacer click en Chat", () => {
    const handleOpenChat = vi.fn();

    render(
      <CircleProvider>
        <PermanentCircleView onOpenChat={handleOpenChat} />
      </CircleProvider>
    );

    const chatButtons = screen.getAllByRole("button", { name: /Chat/i });
    fireEvent.click(chatButtons[0]);

    expect(handleOpenChat).toHaveBeenCalledWith("vessel-01");
  });
});
