import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { CONTACT_INFO } from '../data/content';

const PROJECT_SCOPES = [
  'Web Development',
  'Mobile & Software',
  'Travel & Hospitality',
  'Academic & Technical',
  'Digital & Creative',
] as const;

interface FormValues {
  name: string;
  email: string;
  phone: string;
  scope: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactSection() {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    scope: PROJECT_SCOPES[0],
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!values.name.trim() || values.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!values.message.trim() || values.message.trim().length < 10) {
      next.message = 'Please share a short project description (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildWhatsAppUrl = (v: FormValues): string => {
    const lines = [
      '*New Inquiry — SmartWhizz Solutions*',
      '',
      `*Service:* ${v.scope}`,
      `*Name:* ${v.name.trim()}`,
      `*Email:* ${v.email.trim()}`,
      ...(v.phone.trim() ? [`*Phone / WhatsApp:* ${v.phone.trim()}`] : []),
      '',
      '*Project Details:*',
      v.message.trim(),
    ];
    return `${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate() || submitting) return;

    setSubmitting(true);
    setSubmitError(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20000);

    try {
      const formData = new FormData();
      formData.append('name', values.name.trim());
      formData.append('email', values.email.trim());
      formData.append('phone', values.phone.trim() || 'Not provided');
      formData.append('service', values.scope);
      formData.append('message', values.message.trim());
      formData.append('_subject', `New Inquiry: ${values.scope} — ${values.name.trim()}`);
      formData.append('_replyto', values.email.trim());
      formData.append('_template', 'table');

      const response = await fetch(
        'https://formsubmit.co/ajax/8c2cbb5577e463016851be26dd513b62',
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
          },
          body: formData,
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new Error('Failed to send inquiry.');
      }

      const data = await response.json().catch(() => null);
      if (data && (data.success === false || data.success === 'false')) {
        throw new Error(data.message || 'Failed to send inquiry.');
      }

      setSubmitted(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setSubmitError(
          'The request took too long to confirm. Your inquiry may still have been delivered—if needed, please also reach us on WhatsApp.',
        );
      } else {
        setSubmitError(
          'Could not send the email right now. Please try again or reach us directly on WhatsApp.',
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmitError(null);
    setValues({
      name: '',
      email: '',
      phone: '',
      scope: PROJECT_SCOPES[0],
      message: '',
    });
    setErrors({});
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 border-t border-[#E4E4E7] bg-white/94 py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left column: Official contact channels */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#DC2626]">Contact Us</p>
            <h2
              id="contact-heading"
              className="mt-3 text-2xl font-semibold tracking-tight text-[#0B0B0D] sm:text-4xl"
            >
              Let&apos;s Talk About Your Project
            </h2>
            <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-[#52525B]">
              Have a question or looking for a quotation? Get in touch with us today.
            </p>

            <div className="mt-8 space-y-5 border-t border-[#E4E4E7] pt-8">
              <div>
                <p className="text-xs font-medium text-[#71717A]">Call Us</p>
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="mt-1 inline-flex items-center gap-2.5 text-base font-medium text-[#0B0B0D] hover:text-[#DC2626] transition-colors font-mono tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                  <span>{CONTACT_INFO.phoneDisplay}</span>
                </a>
              </div>

              <div>
                <p className="text-xs font-medium text-[#71717A]">WhatsApp</p>
                <a
                  href={CONTACT_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-2.5 text-base font-medium text-[#0B0B0D] hover:text-[#DC2626] transition-colors font-mono tabular-nums"
                >
                  <MessageCircle className="h-4 w-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                  <span>{CONTACT_INFO.whatsappDisplay}</span>
                </a>
              </div>

              <div>
                <p className="text-xs font-medium text-[#71717A]">Location</p>
                <div className="mt-1 inline-flex items-center gap-2.5 text-base font-medium text-[#0B0B0D]">
                  <MapPin className="h-4 w-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                  <span>{CONTACT_INFO.location}</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#71717A]">Facebook</p>
                <a
                  href={CONTACT_INFO.facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-2 text-base font-medium text-[#0B0B0D] hover:text-[#DC2626] transition-colors"
                >
                  <span>{CONTACT_INFO.facebookLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
                </a>
              </div>
            </div>

            <a
              href={CONTACT_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#0B0B0D] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#DC2626] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Chat With Us on WhatsApp</span>
            </a>
          </div>

          {/* Right column: Free quote / inquiry form */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2
                    className="mx-auto h-10 w-10 text-[#DC2626]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-2xl font-semibold text-[#0B0B0D]">
                    Inquiry sent
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#52525B]">
                    Thank you, {values.name}. Your{' '}
                    <span className="text-[#0B0B0D] font-medium">{values.scope}</span>{' '}
                    request has been sent to our team and we will reply to{' '}
                    {values.email} shortly. For faster help, you can also chat with us on
                    WhatsApp at{' '}
                    <span className="font-mono text-[#0B0B0D]">
                      {CONTACT_INFO.whatsappDisplay}
                    </span>
                    .
                  </p>
                  <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href={buildWhatsAppUrl(values)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#DC2626] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Open WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-medium text-[#0B0B0D] transition-colors hover:border-[#0B0B0D] cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <span className="block text-xs font-medium text-[#52525B]">
                      Service needed
                    </span>
                    <div
                      className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3"
                      role="group"
                      aria-label="Service needed"
                    >
                      {PROJECT_SCOPES.map((scope) => {
                        const active = values.scope === scope;
                        return (
                          <button
                            key={scope}
                            type="button"
                            onClick={() => setValues((v) => ({ ...v, scope }))}
                            className={`min-h-[42px] rounded-md border px-2.5 py-2 text-xs font-medium transition-colors text-center cursor-pointer ${
                              active
                                ? 'border-[#0B0B0D] bg-[#0B0B0D] text-white'
                                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#0B0B0D] hover:text-[#0B0B0D]'
                            }`}
                          >
                            {scope}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#0B0B0D]"
                      >
                        Full name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={values.name}
                        onChange={(e) => {
                          setValues((v) => ({ ...v, name: e.target.value }));
                          if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
                        }}
                        placeholder="Your name"
                        className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0B0B0D] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/25 ${
                          errors.name
                            ? 'border-[#DC2626]'
                            : 'border-[#E4E4E7] focus:border-[#0B0B0D]'
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-[#DC2626]" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#0B0B0D]"
                      >
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={values.email}
                        onChange={(e) => {
                          setValues((v) => ({ ...v, email: e.target.value }));
                          if (errors.email) setErrors((er) => ({ ...er, email: undefined }));
                        }}
                        placeholder="you@example.com"
                        className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0B0B0D] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/25 ${
                          errors.email
                            ? 'border-[#DC2626]'
                            : 'border-[#E4E4E7] focus:border-[#0B0B0D]'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#DC2626]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-medium text-[#0B0B0D]"
                    >
                      Phone / WhatsApp <span className="text-[#71717A] font-normal">(optional)</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      autoComplete="tel"
                      value={values.phone}
                      onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
                      placeholder="+94 7X XXX XXXX"
                      className="mt-1.5 w-full rounded-md border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0B0B0D] placeholder:text-[#A1A1AA] focus:border-[#0B0B0D] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#0B0B0D]"
                    >
                      Project details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={values.message}
                      onChange={(e) => {
                        setValues((v) => ({ ...v, message: e.target.value }));
                        if (errors.message) setErrors((er) => ({ ...er, message: undefined }));
                      }}
                      placeholder="Tell us about your project, idea, or the technical assistance you need."
                      className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0B0B0D] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/25 resize-y ${
                        errors.message
                          ? 'border-[#DC2626]'
                          : 'border-[#E4E4E7] focus:border-[#0B0B0D]'
                      }`}
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-[#DC2626]" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <p className="text-xs text-[#DC2626]" role="alert">
                      {submitError}
                    </p>
                  )}

                  <div className="flex flex-col-reverse items-stretch gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <p className="text-center text-xs text-[#71717A] sm:text-left">
                      Get a free quotation tailored to your requirements.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#DC2626] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#B91C1C] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
                    >
                      <span>{submitting ? 'Sending...' : 'Get a Free Quote'}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
