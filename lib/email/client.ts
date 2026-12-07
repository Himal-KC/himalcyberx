import "server-only";

import { Resend } from "resend";

export function getResendApiKey(): string | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  return apiKey || null;
}

export function createResendClient(): Resend | null {
  const apiKey = getResendApiKey();
  if (!apiKey) {
    return null;
  }

  return new Resend(apiKey);
}

let lastEmailError: string | null = null;

/** The most recent email failure in this server instance (shown in the admin). */
export function getLastEmailError(): string | null {
  return lastEmailError;
}

export function logEmailFailure(scope: string, error: unknown): void {
  const described =
    error && typeof error === "object" && "message" in error && typeof (error as { message?: unknown }).message === "string"
      ? String((error as { message: string }).message)
      : error instanceof Error
        ? error.message
        : typeof error === "string"
          ? error
          : "unknown error";
  if (!/completed with \d+ failed recipient/.test(described)) {
    lastEmailError = described.slice(0, 200);
  }

  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      console.error(`[email:${scope}]`, message);
      return;
    }
  }

  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "unknown error";

  console.error(`[email:${scope}]`, message);
}
