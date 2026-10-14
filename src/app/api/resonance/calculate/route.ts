import { NextRequest, NextResponse } from "next/server";
import { UserDesireMap } from "@/types/vessel";
import {
  calculateSymmetricResonance,
  validateDesireMapIntegrity,
} from "@/lib/resonance/resonanceService";

interface ResonanceRequestBody {
  myDesireMap: UserDesireMap;
  targetDesireMap: UserDesireMap;
}

// In-memory rate limiting simple (máximo 30 consultas por hora por usuario)
const rateLimitMap = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hora

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(userId, { count: 1, windowStart: now });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const body: ResonanceRequestBody = await req.json();
    const { myDesireMap, targetDesireMap } = body;

    if (!myDesireMap?.userId || !targetDesireMap?.userId) {
      return NextResponse.json(
        { success: false, error: "MISSING_REQUIRED_FIELDS: Se requieren ambos mapas de deseo." },
        { status: 400 }
      );
    }

    // 1. Verificación de Límite de Frecuencia (Rate Limit)
    if (!checkRateLimit(myDesireMap.userId)) {
      return NextResponse.json(
        {
          success: false,
          error: "RATE_LIMIT_EXCEEDED: Límite de 30 consultas de resonancia por hora alcanzado.",
        },
        { status: 429 }
      );
    }

    // 2. Defensas Anti-Sondeo (Anti-Probing Defenses: Ley 25.326)
    const myIntegrityCheck = validateDesireMapIntegrity(myDesireMap, 0.7);
    if (!myIntegrityCheck.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: myIntegrityCheck.reason || "ANTI_PROBING_DETECTED",
        },
        { status: 400 }
      );
    }

    const targetIntegrityCheck = validateDesireMapIntegrity(targetDesireMap, 0.7);
    if (!targetIntegrityCheck.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: targetIntegrityCheck.reason || "ANTI_PROBING_DETECTED_TARGET",
        },
        { status: 400 }
      );
    }

    // 3. Cálculo Simétrico en Servidor
    const resonance = calculateSymmetricResonance(myDesireMap, targetDesireMap, {
      maxYesThresholdRatio: 0.7,
    });

    return NextResponse.json({
      success: true,
      resonance,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "INTERNAL_ERROR: Error al calcular la resonancia simétrica." },
      { status: 500 }
    );
  }
}
