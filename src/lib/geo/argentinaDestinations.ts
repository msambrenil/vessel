import { SupportedLanguage } from "@/types/vessel";
import { calculateHaversineDistance } from "./GeospatialEngine";
import { pickLang } from "@/lib/i18n/localize";

export type TravelDestinationKind = "city" | "neighborhood";

export interface TravelDestination {
  id: string;
  name: string;
  province: string;
  country: "Argentina";
  code: string;
  kind: TravelDestinationKind;
  parentCity?: string;
  coords: {
    lat: number;
    lng: number;
  };
  radiusMeters: number;
  aliases?: string[];
}

export const ARGENTINA_TRAVEL_DESTINATIONS: readonly TravelDestination[] = [
  // Ciudades principales de Argentina (Río Cuarto garantizada primera)
  {
    id: "rio-cuarto",
    name: "Río Cuarto",
    province: "Córdoba",
    country: "Argentina",
    code: "CBA",
    kind: "city",
    coords: { lat: -33.1325, lng: -64.347 },
    radiusMeters: 35_000,
    aliases: ["rio iv", "el imperio", "saavedra 620"],
  },
  {
    id: "buenos-aires",
    name: "Buenos Aires",
    province: "CABA",
    country: "Argentina",
    code: "CABA",
    kind: "city",
    coords: { lat: -34.6037, lng: -58.3816 },
    radiusMeters: 35_000,
    aliases: ["caba", "capital federal", "bs as", "baires"],
  },
  {
    id: "cordoba",
    name: "Córdoba",
    province: "Córdoba",
    country: "Argentina",
    code: "CBA",
    kind: "city",
    coords: { lat: -31.4201, lng: -64.1888 },
    radiusMeters: 35_000,
    aliases: ["cordoba capital", "cba"],
  },
  {
    id: "rosario",
    name: "Rosario",
    province: "Santa Fe",
    country: "Argentina",
    code: "SF",
    kind: "city",
    coords: { lat: -32.9468, lng: -60.6393 },
    radiusMeters: 35_000,
    aliases: ["pichincha", "rosario centro"],
  },
  {
    id: "mendoza",
    name: "Mendoza",
    province: "Mendoza",
    country: "Argentina",
    code: "MZA",
    kind: "city",
    coords: { lat: -32.8895, lng: -68.8458 },
    radiusMeters: 35_000,
    aliases: ["godoy cruz", "lujan de cuyo", "aristides"],
  },
  {
    id: "mar-del-plata",
    name: "Mar del Plata",
    province: "Buenos Aires",
    country: "Argentina",
    code: "BA",
    kind: "city",
    coords: { lat: -38.0055, lng: -57.5562 },
    radiusMeters: 35_000,
    aliases: ["mdq", "mardel", "costa atlantica"],
  },
  {
    id: "la-plata",
    name: "La Plata",
    province: "Buenos Aires",
    country: "Argentina",
    code: "BA",
    kind: "city",
    coords: { lat: -34.9205, lng: -57.9536 },
    radiusMeters: 35_000,
    aliases: ["city bell", "gonnet"],
  },
  {
    id: "san-miguel-de-tucuman",
    name: "San Miguel de Tucumán",
    province: "Tucumán",
    country: "Argentina",
    code: "TUC",
    kind: "city",
    coords: { lat: -26.8083, lng: -65.2176 },
    radiusMeters: 35_000,
    aliases: ["tucuman", "yerba buena"],
  },
  {
    id: "salta",
    name: "Salta",
    province: "Salta",
    country: "Argentina",
    code: "SAL",
    kind: "city",
    coords: { lat: -24.7821, lng: -65.4232 },
    radiusMeters: 35_000,
    aliases: ["salta capital", "balcarce"],
  },
  {
    id: "santa-fe",
    name: "Santa Fe",
    province: "Santa Fe",
    country: "Argentina",
    code: "SF",
    kind: "city",
    coords: { lat: -31.6333, lng: -60.7 },
    radiusMeters: 35_000,
    aliases: ["santa fe capital", "boulevard galvez"],
  },
  {
    id: "neuquen",
    name: "Neuquén",
    province: "Neuquén",
    country: "Argentina",
    code: "NQN",
    kind: "city",
    coords: { lat: -38.9516, lng: -68.0591 },
    radiusMeters: 35_000,
    aliases: ["alto valle", "cipolletti"],
  },
  {
    id: "bariloche",
    name: "San Carlos de Bariloche",
    province: "Río Negro",
    country: "Argentina",
    code: "RN",
    kind: "city",
    coords: { lat: -41.1335, lng: -71.3103 },
    radiusMeters: 35_000,
    aliases: ["bariloche", "patagonia", "brc"],
  },
  {
    id: "bahia-blanca",
    name: "Bahía Blanca",
    province: "Buenos Aires",
    country: "Argentina",
    code: "BA",
    kind: "city",
    coords: { lat: -38.7183, lng: -62.2663 },
    radiusMeters: 35_000,
    aliases: ["bahia"],
  },
  {
    id: "villa-carlos-paz",
    name: "Villa Carlos Paz",
    province: "Córdoba",
    country: "Argentina",
    code: "CBA",
    kind: "city",
    coords: { lat: -31.4241, lng: -64.4978 },
    radiusMeters: 35_000,
    aliases: ["carlos paz", "sierras", "punilla"],
  },
  {
    id: "corrientes",
    name: "Corrientes",
    province: "Corrientes",
    country: "Argentina",
    code: "COR",
    kind: "city",
    coords: { lat: -27.4692, lng: -58.8306 },
    radiusMeters: 35_000,
    aliases: ["costanera corrientes", "resistencia"],
  },
  {
    id: "posadas",
    name: "Posadas",
    province: "Misiones",
    country: "Argentina",
    code: "MIS",
    kind: "city",
    coords: { lat: -27.3671, lng: -55.8961 },
    radiusMeters: 35_000,
    aliases: ["misiones"],
  },
  {
    id: "san-juan",
    name: "San Juan",
    province: "San Juan",
    country: "Argentina",
    code: "SJ",
    kind: "city",
    coords: { lat: -31.5375, lng: -68.5364 },
    radiusMeters: 35_000,
    aliases: ["rivadavia"],
  },
  {
    id: "ushuaia",
    name: "Ushuaia",
    province: "Tierra del Fuego",
    country: "Argentina",
    code: "TDF",
    kind: "city",
    coords: { lat: -54.8019, lng: -68.303 },
    radiusMeters: 35_000,
    aliases: ["fin del mundo", "tierra del fuego"],
  },

  // Barrios y zonas clave para explorar movilidad diaria sin salir de tu área metropolitana
  {
    id: "zone-palermo",
    name: "Palermo",
    province: "CABA",
    country: "Argentina",
    code: "CABA",
    kind: "neighborhood",
    parentCity: "Buenos Aires",
    coords: { lat: -34.5885, lng: -58.4306 },
    radiusMeters: 4_500,
    aliases: ["palermo soho", "palermo hollywood", "las canitas"],
  },
  {
    id: "zone-recoleta",
    name: "Recoleta",
    province: "CABA",
    country: "Argentina",
    code: "CABA",
    kind: "neighborhood",
    parentCity: "Buenos Aires",
    coords: { lat: -34.5889, lng: -58.3931 },
    radiusMeters: 4_500,
    aliases: ["barrio norte", "retiro"],
  },
  {
    id: "zone-san-telmo-microcentro",
    name: "San Telmo / Microcentro",
    province: "CABA",
    country: "Argentina",
    code: "CABA",
    kind: "neighborhood",
    parentCity: "Buenos Aires",
    coords: { lat: -34.6194, lng: -58.3731 },
    radiusMeters: 4_500,
    aliases: ["centro", "obelisco", "monserrat", "puerto madero"],
  },
  {
    id: "zone-caballito-almagro",
    name: "Caballito / Almagro",
    province: "CABA",
    country: "Argentina",
    code: "CABA",
    kind: "neighborhood",
    parentCity: "Buenos Aires",
    coords: { lat: -34.6186, lng: -58.4426 },
    radiusMeters: 4_500,
    aliases: ["villa crespo", "parque centenario", "boedo"],
  },
  {
    id: "zone-belgrano-nunez",
    name: "Belgrano / Núñez",
    province: "CABA",
    country: "Argentina",
    code: "CABA",
    kind: "neighborhood",
    parentCity: "Buenos Aires",
    coords: { lat: -34.5627, lng: -58.4583 },
    radiusMeters: 4_500,
    aliases: ["colegiales", "barrancas"],
  },
  {
    id: "zone-gba-norte",
    name: "Zona Norte (San Isidro / Vte. López)",
    province: "Buenos Aires",
    country: "Argentina",
    code: "BA",
    kind: "neighborhood",
    parentCity: "GBA Norte",
    coords: { lat: -34.4708, lng: -58.5286 },
    radiusMeters: 4_500,
    aliases: ["vicente lopez", "olivos", "martinez", "san isidro", "tigre"],
  },
  {
    id: "zone-gba-sur",
    name: "Zona Sur (Lanús / Lomas)",
    province: "Buenos Aires",
    country: "Argentina",
    code: "BA",
    kind: "neighborhood",
    parentCity: "GBA Sur",
    coords: { lat: -34.7069, lng: -58.3924 },
    radiusMeters: 4_500,
    aliases: ["lanus", "lomas de zamora", "banfield", "avellaneda", "quilmes"],
  },
  {
    id: "zone-nueva-cordoba",
    name: "Nueva Córdoba",
    province: "Córdoba",
    country: "Argentina",
    code: "CBA",
    kind: "neighborhood",
    parentCity: "Córdoba",
    coords: { lat: -31.4282, lng: -64.1865 },
    radiusMeters: 4_500,
    aliases: ["guemes", "parque sarmiento", "buen pastor"],
  },
];

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function findArgentinaDestinationByName(
  cityName?: string | null
): TravelDestination | undefined {
  if (!cityName) return undefined;
  const normalizedTarget = normalizeSearchText(cityName);
  if (!normalizedTarget) return undefined;
  return ARGENTINA_TRAVEL_DESTINATIONS.find(
    (dest) => normalizeSearchText(dest.name) === normalizedTarget
  );
}

