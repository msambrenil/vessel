import "@testing-library/jest-dom/vitest";
import { beforeEach, vi } from "vitest";

// Mock para Web Audio API en entorno DOM sintético
if (typeof window !== "undefined") {
  class MockAudioContext {
    state = "running";
    currentTime = 0;
    destination = {};
    createOscillator() {
      return {
        type: "sine",
        frequency: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          value: 440,
        },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          value: 1,
        },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }
    createBiquadFilter() {
      return {
        type: "lowpass",
        frequency: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          value: 350,
        },
        Q: { setValueAtTime: vi.fn(), value: 1 },
        gain: { setValueAtTime: vi.fn(), value: 0 },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }
    resume() {
      return Promise.resolve();
    }
    close() {
      return Promise.resolve();
    }
  }

  window.AudioContext = MockAudioContext as unknown as typeof AudioContext;
  (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext = MockAudioContext as unknown as typeof AudioContext;

  // Mock para matchMedia
  window.matchMedia =
    window.matchMedia ||
    function () {
      return {
        matches: false,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    };
}

// Mock global de Firebase para pruebas de integración de contextos
vi.mock("@/lib/firebase/config", () => ({
  app: {},
  auth: {
    currentUser: { uid: "test-user-123" },
    onAuthStateChanged: vi.fn((auth, cb) => {
      cb({ uid: "test-user-123" });
      return () => {};
    }),
  },
  db: {},
  storage: {},
  ensureAnonymousSession: vi.fn().mockResolvedValue({ uid: "test-user-123" }),
}));

// Mock global para adaptador de navegación sobre React Router (useRouter, usePathname, useParams, useSearchParams, Link)
vi.mock("@/lib/navigation/router", async () => {
  const React = await import("react");
  const MockLink = ({ children, href, to, prefetch: _prefetch, ...rest }: any) =>
    React.createElement("a", { href: to ?? href ?? "/", ...rest }, children);
  return {
    default: MockLink,
    Link: MockLink,
    useRouter: () => ({
      push: vi.fn(),
      replace: vi.fn(),
      prefetch: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
    }),
    usePathname: () => "/",
    useParams: () => ({}),
    useSearchParams: () => new URLSearchParams(),
  };
});

// Neutralizar rechazo benigno de Happy-DOM al cancelar animaciones Web Animations API
if (
  typeof process !== "undefined" &&
  typeof process.on === "function" &&
  !(process as unknown as { __vesselAbortHandlerAttached?: boolean }).__vesselAbortHandlerAttached
) {
  (process as unknown as { __vesselAbortHandlerAttached?: boolean }).__vesselAbortHandlerAttached = true;
  process.on("unhandledRejection", (reason: any) => {
    if (
      reason?.name === "AbortError" ||
      reason?.message?.includes?.("The animation was canceled")
    ) {
      return;
    }
  });
}

beforeEach(() => {
  if (typeof window !== "undefined") {
    window.localStorage.clear();
  }
  vi.clearAllMocks();
});
