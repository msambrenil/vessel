import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import {
  ConnectedButtonGroup,
  SplitButton,
  Checkbox,
  DataTable,
  KpiStatCard,
  EmptyState,
  AlertBanner,
  ToastProvider,
  useToast,
  ConfirmDialog,
  ProgressIndicator,
  Skeleton,
  FormField,
} from "@/components/ui";

const ToastHarness: React.FC = () => {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      onClick={() => showToast({ message: "Cambios guardados", tone: "success", durationMs: 0 })}
    >
      Trigger Toast
    </button>
  );
};

describe("M3E UI Library Primitives", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ConnectedButtonGroup renders options, reflects selected state, and triggers onChange", () => {
    const handleChange = vi.fn();
    render(
      <ConnectedButtonGroup
        ariaLabel="Selector de vista"
        value="a"
        onChange={handleChange}
        options={[
          { value: "a", label: "Resumen" },
          { value: "b", label: "Historial", badge: 4 },
        ]}
      />
    );

    const optA = screen.getByRole("button", { name: /Resumen/i });
    const optB = screen.getByRole("button", { name: /Historial/i });
    expect(optA).toHaveAttribute("aria-pressed", "true");
    expect(optB).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(optB);
    expect(handleChange).toHaveBeenCalledWith("b");
  });

  it("SplitButton invokes primary action and opens secondary dropdown menu", () => {
    const onPrimary = vi.fn();
    const onSecondary = vi.fn();
    render(
      <SplitButton
        label="Publicar"
        onPrimaryClick={onPrimary}
        actions={[{ id: "draft", label: "Guardar borrador", onClick: onSecondary }]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Publicar/i }));
    expect(onPrimary).toHaveBeenCalledTimes(1);

    const menuTrigger = screen.getByRole("button", { name: /Más acciones/i });
    fireEvent.click(menuTrigger);
    expect(menuTrigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("menuitem", { name: /Guardar borrador/i }));
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });

  it("Checkbox toggles controlled state cleanly", () => {
    const onChange = vi.fn();
    render(<Checkbox checked={false} onChange={onChange} label="Aceptar protocolo" />);

    const checkbox = screen.getByRole("checkbox", { name: /Aceptar protocolo/i });
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("DataTable renders rows, sorts columns, and displays EmptyState when empty", () => {
    interface Row {
      id: string;
      name: string;
      score: number;
    }
    const rows: Row[] = [
      { id: "1", name: "Beta", score: 10 },
      { id: "2", name: "Alpha", score: 30 },
    ];

    const { rerender } = render(
      <DataTable
        data={rows}
        rowKey={(r) => r.id}
        caption="Ranking"
        columns={[
          { key: "name", header: "Nombre", sortValue: (r) => r.name, cell: (r) => r.name },
          { key: "score", header: "Karma", sortValue: (r) => r.score, cell: (r) => r.score },
        ]}
      />
    );

    const sortBtn = screen.getByRole("button", { name: /Nombre/i });
    fireEvent.click(sortBtn);
    const bodyCellsAfterAsc = screen.getAllByRole("cell").map((c) => c.textContent);
    expect(bodyCellsAfterAsc[0]).toBe("Alpha");

    fireEvent.click(sortBtn);
    const bodyCellsAfterDesc = screen.getAllByRole("cell").map((c) => c.textContent);
    expect(bodyCellsAfterDesc[0]).toBe("Beta");

    rerender(
      <DataTable<Row>
        data={[]}
        rowKey={(r) => r.id}
        emptyState={<EmptyState title="Sin resultados" description="Probá otro filtro." />}
        columns={[{ key: "name", header: "Nombre", cell: (r) => r.name }]}
      />
    );
    expect(screen.getByText("Sin resultados")).toBeInTheDocument();
  });

  it("KpiStatCard, AlertBanner, ProgressIndicator, Skeleton, and FormField render semantic markup", () => {
    const onDismiss = vi.fn();
    render(
      <div>
        <KpiStatCard title="Usuarios" value={42} valueSuffix="activos" trend="+12%" tone="violet" />
        <AlertBanner tone="warning" title="Atención" description="Revisar cola." onDismiss={onDismiss} />
        <ProgressIndicator value={65} label="Completitud" />
        <Skeleton variant="text" data-testid="skel-text" />
        <FormField label="Email" htmlFor="email-field" hint="Formato válido" required>
          <input id="email-field" type="email" />
        </FormField>
      </div>
    );

    expect(screen.getByText("Usuarios")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText("Atención")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Cerrar alerta/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    const pb = screen.getByRole("progressbar", { name: "Completitud" });
    expect(pb).toHaveAttribute("aria-valuenow", "65");
    expect(screen.getByTestId("skel-text")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Formato válido")).toBeInTheDocument();
  });

  it("ToastProvider renders and dismisses toast messages", () => {
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Trigger Toast" }));
    });
    expect(screen.getByText("Cambios guardados")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Cerrar notificación/i }));
    expect(screen.queryByText("Cambios guardados")).not.toBeInTheDocument();
  });

  it("ConfirmDialog opens, invokes onConfirm and onClose", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        onClose={onClose}
        onConfirm={onConfirm}
        title="Eliminar registro"
        description="Esta acción es definitiva."
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
      />
    );

    expect(screen.getByText("Eliminar registro")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