export function filterArgentinaDestinations(
  query: string,
  kindFilter: "all" | TravelDestinationKind = "all"
): TravelDestination[] {
  const normalizedQuery = normalizeSearchText(query);

  return ARGENTINA_TRAVEL_DESTINATIONS.filter((dest) => {
    if (kindFilter !== "all" && dest.kind !== kindFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      dest.name,
      dest.province,
      dest.parentCity || "",
      dest.code,
      ...(dest.aliases || []),
    ]
      .map(normalizeSearchText)
      .join(" ");

    return haystack.includes(normalizedQuery);
  });
}

export function countActiveProfilesNearDestination(
  profiles: ReadonlyArray<{
    isCurrentUser?: boolean;
    coordinates?: { lat: number; lng: number } | null;
  }>,
  destination: TravelDestination
): number {
  if (!profiles || profiles.length === 0) return 0;

  let count = 0;
  for (const profile of profiles) {
    if (profile.isCurrentUser) continue;
    const coords = profile.coordinates;
    if (!coords || typeof coords.lat !== "number" || typeof coords.lng !== "number") {
      continue;
    }
    const dist = calculateHaversineDistance(
      destination.coords.lat,
      destination.coords.lng,
      coords.lat,
      coords.lng
    );
    if (dist <= destination.radiusMeters) {
      count += 1;
    }
  }
  return count;
}

const MONTHS_SHORT: Record<SupportedLanguage, readonly string[]> = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

function parseLocalIsoDate(isoDate?: string | null): { day: number; monthIdx: number } | null {
  if (!isoDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return null;
  return { day, monthIdx };
}

export function formatTripDateRange(
  arrivalDate?: string | null,
  departureDate?: string | null,
  language: SupportedLanguage = "es"
): string {
  const start = parseLocalIsoDate(arrivalDate);
  const end = parseLocalIsoDate(departureDate);
  const months = MONTHS_SHORT[language] || MONTHS_SHORT.es;

  if (start && end) {
    if (start.monthIdx === end.monthIdx) {
      if (start.day === end.day) {
        return `${start.day} ${months[start.monthIdx]}`;
      }
      return `${start.day}–${end.day} ${months[start.monthIdx]}`;
    }
    return `${start.day} ${months[start.monthIdx]}–${end.day} ${months[end.monthIdx]}`;
  }

  if (start) {
    return `${pickLang(language, "Desde", "From", "Desde")} ${start.day} ${months[start.monthIdx]}`;
  }

  if (end) {
    return `${pickLang(language, "Hasta", "Until", "Até")} ${end.day} ${months[end.monthIdx]}`;
  }

  return "";
}
