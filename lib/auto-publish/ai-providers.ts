import "server-only";

import OpenAI from "openai";
import sharp from "sharp";
import { z } from "zod";

import { generateFeaturedImageWithOpenAi } from "@/lib/agent/image/generate";
import { getOpenAiClient } from "@/lib/agent/openai/client";
import { hasOpenAiApiKey } from "@/lib/agent/openai/env";

/*
 * AI providers for the auto-publisher.
 * - Text (writer + fact-checker): Google Gemini (free tier) when GEMINI_API_KEY
 *   is set, otherwise OpenAI.
 * - Cover images: Cloudflare Workers AI (FLUX.1 schnell, free daily allocation)
 *   when CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_AI_TOKEN are set, otherwise OpenAI.
 */

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";
// "-latest" aliases follow Google's current models, so they keep working when
// older versions are retired for new keys (gemini-2.5-flash already is).
const GEMINI_DEFAULT_MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"];
// Vercel Hobby stops a function at 300 s; leave room for the database writes.
const GEMINI_TOTAL_BUDGET_MS = 230_000;
const GEMINI_CALL_TIMEOUT_MS = 170_000;
const CLOUDFLARE_IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell";

export type TextProvider = "gemini" | "openai";

function geminiKey(): string | null {
  const value = process.env.GEMINI_API_KEY?.trim();
  return value ? value : null;
}

function cloudflareCredentials(): { accountId: string; token: string } | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_AI_TOKEN?.trim();
  return accountId && token ? { accountId, token } : null;
}

export function textProvider(): TextProvider | null {
  if (geminiKey()) return "gemini";
  if (hasOpenAiApiKey()) return "openai";
  return null;
}

export function imageProviderName(): "cloudflare" | "openai" | null {
  if (cloudflareCredentials()) return "cloudflare";
  if (hasOpenAiApiKey()) return "openai";
  return null;
}

let geminiClient: OpenAI | null = null;

function getGeminiClient(): OpenAI {
  if (!geminiClient) {
    geminiClient = new OpenAI({
      apiKey: geminiKey() ?? "",
      baseURL: GEMINI_BASE_URL,
      timeout: GEMINI_CALL_TIMEOUT_MS,
      maxRetries: 0,
    });
  }
  return geminiClient;
}

export type StructuredResult<T> =
  | { ok: true; value: T; usage: { inputTokens: number; outputTokens: number }; provider: TextProvider }
  | { ok: false; error: string };

function describeError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/\s+/g, " ").slice(0, 300);
}

function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new Error("Response was not valid JSON.");
  }
}

async function callGemini<T>(input: {
  instructions: string;
  prompt: string;
  schema: z.ZodType<T>;
  name: string;
  maxOutputTokens: number;
}): Promise<StructuredResult<T>> {
  const client = getGeminiClient();
  const jsonSchema = z.toJSONSchema(input.schema as z.ZodType) as Record<string, unknown>;
  delete jsonSchema.$schema;
  const models = process.env.GEMINI_MODEL?.trim() ? [process.env.GEMINI_MODEL.trim()] : GEMINI_DEFAULT_MODELS;

  const started = Date.now();
  const errors: string[] = [];
  for (const model of models) {
    for (const mode of ["schema", "json"] as const) {
      const remaining = GEMINI_TOTAL_BUDGET_MS - (Date.now() - started);
      if (remaining < 30_000) {
        errors.push("time budget used up");
        return { ok: false, error: `Gemini request failed: ${errors.join(" | ")}`.slice(0, 600) };
      }
      try {
        const response = await client.chat.completions.create(
          {
            model,
            max_tokens: input.maxOutputTokens,
            // Low thinking keeps each step well inside the time limit, and
            // stops hidden reasoning from eating the output token budget.
            ...(mode === "schema" ? { reasoning_effort: "low" as const } : {}),
            messages: [
              { role: "system", content: input.instructions },
              {
                role: "user",
                content:
                  mode === "schema"
                    ? input.prompt
                    : `${input.prompt}\n\nReply with ONE JSON object only, matching this JSON Schema exactly:\n${JSON.stringify(jsonSchema)}`,
              },
            ],
            response_format:
              mode === "schema"
                ? { type: "json_schema", json_schema: { name: input.name, schema: jsonSchema, strict: true } }
                : { type: "json_object" },
          },
          { timeout: Math.min(GEMINI_CALL_TIMEOUT_MS, remaining - 10_000) },
        );
        const content = response.choices[0]?.message?.content ?? "";
        const finish = response.choices[0]?.finish_reason;
        let json: unknown;
        try {
          json = extractJson(content);
        } catch {
          errors.push(`${model}/${mode}: reply was not JSON${finish === "length" ? " (cut off at the token limit)" : ""}`);
          continue;
        }
        const parsed = input.schema.safeParse(json);
        if (!parsed.success) {
          errors.push(
            `${model}/${mode}: wrong format (${parsed.error.issues
              .slice(0, 3)
              .map((issue) => `${issue.path.join(".")} ${issue.message}`)
              .join("; ")})`,
          );
          continue;
        }
        return {
          ok: true,
          value: parsed.data,
          provider: "gemini",
          usage: {
            inputTokens: response.usage?.prompt_tokens ?? 0,
            outputTokens: response.usage?.completion_tokens ?? 0,
          },
        };
      } catch (error) {
        const status = (error as { status?: number }).status;
        errors.push(`${model}/${mode}: ${status ?? ""} ${describeError(error).slice(0, 160)}`.trim());
        // Bad key: stop here.
        if (status === 401 || status === 403) {
          return { ok: false, error: `Gemini request failed (${model}): ${describeError(error)}` };
        }
        // Rate limit (each model has its own free quota), unknown model,
        // overloaded, or timed out: try the next model.
        if (status === 429 || status === 404 || status === 503 || status === 500 || status === undefined) break;
        // Anything else (e.g. 400 with the strict schema): retry in plain JSON mode.
      }
    }
  }
  return { ok: false, error: `Gemini request failed: ${errors.join(" | ")}`.slice(0, 600) };
}

