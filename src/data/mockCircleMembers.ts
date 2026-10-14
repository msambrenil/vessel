import { CircleMember } from "@/types/vessel";

export const MOCK_CIRCLE_MEMBERS: CircleMember[] = [
  {
    partnerId: "vessel-01",
    partnerCodename: "KLAUS_030",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
    category: "repeat",
    addedAt: Date.now() - 1000 * 60 * 60 * 24 * 2, // Hace 2 días
    notes: "Pacto de alta química en Saavedra. Ambos confirmamos repetir a la mañana siguiente.",
    pactId: "pact-mock-01",
  },
  {
    partnerId: "vessel-03",
    partnerCodename: "VOID_MONOLITH",
    avatarUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80",
    category: "repeat",
    addedAt: Date.now() - 1000 * 60 * 60 * 24 * 5, // Hace 5 días
    notes: "Sesión en Alberdi. Código de honor impecable y coincidencia total matutina.",
    pactId: "pact-mock-03",
  },
  {
    partnerId: "vessel-02",
    partnerCodename: "RECEPTOR_V",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
    category: "friendship",
    addedAt: Date.now() - 1000 * 60 * 60 * 24 * 7, // Hace 7 días
    notes: "Muy buena onda y química. Decidimos quedar conectados como amigos de confianza.",
    pactId: "pact-mock-02",
  },
  {
    partnerId: "vessel-04",
    partnerCodename: "AMBER_PULSE",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
    category: "friendship",
    addedAt: Date.now() - 1000 * 60 * 60 * 24 * 12, // Hace 12 días
    notes: "Previa con birra en terraza de Macrocentro. Vínculo abierto y de confianza mutua.",
    pactId: "pact-mock-04",
  },
];
