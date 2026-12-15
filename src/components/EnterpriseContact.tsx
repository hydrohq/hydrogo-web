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
      className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-20 lg:py-24 dark:border-[#26262A] dark:bg-[#111113]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="ink-pill">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]" aria-hidden="true" />
            <span>Source-available core &amp; commercial add-ons</span>
          </div>
          <h2 className="mt-4 heading-balance text-3xl font-semibold tracking-[-0.035em] text-[#18181B] sm:text-[2.35rem] sm:leading-[1.1] dark:text-white">
            Source-available core. Commercial add-ons when you need them.
          </h2>
        </div>

        {/* Twin Hairline Comparison Cards */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-7 shadow-[0_10px_30px_-22px_rgba(24,24,27,0.12)] sm:p-8 dark:border-[#26262A] dark:bg-[#09090B]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-[#18181B] dark:text-white">Community Core</h3>
              <span className="font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">PolyForm Shield 1.0.0 · Free</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#0284c7] dark:text-[#38bdf8]">
              Free for personal, agency, client, and SaaS app backends — only restricts reselling HydroGo itself as a competing hosted CMS.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              Self-host on any VPS, container, or bare-metal server without license keys or artificial limits.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-[#18181B] dark:text-zinc-200">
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
                className="text-sm font-semibold text-[#0284c7] hover:underline dark:text-[#38bdf8]"
              >
                View source on GitHub →
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[#18181B]/20 bg-white p-7 shadow-[0_14px_36px_-22px_rgba(24,24,27,0.16)] ring-1 ring-[#18181B]/[0.04] sm:p-8 dark:border-white/15 dark:bg-[#161619] dark:ring-white/[0.04]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-[#18181B] dark:text-white">Enterprise Add-Ons</h3>
              <span className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-0.5 text-[11px] font-medium text-[#52525B] dark:border-[#26262A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                Early Access · Commercial Roadmap
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              Production regional packs and Early Access enterprise add-ons built on HydroGo&apos;s compile-time hooks.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-[#18181B] dark:text-zinc-200">
              <li><strong>In production (`hydro-modules`):</strong> Regional Pack: Turkey (PayTR, iyzico, Shopier, Geliver, Yurtiçi Kargo, BizimHesap)</li>
              <li><strong>Early Access (`enterprise_sso`):</strong> SAML 2.0 SSO (Okta, Entra ID), SCIM 2.0 &amp; SIEM export (Splunk, Datadog)</li>
              <li><strong>Early Access (`enterprise_commerce_global` &amp; messaging):</strong> Shippo, Stripe Tax, Xero sync &amp; Twilio SMS/WhatsApp</li>
              <li>Private signed update gateway &amp; custom architecture rollouts</li>
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a
                href="#contact"
                className="text-sm font-semibold text-[#0284c7] hover:underline dark:text-[#38bdf8]"
              >
                Jump to inquiry form ↓
              </a>
              <a
                href="/integrations"
                className="text-sm font-medium text-[#52525B] hover:text-[#0284c7] dark:text-[#A1A1AA] dark:hover:text-[#38bdf8]"
              >
                Explore all integrations →
              </a>
            </div>
          </div>
        </div>

        {/* Minimal 3-Field Contact Section */}
        <div
          id="contact"
          className="mt-20 grid grid-cols-1 gap-10 border-t border-[#E4E4E7] pt-16 lg:grid-cols-12 lg:gap-16 dark:border-[#26262A]"
        >
          <div className="lg:col-span-5">
            <h3 className="text-2xl font-semibold tracking-[-0.03em] text-[#18181B] dark:text-white">
              Need regional modules or custom setup?
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              Every inquiry goes straight to ArdaLabs. Share your requirements below or write directly.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="mailto:info@ardalabs.dev?subject=HydroGo%20Enterprise%20Inquiry"
                className="font-mono text-sm font-semibold text-[#18181B] underline decoration-[#D4D4D8] underline-offset-4 hover:text-[#0284c7] dark:text-white dark:decoration-[#26262A] dark:hover:text-[#38bdf8]"
              >
                info@ardalabs.dev
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy info@ardalabs.dev"
                className="pressable inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-mono text-xs text-[#52525B] hover:bg-white hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-white"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0284c7] dark:text-[#38bdf8]" aria-hidden="true" />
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
                className="rounded-2xl border border-[#E4E4E7] bg-white p-6 dark:border-[#26262A] dark:bg-[#09090B]"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#18181B] dark:text-white">
                  <Check className="h-4 w-4 text-[#0284c7] dark:text-[#38bdf8]" aria-hidden="true" />
                  <span>Inquiry ready to send</span>
                </div>
                <pre className="mt-4 max-h-40 overflow-auto rounded-xl bg-[#FAFAFA] p-3.5 font-mono text-xs text-[#18181B] dark:bg-[#111113] dark:text-zinc-200">
                  {formattedBody}
                </pre>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a href={mailtoHref} className="pb-btn pb-btn-primary">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Open in Mail App</span>
                  </a>
                  <button type="button" onClick={handleCopyInquiry} className="pb-btn pb-btn-outline">
                    {copiedInquiry ? <Check className="h-4 w-4 text-[#0284c7] dark:text-[#38bdf8]" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    <span>{copiedInquiry ? 'Copied' : 'Copy Brief'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="ml-auto cursor-pointer text-xs font-medium text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white"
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
                      className="block text-xs font-medium text-[#18181B] dark:text-zinc-200"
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
                      className={`mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#52525B]/60 dark:bg-[#09090B] dark:text-white dark:placeholder:text-[#A1A1AA]/60 ${
                        errors.name
                          ? 'border-rose-600 dark:border-rose-400'
                          : 'border-[#E4E4E7] focus:border-[#18181B] dark:border-[#26262A] dark:focus:border-white'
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
                      className="block text-xs font-medium text-[#18181B] dark:text-zinc-200"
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
                      className={`mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#52525B]/60 dark:bg-[#09090B] dark:text-white dark:placeholder:text-[#A1A1AA]/60 ${
                        errors.email
                          ? 'border-rose-600 dark:border-rose-400'
                          : 'border-[#E4E4E7] focus:border-[#18181B] dark:border-[#26262A] dark:focus:border-white'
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
                    className="block text-xs font-medium text-[#18181B] dark:text-zinc-200"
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
                    className={`mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#52525B]/60 dark:bg-[#09090B] dark:text-white dark:placeholder:text-[#A1A1AA]/60 ${
                      errors.details
                        ? 'border-rose-600 dark:border-rose-400'
                        : 'border-[#E4E4E7] focus:border-[#18181B] dark:border-[#26262A] dark:focus:border-white'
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
