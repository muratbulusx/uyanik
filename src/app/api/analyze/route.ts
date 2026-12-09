import Anthropic from "@anthropic-ai/sdk";
import { analyzeWithClaude, aiAvailable, type AiResult } from "../../../lib/ai";
import { maskPersonalData } from "../../../lib/mask";
import { riskFromFlags, runRules, type Lang, type RiskLevel } from "../../../lib/rules";

export const maxDuration = 60;

const MAX_CHARS = 3000;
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

export async function POST(request: Request) {
  let body: { text?: unknown; lang?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const lang: Lang = body.lang === "tr" ? "tr" : "en";
  if (!text) return Response.json({ error: "empty" }, { status: 400 });
  if (text.length > MAX_CHARS) return Response.json({ error: "too_long" }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });

  // Rules run on the original text in memory; nothing is stored.
  const flags = runRules(text, lang);
  const ruleRisk = riskFromFlags(flags);
  const { text: maskedText, masked } = maskPersonalData(text);

  let ai: AiResult | null = null;
  let aiError: string | null = null;
  if (aiAvailable()) {
    try {
      ai = await analyzeWithClaude(maskedText, lang, flags);
      if (!ai) aiError = "no_result";
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) aiError = "ai_busy";
      else if (error instanceof Anthropic.APIError) aiError = "ai_error";
      else aiError = "ai_error";
      console.error("[analyze] AI step failed:", error instanceof Error ? error.message : error);
    }
  } else {
    aiError = "ai_off";
  }

  // The final level never goes below what the rules found.
  let risk = ruleRisk;
  if (ai && RANK[VERDICT_RISK[ai.verdict]] > RANK[risk]) risk = VERDICT_RISK[ai.verdict];

  return Response.json({ risk, ruleRisk, flags, ai, aiError, masked, maskedText });
}
