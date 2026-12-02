import { useId, useState, type FormEvent } from "react";
import type { UiLanguage } from "../../lib/languageStorage";
import { submitWaitlist, waitlistFormName, waitlistHoneypotField } from "../../lib/waitlistForm";
import { langHref } from "../site/SiteChrome";
import { landingCopy } from "./landingCopy";

type Status = "idle" | "sending" | "sent" | "failed" | "invalid-email" | "need-consent";

/**
 * Launch-notice sign-up (Netlify Forms). Required consent checkbox, honeypot field, and the
 * same field names as the hidden static form in index.html that Netlify reads at deploy time.
 */
export function WaitlistForm({ lang }: { readonly lang: UiLanguage }): JSX.Element {
  const copy = landingCopy[lang].status.waitlist;
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [botField, setBotField] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const id = useId();

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setStatus("sending");
    const result = await submitWaitlist({ email, consent, language: lang, botField });
    setStatus(result === "ok" || result === "bot" ? "sent" : result);
  };

  const message =
    status === "sent"
      ? copy.sent
      : status === "failed"
        ? copy.failed
        : status === "invalid-email"
          ? copy.invalidEmail
          : status === "need-consent"
            ? copy.needConsent
            : "";

  return (
    <div className="lp-card lp-waitlist">
      <div>
        <h3 className="lp-h3">{copy.title}</h3>
        <p className="lp-body">{copy.body}</p>
      </div>
      {status === "sent" ? (
        <p className="lp-waitlist__done" role="status">
          {copy.sent}
        </p>
      ) : (
        <form
          className="lp-waitlist__form"
          name={waitlistFormName}
          method="POST"
          data-netlify="true"
          netlify-honeypot={waitlistHoneypotField}
          onSubmit={(event) => void onSubmit(event)}
          noValidate
        >
          <input type="hidden" name="form-name" value={waitlistFormName} />
          <p className="lp-waitlist__honeypot" aria-hidden="true">
            <label>
              {copy.honeypotLabel}
              <input
                name={waitlistHoneypotField}
                tabIndex={-1}
                autoComplete="off"
                value={botField}
                onChange={(event) => setBotField(event.target.value)}
              />
            </label>
          </p>
          <div className="lp-waitlist__row">
            <label className="lp-visually-hidden" htmlFor={`${id}-email`}>
              {copy.emailLabel}
            </label>
            <input
              id={`${id}-email`}
              className="lp-input"
              type="email"
              name="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder={copy.emailPlaceholder}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={status === "invalid-email"}
              aria-describedby={`${id}-msg`}
            />
            <button className="lp-button" type="submit" disabled={status === "sending"}>
              {status === "sending" ? copy.submitting : copy.submit}
            </button>
          </div>
          <label className="lp-consent">
            <input
              type="checkbox"
              name="consent"
              value="yes"
              required
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              aria-invalid={status === "need-consent"}
            />
            <span>
              {copy.consentBefore}
              <a className="lp-link" href={langHref("/privacy", lang, "#waitlist")}>
                {copy.consentLink}
              </a>
              {copy.consentAfter}
            </span>
          </label>
          <p id={`${id}-msg`} className="lp-waitlist__msg" role="status" aria-live="polite">
            {message}
          </p>
        </form>
      )}
    </div>
  );
}
