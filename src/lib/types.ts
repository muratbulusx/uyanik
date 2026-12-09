import type { AiResult } from "./ai";
import type { RiskLevel, RuleFlag } from "./rules";

/** Body returned by POST /api/analyze on success. */
export interface AnalyzeResponse {
  risk: RiskLevel;
  ruleRisk: RiskLevel;
  flags: RuleFlag[];
  ai: AiResult | null;
  /** Why the optional explanation step did not run: "ai_off" | "no_result" | "ai_busy" | "ai_error". */
  aiError: string | null;
  masked: Record<string, number>;
  maskedText: string;
}

/** Error codes the API can return; the UI has a string for each. */
export type AnalyzeErrorCode = "empty" | "too_long" | "rate_limited" | "bad_request" | "generic";
