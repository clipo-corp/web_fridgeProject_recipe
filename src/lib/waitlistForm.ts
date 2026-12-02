/**
 * Launch-notice sign-up, handled by Netlify Forms (no server of ours involved).
 * Netlify finds the form from the hidden static copy in index.html (same name and fields),
 * then stores each submission in the Netlify dashboard. The React form posts the same fields
 * as application/x-www-form-urlencoded to "/".
 */
export const waitlistFormName = "launch-waitlist";
export const waitlistHoneypotField = "bot-field";
/** Bumped whenever the consent sentence changes, so each submission records what was shown. */
export const waitlistConsentVersion = "2026-12-03-draft";

export type WaitlistInput = {
  readonly email: string;
  readonly consent: boolean;
  readonly language: "ko" | "en";
  /** Honeypot: real people leave it empty. */
  readonly botField: string;
};

export type WaitlistValidation = "ok" | "invalid-email" | "need-consent" | "bot";

// Deliberately simple: one "@", something on each side, a dot in the domain, no spaces.
const emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateWaitlist(input: WaitlistInput): WaitlistValidation {
  if (input.botField.trim().length > 0) {
    return "bot";
  }
  if (!emailShape.test(input.email.trim()) || input.email.trim().length > 254) {
    return "invalid-email";
  }
  if (!input.consent) {
    return "need-consent";
  }
  return "ok";
}

export function encodeWaitlistBody(input: WaitlistInput): string {
  const params = new URLSearchParams();
  params.set("form-name", waitlistFormName);
  params.set(waitlistHoneypotField, input.botField);
  params.set("email", input.email.trim());
  params.set("consent", input.consent ? "yes" : "no");
  params.set("consent-version", waitlistConsentVersion);
  params.set("lang", input.language);
  return params.toString();
}

export async function submitWaitlist(input: WaitlistInput): Promise<WaitlistValidation | "sent" | "failed"> {
  const validation = validateWaitlist(input);
  if (validation === "bot") {
    // Pretend it worked so bots learn nothing; nothing is sent.
    return "sent";
  }
  if (validation !== "ok") {
    return validation;
  }
  try {
    const response = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: encodeWaitlistBody(input),
    });
    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