async function callOpenAi<T>(input: {
  model: string;
  instructions: string;
  prompt: string;
  schema: z.ZodType<T>;
  name: string;
  maxOutputTokens: number;
}): Promise<StructuredResult<T>> {
  const { zodTextFormat } = await import("openai/helpers/zod");
  try {
    const response = await getOpenAiClient().responses.parse({
      model: input.model,
      max_output_tokens: input.maxOutputTokens,
      instructions: input.instructions,
      input: [{ role: "user", content: [{ type: "input_text", text: input.prompt }] }],
      text: { format: zodTextFormat(input.schema as never, input.name) },
    } as never);
    const parsed = (response as { output_parsed?: T | null }).output_parsed;
    if (!parsed) return { ok: false, error: "The model returned no usable output." };
    const usage = (response as { usage?: { input_tokens?: number; output_tokens?: number } }).usage;
    return {
      ok: true,
      value: parsed,
      provider: "openai",
      usage: { inputTokens: usage?.input_tokens ?? 0, outputTokens: usage?.output_tokens ?? 0 },
    };
  } catch (error) {
    return { ok: false, error: `OpenAI request failed: ${describeError(error)}` };
  }
}

/** Structured JSON generation with the configured text provider. */
export async function generateStructured<T>(input: {
  openAiModel: string;
  instructions: string;
  prompt: string;
  schema: z.ZodType<T>;
  name: string;
  maxOutputTokens: number;
}): Promise<StructuredResult<T>> {
  const provider = textProvider();
  if (provider === "gemini") return callGemini(input);
  if (provider === "openai") return callOpenAi({ ...input, model: input.openAiModel });
  return { ok: false, error: "No AI text provider configured (set GEMINI_API_KEY or OPENAI_API_KEY)." };
}

/** Generates a landscape cover image (returned before standard processing). */
export async function generateCoverImage(
  prompt: string,
): Promise<{ ok: true; buffer: Buffer; provider: string } | { ok: false; message: string }> {
  const cloudflare = cloudflareCredentials();
  if (cloudflare) {
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${cloudflare.accountId}/ai/run/${CLOUDFLARE_IMAGE_MODEL}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${cloudflare.token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: prompt.slice(0, 2000), steps: 8 }),
          signal: AbortSignal.timeout(120_000),
        },
      );
      const body = (await response.json().catch(() => null)) as
        | { success?: boolean; result?: { image?: string }; errors?: Array<{ message?: string }> }
        | null;
      const image = body?.result?.image;
      if (!response.ok || !image) {
        const reason = body?.errors?.map((error) => error.message).join("; ") || `HTTP ${response.status}`;
        return { ok: false, message: `Cloudflare image generation failed: ${reason.slice(0, 200)}` };
      }
      // FLUX schnell returns a square image: crop the centre to 16:9.
      const buffer = await sharp(Buffer.from(image, "base64"))
        .resize(1536, 864, { fit: "cover", position: "attention" })
        .png()
        .toBuffer();
      return { ok: true, buffer, provider: "cloudflare" };
    } catch (error) {
      return { ok: false, message: `Cloudflare image generation failed: ${describeError(error)}` };
    }
  }

  if (hasOpenAiApiKey()) {
    const generated = await generateFeaturedImageWithOpenAi(prompt);
    return generated.ok
      ? { ok: true, buffer: generated.result.buffer, provider: "openai" }
      : { ok: false, message: generated.message };
  }

  return { ok: false, message: "No image provider configured (set CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_AI_TOKEN or OPENAI_API_KEY)." };
}
