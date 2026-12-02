import "server-only";

import OpenAI from "openai";
import { getOpenAiApiKey } from "@/lib/agent/openai/env";

let client: OpenAI | null | undefined;

export function getOpenAiClient(): OpenAI {
  if (client) {
    return client;
  }

  const apiKey = getOpenAiApiKey();
  if (!apiKey) {
    throw new Error("OPENAI_NOT_CONFIGURED");
  }

  // Fail fast enough to report the error before Vercel's 300s function limit.
  client = new OpenAI({ apiKey, timeout: 240_000, maxRetries: 1 });
  return client;
}

export function resetOpenAiClientForTests(): void {
  client = undefined;
}
