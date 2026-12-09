import { useState, type FormEvent } from 'react';
import { Check, Copy, Send } from 'lucide-react';

interface FieldErrors {
  name?: string;
  email?: string;
  details?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EnterpriseContact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedInquiry, setCopiedInquiry] = useState(false);

  const formattedBody = [
    `Name: ${name.trim()}`,
    `Email: ${email.trim()}`,
    '',
    'Project Scope:',
    details.trim(),
  ].join('\n');

  const mailtoHref = `mailto:info@ardalabs.dev?subject=${encodeURIComponent(
    `HydroGo Enterprise Inquiry — ${name.trim() || 'New Project'}`,
  )}&body=${encodeURIComponent(formattedBody)}`;

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Enter your name (at least 2 characters).';
    }
    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Enter a valid email address (name@company.com).';
    }
    if (details.trim().length < 12) {
      next.details = 'Add at least 12 characters describing what you are building.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    setSubmitted(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('info@ardalabs.dev');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const handleCopyInquiry = async () => {
    try {
      await navigator.clipboard.writeText(formattedBody);
      setCopiedInquiry(true);
      setTimeout(() => setCopiedInquiry(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section
      id="enterprise"
      className="bg-pb-bg py-24 lg:py-32 dark:bg-pb-dark-bg"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="ink-pill font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-pb-cyan" aria-hidden="true" />
            <span>Source-available core &amp; commercial modules</span>
          </div>
          <h2 className="mt-3 heading-balance text-3xl font-semibold tracking-[-0.035em] text-pb-text sm:text-4xl dark:text-white">
            Source-available core. Commercial add-ons when you need them.
          </h2>
        </div>

        {/* Tactile 2-column comparison cards */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="ink-card-sm bg-white p-7 sm:p-8 dark:bg-pb-dark-surface">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-pb-text dark:text-white">Community Core</h3>
              <span className="font-mono text-xs text-pb-hint dark:text-pb-dark-muted">PolyForm Shield 1.0.0 · Free</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-pb-goblue dark:text-pb-cyan">
              Free for personal, agency, client, and SaaS app backends — only restricts reselling HydroGo itself as a competing hosted CMS.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
              Self-host on any VPS, container, or bare-metal server without license keys or artificial limits.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-pb-text dark:text-zinc-200">
              <li>Single Go binary for SQLite WAL, PostgreSQL forced RLS &amp; MySQL / MariaDB</li>
              <li>OpenAPI 3.1 (<code className="font-mono text-[13px]">/api/v1/openapi.json</code>), SSE realtime &amp; <code className="font-mono text-[13px]">@hydrohq/client</code></li>
              <li>Google, GitHub, Apple, Discord, Microsoft OAuth2 + Generic OIDC discovery</li>
              <li>Resend &amp; Postmark HTTP email, Slack/Discord/Telegram alerts, S3/R2 storage</li>
              <li>12 YAML presets, 13-language Studio (including RTL) &amp; embedded Svelte 5 UI</li>
              <li>Public MIT add-ons: <code className="font-mono text-[13px]">hydro-stripe</code>, <code className="font-mono text-[13px]">hydro-paddle</code>, <code className="font-mono text-[13px]">hydro-meilisearch</code></li>
              <li>Core commerce primitives: catalog, variants, atomic stock holds &amp; outbox</li>
              <li>
                Native MCP (<code className="font-mono text-[13px]">stdio</code> &amp;{' '}
                <code className="font-mono text-[13px]">/api/v1/mcp</code>) + SHA-256 hash-chained audit logs
              </li>
              <li>
                Auto-TLS (<code className="font-mono text-[13px]">--ssl=auto</code>), Ed25519 updates &amp; 60s{' '}
                <code className="font-mono text-[13px]">.prev</code> rollback
              </li>
            </ul>
            <div className="mt-7">
              <a
                href="https://github.com/hydrohq/hydrogo"
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-pb-goblue hover:underline dark:text-pb-cyan"
              >
                View source on GitHub →
              </a>
            </div>
          </div>

          <div className="ink-card-sm bg-[#F0F9FF] p-7 sm:p-8 dark:bg-[#18181B]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-pb-text dark:text-white">Enterprise Add-Ons</h3>
              <span className="font-mono text-xs text-pb-goblue dark:text-pb-cyan">Not in Core · Commercial</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
              Global enterprise compliance, logistics, and regional payment packs maintained separately by ArdaLabs.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-pb-text dark:text-zinc-200">
              <li>SAML 2.0 SSO (Okta, Entra ID), SCIM 2.0 provisioning &amp; SIEM export (Splunk, Datadog)</li>
              <li>Shippo multi-carrier (USPS/UPS/FedEx/DHL), Stripe Tax &amp; Xero accounting sync</li>
              <li>Twilio global SMS/WhatsApp + Regional Pack: Turkey (PayTR, iyzico, Shopier, Geliver, BizimHesap)</li>
              <li>Private signed update gateway &amp; custom architecture rollouts</li>
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a
                href="#contact"
                className="text-sm font-semibold text-pb-goblue hover:underline dark:text-pb-cyan"
              >
                Jump to inquiry form ↓
              </a>
              <a
                href="/integrations"
                className="text-sm font-medium text-pb-hint hover:text-pb-goblue dark:text-pb-dark-muted dark:hover:text-pb-cyan"
              >
                Explore all integrations →
              </a>
            </div>
          </div>
        </div>

        {/* Minimal 3-Field Contact Section */}
        <div
          id="contact"
          className="mt-20 grid grid-cols-1 gap-10 border-t border-pb-alt1 pt-16 lg:grid-cols-12 lg:gap-16 dark:border-pb-dark-border"
        >
          <div className="lg:col-span-5">
            <h3 className="text-2xl font-semibold tracking-[-0.03em] text-pb-text dark:text-white">
              Need regional modules or custom setup?
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
              Every inquiry goes straight to ArdaLabs. Share your requirements below or write directly.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="mailto:info@ardalabs.dev?subject=HydroGo%20Enterprise%20Inquiry"
                className="font-mono text-sm font-semibold text-pb-text underline decoration-pb-alt2 underline-offset-4 hover:text-pb-goblue dark:text-white dark:decoration-pb-dark-border dark:hover:text-pb-cyan"
              >
                info@ardalabs.dev
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy info@ardalabs.dev"
                className="pressable inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-mono text-xs text-pb-hint hover:bg-pb-base hover:text-pb-text dark:text-pb-dark-muted dark:hover:bg-pb-dark-surface dark:hover:text-white"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-pb-goblue dark:text-pb-cyan" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-pb-alt1 bg-white p-6 dark:border-pb-dark-border dark:bg-pb-dark-surface"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-pb-text dark:text-white">
                  <Check className="h-4 w-4 text-pb-goblue dark:text-pb-cyan" aria-hidden="true" />
                  <span>Inquiry ready to send</span>
                </div>
                <pre className="mt-4 max-h-40 overflow-auto rounded-lg bg-pb-base p-3.5 font-mono text-xs text-pb-text dark:bg-pb-dark-bg dark:text-zinc-200">
                  {formattedBody}
                </pre>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a href={mailtoHref} className="pb-btn pb-btn-primary">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Open in Mail App</span>
                  </a>
                  <button type="button" onClick={handleCopyInquiry} className="pb-btn pb-btn-outline">
                    {copiedInquiry ? <Check className="h-4 w-4 text-pb-goblue dark:text-pb-cyan" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    <span>{copiedInquiry ? 'Copied' : 'Copy Brief'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="ml-auto cursor-pointer text-xs font-medium text-pb-hint hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white"
                  >
                    Edit message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-pb-text dark:text-zinc-200"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Ada Lovelace"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-pb-text placeholder:text-pb-hint/65 dark:bg-pb-dark-surface dark:text-white dark:placeholder:text-pb-dark-muted/65 ${
                        errors.name
                          ? 'border-rose-600 dark:border-rose-400'
                          : 'border-pb-alt2 focus:border-pb-goblue dark:border-pb-dark-border dark:focus:border-pb-cyan'
                      }`}
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-pb-text dark:text-zinc-200"
                    >
                      Work Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@company.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-pb-text placeholder:text-pb-hint/65 dark:bg-pb-dark-surface dark:text-white dark:placeholder:text-pb-dark-muted/65 ${
                        errors.email
                          ? 'border-rose-600 dark:border-rose-400'
                          : 'border-pb-alt2 focus:border-pb-goblue dark:border-pb-dark-border dark:focus:border-pb-cyan'
                      }`}
                    />
                    {errors.email && (
                      <p id="contact-email-error" className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-details"
                    className="block text-xs font-medium text-pb-text dark:text-zinc-200"
                  >
                    What are you building?
                  </label>
                  <textarea
                    id="contact-details"
                    rows={3}
                    required
                    value={details}
                    onChange={(e) => {
                      setDetails(e.target.value);
                      if (errors.details) setErrors((prev) => ({ ...prev, details: undefined }));
                    }}
                    placeholder="PayTR / iyzico storefront integration, shipping webhooks, or custom rollout..."
                    aria-invalid={Boolean(errors.details)}
                    aria-describedby={errors.details ? 'contact-details-error' : undefined}
                    className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-pb-text placeholder:text-pb-hint/65 dark:bg-pb-dark-surface dark:text-white dark:placeholder:text-pb-dark-muted/65 ${
                      errors.details
                        ? 'border-rose-600 dark:border-rose-400'
                        : 'border-pb-alt2 focus:border-pb-goblue dark:border-pb-dark-border dark:focus:border-pb-cyan'
                    }`}
                  />
                  {errors.details && (
                    <p id="contact-details-error" className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                      {errors.details}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button type="submit" className="pb-btn pb-btn-primary">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Prepare Inquiry</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
