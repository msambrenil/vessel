import { describe, it, expect } from "vitest";
import {
  ARGENTINA_TRAVEL_DESTINATIONS,
  countActiveProfilesNearDestination,
  filterArgentinaDestinations,
  findArgentinaDestinationByName,
  formatTripDateRange,
} from "@/lib/geo/argentinaDestinations";

describe("argentinaDestinations — Catálogo curado de Argentina y utilidades", () => {
  it("incluye las principales ciudades argentinas con Río Cuarto garantizada primera y sin destinos extranjeros", () => {
    expect(ARGENTINA_TRAVEL_DESTINATIONS.length).toBeGreaterThanOrEqual(20);
    expect(ARGENTINA_TRAVEL_DESTINATIONS[0]?.name).toBe("Río Cuarto");

    const cityNames = ARGENTINA_TRAVEL_DESTINATIONS.filter((d) => d.kind === "city").map(
      (d) => d.name
    );
    expect(cityNames).toEqual(
      expect.arrayContaining([
        "Río Cuarto",
        "Buenos Aires",
        "Córdoba",
        "Rosario",
        "Mendoza",
        "Mar del Plata",
        "San Miguel de Tucumán",
        "Salta",
        "San Carlos de Bariloche",
        "Ushuaia",
      ])
    );

    expect(ARGENTINA_TRAVEL_DESTINATIONS.every((d) => d.country === "Argentina")).toBe(true);
    expect(cityNames).not.toContain("Berlín");
    expect(cityNames).not.toContain("Madrid");
    expect(cityNames).not.toContain("São Paulo");
  });

  it("filtra de forma insensible a tildes por ciudad, provincia, barrio y alias", () => {
    expect(filterArgentinaDestinations("rio cuarto").map((d) => d.name)).toContain("Río Cuarto");
    expect(filterArgentinaDestinations("cordoba").length).toBeGreaterThanOrEqual(3);
    expect(filterArgentinaDestinations("tucuman").map((d) => d.name)).toContain(
      "San Miguel de Tucumán"
    );
    expect(filterArgentinaDestinations("palermo", "neighborhood").map((d) => d.name)).toContain(
      "Palermo"
    );
    expect(filterArgentinaDestinations("palermo", "city")).toHaveLength(0);
  });

  it("cuenta correctamente perfiles activos cercanos dentro del radio del destino excluyendo al usuario actual", () => {
    const rioCuarto = findArgentinaDestinationByName("Río Cuarto");
    expect(rioCuarto).toBeDefined();
    if (!rioCuarto) return;

    const count = countActiveProfilesNearDestination(
      [
        { isCurrentUser: true, coordinates: { lat: -33.1325, lng: -64.347 } },
        { isCurrentUser: false, coordinates: { lat: -33.13, lng: -64.35 } },
        { isCurrentUser: false, coordinates: { lat: -33.14, lng: -64.34 } },
        { isCurrentUser: false, coordinates: { lat: -34.6037, lng: -58.3816 } }, // CABA, lejos
      ],
      rioCuarto
    );

    expect(count).toBe(2);
  });

  it("formatea rangos de fechas YYYY-MM-DD sin desfasaje horario UTC", () => {
    expect(formatTripDateRange("2026-12-12", "2026-12-15", "es")).toBe("12–15 dic");
    expect(formatTripDateRange("2026-12-30", "2027-01-03", "es")).toBe("30 dic–3 ene");
    expect(formatTripDateRange("2026-12-12", null, "es")).toBe("Desde 12 dic");
    expect(formatTripDateRange(null, "2026-12-15", "es")).toBe("Hasta 15 dic");
  });
});
