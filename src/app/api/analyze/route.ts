import Anthropic from "@anthropic-ai/sdk";
import { analyzeWithClaude, aiAvailable, type AiResult } from "../../../lib/ai";
import { maskPersonalData } from "../../../lib/mask";
import { riskFromFlags, runRules, type Lang, type RiskLevel } from "../../../lib/rules";
import type { AnalyzeErrorCode, AnalyzeResponse } from "../../../lib/types";

export const maxDuration = 60;

const MAX_CHARS = 3000;

// Simple in-memory rate limit per IP (per server instance).
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

const VERDICT_RISK: Record<AiResult["verdict"], RiskLevel> = {
  likely_scam: "high",
  suspicious: "medium",
  unclear: "medium",
  probably_safe: "low",
};
const RANK: Record<RiskLevel, number> = { low: 0, medium: 1, high: 2 };

function fail(error: AnalyzeErrorCode, status: number) {
  return Response.json({ error }, { status });
}

/** Optional second opinion. Only runs when an API key is configured. */
async function explain(
  maskedText: string,
  lang: Lang,
  flags: ReturnType<typeof runRules>,
): Promise<{ ai: AiResult | null; aiError: string | null }> {
  if (!aiAvailable()) return { ai: null, aiError: "ai_off" };
  try {
    const ai = await analyzeWithClaude(maskedText, lang, flags);
    return { ai, aiError: ai ? null : "no_result" };
  } catch (error) {
    console.error("[analyze] explanation step failed:", error instanceof Error ? error.message : error);
    return { ai: null, aiError: error instanceof Anthropic.RateLimitError ? "ai_busy" : "ai_error" };
  }
}

export async function POST(request: Request) {
  let body: { text?: unknown; lang?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("bad_request", 400);
  }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const lang: Lang = body.lang === "tr" ? "tr" : "en";
  if (!text) return fail("empty", 400);
  if (text.length > MAX_CHARS) return fail("too_long", 400);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) return fail("rate_limited", 429);

  // Rules run on the original text in memory; nothing is stored.
  const flags = runRules(text, lang);
  const ruleRisk = riskFromFlags(flags);
  const { text: maskedText, masked } = maskPersonalData(text);
  const { ai, aiError } = await explain(maskedText, lang, flags);

  // The final level never goes below what the rules found.
  let risk = ruleRisk;
  if (ai && RANK[VERDICT_RISK[ai.verdict]] > RANK[risk]) risk = VERDICT_RISK[ai.verdict];

  const payload: AnalyzeResponse = { risk, ruleRisk, flags, ai, aiError, masked, maskedText };
  return Response.json(payload);
}
