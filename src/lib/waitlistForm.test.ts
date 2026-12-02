import { afterEach, describe, expect, it, vi } from "vitest";
import {
  encodeWaitlistBody,
  submitWaitlist,
  validateWaitlist,
  waitlistConsentVersion,
  waitlistFormName,
  type WaitlistInput,
} from "./waitlistForm";

const base: WaitlistInput = { email: "reader@example.org", consent: true, language: "en", botField: "" };

describe("launch waitlist form", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("needs a plausible e-mail and the consent box", () => {
    expect(validateWaitlist(base)).toBe("ok");
    expect(validateWaitlist({ ...base, email: "not-an-email" })).toBe("invalid-email");
    expect(validateWaitlist({ ...base, email: "a@b" })).toBe("invalid-email");
    expect(validateWaitlist({ ...base, consent: false })).toBe("need-consent");
  });

  it("treats a filled honeypot as a bot and sends nothing", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(validateWaitlist({ ...base, botField: "x" })).toBe("bot");
    await expect(submitWaitlist({ ...base, botField: "x" })).resolves.toBe("sent");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts the Netlify form fields, including what consent was shown", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchSpy);
    await expect(submitWaitlist({ ...base, email: "  reader@example.org " , language: "ko" })).resolves.toBe("sent");
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/");
    expect(init.method).toBe("POST");
    const body = new URLSearchParams(String(init.body));
    expect(body.get("form-name")).toBe(waitlistFormName);
    expect(body.get("email")).toBe("reader@example.org");
    expect(body.get("consent")).toBe("yes");
    expect(body.get("consent-version")).toBe(waitlistConsentVersion);
    expect(body.get("lang")).toBe("ko");
    expect(body.get("bot-field")).toBe("");
  });

  it("does not post when consent is missing, and reports a failed request", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({ ok: false });
    vi.stubGlobal("fetch", fetchSpy);
    await expect(submitWaitlist({ ...base, consent: false })).resolves.toBe("need-consent");
    expect(fetchSpy).not.toHaveBeenCalled();
    await expect(submitWaitlist(base)).resolves.toBe("failed");
  });

  it("keeps the encoded body free of extra fields", () => {
    const keys = [...new URLSearchParams(encodeWaitlistBody(base)).keys()].sort();
    expect(keys).toEqual(["bot-field", "consent", "consent-version", "email", "form-name", "lang"]);
  });
});
