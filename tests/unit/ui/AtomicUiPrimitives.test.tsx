import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  FilterPill,
  TelemetryPill,
  TacticalSearchInput,
  SortSegmentedControl,
  StealthCard,
  SurfaceCard,
  StealthChoiceChip,
  ChoiceChip,
  StealthDrawer,
  Drawer,
  StealthButton,
  StealthInput,
  StealthTextarea,
  StealthBadge,
  TacticalMenuItem,
  TacticalMorphingLock,
  LiquidGlassSlider,
} from "@/components/ui";

describe("Atomic UI Primitives — Biblioteca de Componentes UX (Obsidian Stealth Craft)", () => {
  describe("FilterPill", () => {
    it("renderiza etiqueta, estado activo y contador correctamente", () => {
      const handleClick = vi.fn();
      render(
        <FilterPill
          label="Favoritos"
          active={true}
          count={5}
          variant="amber"
          onClick={handleClick}
        />
      );

      const pill = screen.getByRole("button", { name: /favoritos/i });
      expect(pill).toBeInTheDocument();
      expect(pill).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText("5")).toBeInTheDocument();

      fireEvent.click(pill);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("permite limpiar el filtro cuando active es true y se provee onClear", () => {
      const handleClear = vi.fn();
      render(
        <FilterPill
          label="Con lugar"
          active={true}
          variant="emerald"
          onClear={handleClear}
        />
      );

      const clearBtn = screen.getByLabelText("Limpiar Con lugar");
      fireEvent.click(clearBtn);
      expect(handleClear).toHaveBeenCalledTimes(1);
    });
  });

  describe("TelemetryPill", () => {
    it("renderiza distancia, icono vectorial Satellite y tag REMOTO en perfiles fuera de radio", () => {
      const { container } = render(
        <TelemetryPill
          bodyState="open"
          distanceLabel="1.8km"
          isRemote={true}
          title="Señal Remota"
        />
      );

      expect(screen.getByText("1.8km")).toBeInTheDocument();
      expect(screen.getByText("REMOTO")).toBeInTheDocument();
      expect(container.querySelector("svg")).toBeInTheDocument();
    });

    it("renderiza correctamente perfiles locales sin tag REMOTO", () => {
      const { container } = render(
        <TelemetryPill
          bodyState="occupied"
          distanceLabel="250m"
          isRemote={false}
        />
      );

      expect(screen.getByText("250m")).toBeInTheDocument();
      expect(screen.queryByText("REMOTO")).toBeNull();
      expect(container.querySelector("svg")).toBeNull();
    });

    it("unifica statusMode='ready' con statusLabel y distancia en una sola píldora", () => {
      const { container } = render(
        <TelemetryPill
          statusMode="ready"
          statusLabel="Listo"
          distanceLabel="< 150 m"
          title="Listo ahora (45 min) · < 150 m"
        />
      );

      const pill = screen.getByTestId("distance-telemetry-pill");
      expect(pill).toHaveTextContent("Listo");
      expect(pill).toHaveTextContent("< 150 m");
      expect(container.querySelector("svg")).toBeInTheDocument();
    });
  });

  describe("TacticalSearchInput", () => {
    it("permite escribir y limpiar la búsqueda con el botón X", () => {
      const handleChange = vi.fn();
      const handleClear = vi.fn();

      render(
        <TacticalSearchInput
          testId="search-test-input"
          value="cruising"
          onChange={handleChange}
          onClear={handleClear}
          placeholder="Buscar..."
        />
      );

      const input = screen.getByTestId("search-test-input");
      expect(input).toHaveValue("cruising");
      expect(input.className).toContain("text-base");
      expect(input.className).toContain("sm:text-sm");

      const clearButton = screen.getByLabelText("Limpiar búsqueda");
      fireEvent.click(clearButton);

      expect(handleChange).toHaveBeenCalledWith("");
      expect(handleClear).toHaveBeenCalledTimes(1);
    });
  });

  describe("SortSegmentedControl", () => {
    it("renderiza opciones y llama a onChange con el nuevo valor", () => {
      const handleChange = vi.fn();
      const options = [
        { id: "dist", label: "Cerca", icon: "📍" },
        { id: "online", label: "Online", icon: "⚡" },
      ];

      render(
        <SortSegmentedControl
          value="dist"
          onChange={handleChange}
          options={options}
        />
      );

      const onlineRadio = screen.getByRole("radio", { name: /online/i });
      expect(onlineRadio).toHaveAttribute("aria-checked", "false");

      fireEvent.click(onlineRadio);
      expect(handleChange).toHaveBeenCalledWith("online");
    });
  });

  describe("StealthCard / SurfaceCard", () => {
    it("renderiza un contenedor tonal sin bordes por defecto", () => {
      render(
        <StealthCard tone="surface" padding="lg" testId="static-stealth-card">
          <p>Contenido de tarjeta</p>
        </StealthCard>
      );

      const card = screen.getByTestId("static-stealth-card");
      expect(card.tagName).toBe("DIV");
      expect(card.className).toContain("bg-obsidian-surface");
      expect(card.className).toContain("border-0");
      expect(card.className).toContain("rounded-[20px]");
      expect(screen.getByText("Contenido de tarjeta")).toBeInTheDocument();
    });

    it("renderiza un botón semántico accesible con min-h 44px cuando recibe onClick", () => {
      const handleClick = vi.fn();
      render(
        <SurfaceCard tone="violet" onClick={handleClick}>
          <span>Fila interactiva</span>
        </SurfaceCard>
      );

      const cardBtn = screen.getByRole("button", { name: /fila interactiva/i });
      expect(cardBtn).toHaveAttribute("type", "button");
      expect(cardBtn.className).toContain("min-h-[44px]");
      expect(cardBtn.className).toContain("active:scale-[0.985]");

      fireEvent.click(cardBtn);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("StealthChoiceChip / ChoiceChip", () => {
    it("expone aria-pressed, contraste blanco activo y hit-slop ergonómico", () => {
      const handleToggle = vi.fn();
      const { rerender } = render(
        <StealthChoiceChip
          label="Versátil"
          selected={false}
          size="sm"
          variant="emerald"
          count={3}
          onClick={handleToggle}
        />
      );

      const chip = screen.getByRole("button", { name: /versátil/i });
      expect(chip).toHaveAttribute("aria-pressed", "false");
      expect(chip.className).toContain("bg-obsidian-card");
      expect(chip.className).toContain("after:-inset-y-1.5");
      expect(screen.getByText("3")).toBeInTheDocument();

      fireEvent.click(chip);
      expect(handleToggle).toHaveBeenCalledTimes(1);

      rerender(
        <ChoiceChip
          label="Versátil"
          selected={true}
          size="md"
          variant="emerald"
          onClick={handleToggle}
        />
      );
      expect(chip).toHaveAttribute("aria-pressed", "true");
      expect(chip.className).toContain("bg-emerald-600");
      expect(chip.className).toContain("text-white");
    });
  });

  describe("StealthDrawer / Drawer", () => {
    it("renderiza en portal con cabecera fija, cierre 44px, Escape y scroll lock", () => {
      const handleClose = vi.fn();
      const { unmount } = render(
        <StealthDrawer
          isOpen={true}
          onClose={handleClose}
          side="right"
          title="Detalles de Hilo"
          subtitle="Cifrado extremo a extremo"
          footer={<button type="button">Guardar cambios</button>}
        >
          <p>Contenido del drawer</p>
        </StealthDrawer>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog).toBeInTheDocument();
      expect(screen.getByText("Detalles de Hilo")).toBeInTheDocument();
      expect(screen.getByText("Cifrado extremo a extremo")).toBeInTheDocument();
      expect(screen.getByText("Contenido del drawer")).toBeInTheDocument();
      expect(screen.getByText("Guardar cambios")).toBeInTheDocument();
      expect(document.body.style.overflow).toBe("hidden");

      const closeBtn = screen.getByRole("button", { name: /cerrar panel/i });
      expect(closeBtn.className).toContain("min-w-[44px]");
      expect(closeBtn.className).toContain("min-h-[44px]");

      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);

      unmount();
      expect(document.body.style.overflow).not.toBe("hidden");
    });

    it("soporta side='bottom' con límite de altura seguro en viewport", () => {
      render(
        <Drawer isOpen={true} onClose={vi.fn()} side="bottom" title="Acciones">
          <div>Opciones rápidas</div>
        </Drawer>
      );

      expect(screen.getByText("Opciones rápidas")).toBeInTheDocument();
    });
  });

  describe("Stealth Aliases & Variants", () => {
    it("soporta variantes subtle/surface/mint/amber y modo bare/mono en inputs", () => {
      render(
        <div>
          <StealthButton variant="subtle">Sutil</StealthButton>
          <StealthButton variant="surface">Superficie</StealthButton>
          <StealthButton variant="mint">Disponible</StealthButton>
          <StealthButton variant="amber">Unlimited</StealthButton>
          <StealthInput variant="bare" mono placeholder="0000" />
          <StealthTextarea variant="bare" placeholder="Mensaje..." />
          <StealthBadge mono variant="violet">~150m</StealthBadge>
        </div>
      );

      expect(screen.getByRole("button", { name: "Disponible" }).className).toContain("text-white");
      expect(screen.getByRole("button", { name: "Unlimited" }).className).toContain("text-white");
      expect(screen.getByPlaceholderText("0000").className).toContain("font-mono");
      expect(screen.getByPlaceholderText("0000").className).toContain("bg-transparent");
      expect(screen.getByPlaceholderText("Mensaje...").className).toContain("bg-transparent");
      expect(screen.getByText("~150m").className).toContain("font-mono");
    });
  });

  describe("Liquid Glass v4.0 Phase 3 Upgrades", () => {
    it("StealthCard soporta tone='glass' con liquid-glass-hud", () => {
      render(
        <StealthCard tone="glass" testId="glass-card">
          <span>Tarjeta Flotante</span>
        </StealthCard>
      );
      const card = screen.getByTestId("glass-card");
      expect(card.className).toContain("liquid-glass-hud");
    });

    it("TacticalBadge soporta prop glass con backdrop-blur", () => {
      render(
        <StealthBadge variant="violet" glass>
          Ficha Vidriada
        </StealthBadge>
      );
      const badge = screen.getByText("Ficha Vidriada");
      expect(badge.className).toContain("backdrop-blur-md");
      expect(badge.className).toContain("backdrop-saturate-150");
    });

    it("TelemetryPill soporta remoteLabel y backdrop-blur", () => {
      render(
        <TelemetryPill
          distanceLabel="3.2km"
          isRemote={true}
          remoteLabel="REMOTE"
          testId="telemetry-pill-test"
        />
      );
      const pill = screen.getByTestId("telemetry-pill-test");
      expect(pill.className).toContain("backdrop-blur-md");
      expect(screen.getByText("REMOTE")).toBeInTheDocument();
      expect(screen.getByText("3.2km")).toBeInTheDocument();
    });

    it("TacticalMenuItem soporta destructive con colores semánticos", () => {
      const handleClick = vi.fn();
      render(
        <TacticalMenuItem
          title="Eliminar sesión"
          destructive
          onClick={handleClick}
        />
      );
      const item = screen.getByRole("menuitem", { name: /eliminar sesión/i });
      expect(item.className).toContain("text-bloodNeon");
      fireEvent.click(item);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("TacticalMorphingLock soporta localized lockedAriaLabel y unlockedAriaLabel", () => {
      const handleToggle = vi.fn();
      const { rerender } = render(
        <TacticalMorphingLock
          isLocked={true}
          asButton={true}
          onToggle={handleToggle}
          lockedAriaLabel="Desbloquear bóveda"
          unlockedAriaLabel="Bloquear bóveda"
        />
      );
      const lockBtn = screen.getByRole("button", { name: "Desbloquear bóveda" });
      expect(lockBtn).toBeInTheDocument();
      expect(lockBtn).toHaveAttribute("aria-pressed", "true");

      rerender(
        <TacticalMorphingLock
          isLocked={false}
          asButton={true}
          onToggle={handleToggle}
          lockedAriaLabel="Desbloquear bóveda"
          unlockedAriaLabel="Bloquear bóveda"
        />
      );
      expect(screen.getByRole("button", { name: "Bloquear bóveda" })).toBeInTheDocument();
    });

    it("TelemetryPill soporta modo noBlur para grilla de alta densidad (1-shader-per-card)", () => {
      render(
        <TelemetryPill
          distanceLabel="420m"
          noBlur
          testId="telemetry-no-blur"
        />
      );
      const pill = screen.getByTestId("telemetry-no-blur");
      expect(pill.className).toContain("cinema-satin-pill");
      expect(pill.className).not.toContain("backdrop-blur-md");
    });

    it("LiquidGlassSlider garantiza área táctil >=44px, emite onChange y soporta estado disabled", () => {
      const handleChange = vi.fn();
      const { container, rerender } = render(
        <LiquidGlassSlider
          min={18}
          max={65}
          step={1}
          value={28}
          onChange={handleChange}
          aria-label="Edad mínima"
          showStepTicks={false}
          soundOnStep={false}
        />
      );

      const slider = screen.getByRole("slider", { name: "Edad mínima" });
      expect(slider).toBeInTheDocument();
      expect(container.firstElementChild?.className).toContain("min-h-[44px]");

      fireEvent.change(slider, { target: { value: "34" } });
      expect(handleChange).toHaveBeenCalledWith(34);

      rerender(
        <LiquidGlassSlider
          min={18}
          max={65}
          value={34}
          disabled
          onChange={handleChange}
          aria-label="Edad mínima"
        />
      );
      expect(container.firstElementChild?.className).toContain("liquid-glass-disabled");
    });
  });
});
