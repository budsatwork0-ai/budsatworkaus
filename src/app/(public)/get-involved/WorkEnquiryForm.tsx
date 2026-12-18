'use client';

/**
 * "Interested in working with us?" on /get-involved.
 * Rendered only when NEXT_PUBLIC_SERVICES_REFRESH=1, same flag as the services refresh.
 * NEXT_PUBLIC_* is inlined at build time, so a redeploy is required after changing it.
 */

import { useState, type FormEvent } from 'react';
import { brand } from '@/app/ui/theme';
import { getActivePublicAnalyticsSessionId } from '@/lib/analytics/public';
import {
  GET_INVOLVED_ROLES,
  collectEnquiryErrors,
  type EnquiryField,
  type GetInvolvedRole,
} from '@/lib/leads/get-involved-enquiry';

export const GET_INVOLVED_ENQUIRY_ENABLED = process.env.NEXT_PUBLIC_SERVICES_REFRESH === '1';

type Status = 'idle' | 'sending' | 'success' | 'error';

export function WorkEnquiryForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<GetInvolvedRole | ''>('');
  const [errors, setErrors] = useState<Partial<Record<EnquiryField, string>>>({});
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [thanksName, setThanksName] = useState('');

  if (!GET_INVOLVED_ENQUIRY_ENABLED) return null;

  function clearField(field: EnquiryField) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    const nextErrors = collectEnquiryErrors({ name, phone, role });
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) {
      const first = (['name', 'phone', 'role'] as const).find((field) => nextErrors[field]);
      const focusId = first === 'role' ? 'enquiry-role-participant' : first ? `enquiry-${first}` : '';
      if (focusId) document.getElementById(focusId)?.focus();
      return;
    }

    setStatus('sending');
    const submittedName = name.trim().replace(/\s+/g, ' ');

    try {
      const res = await fetch('/api/leads/get-involved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: submittedName,
          phone: phone.trim(),
          role,
          session_id: getActivePublicAnalyticsSessionId(),
          _honey: (event.currentTarget.elements.namedItem('_honey') as HTMLInputElement | null)?.value ?? '',
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string; field?: EnquiryField };
        if (body.field && body.error) {
          setErrors({ [body.field]: body.error });
        }
        setFormError(body.error || 'We could not send that just now. Please try again.');
        setStatus('error');
        return;
      }

      setThanksName(submittedName.split(' ')[0] || submittedName);
      setStatus('success');
    } catch {
      setFormError('We could not send that just now. Please try again.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div
        className="rounded-3xl border bg-white px-5 py-10 text-center shadow-[0_24px_60px_rgba(8,44,37,0.12)] md:px-8"
        style={{ borderColor: brand.border }}
        role="status"
        aria-live="polite"
      >
        <span
          className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full"
          style={{ background: brand.accentSoft, color: brand.accent }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-6 w-6" aria-hidden="true">
            <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <p className="mt-4 text-2xl font-black" style={{ color: brand.text }}>
          Thanks, {thanksName}.
        </p>
        <p className="mt-2 text-base leading-7" style={{ color: brand.muted }}>
          We&apos;ve received your enquiry and will call you back.
        </p>
      </div>
    );
  }

  const sending = status === 'sending';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border bg-white p-5 shadow-[0_24px_60px_rgba(8,44,37,0.12)] md:p-8"
      style={{ borderColor: brand.border }}
    >
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {formError && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700" role="alert">
          {formError}
        </p>
      )}

      <div>
        <label htmlFor="enquiry-name" className="block text-sm font-semibold" style={{ color: brand.text }}>
          Name
        </label>
        <input
          id="enquiry-name"
          name="name"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
          required
          value={name}
          disabled={sending}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
          onChange={(event) => {
            setName(event.target.value);
            clearField('name');
          }}
          className="mt-2 w-full min-h-14 rounded-2xl border bg-[#FFF9EB] px-4 text-base outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60"
          style={{
            borderColor: errors.name ? '#f87171' : brand.border,
            color: brand.text,
            outlineColor: brand.accent,
          }}
        />
        {errors.name && (
          <p id="enquiry-name-error" className="mt-1.5 text-sm font-bold text-red-700">
            {errors.name}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label htmlFor="enquiry-phone" className="block text-sm font-semibold" style={{ color: brand.text }}>
          Phone
        </label>
        <input
          id="enquiry-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          enterKeyHint="next"
          placeholder="0400 000 000"
          required
          value={phone}
          disabled={sending}
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
          onChange={(event) => {
            setPhone(event.target.value);
            clearField('phone');
          }}
          className="mt-2 w-full min-h-14 rounded-2xl border bg-[#FFF9EB] px-4 text-base outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60"
          style={{
            borderColor: errors.phone ? '#f87171' : brand.border,
            color: brand.text,
            outlineColor: brand.accent,
          }}
        />
        {errors.phone && (
          <p id="enquiry-phone-error" className="mt-1.5 text-sm font-bold text-red-700">
            {errors.phone}
          </p>
        )}
      </div>

      <fieldset
        className="mt-5"
        aria-describedby={errors.role ? 'enquiry-role-error' : undefined}
        aria-invalid={errors.role ? true : undefined}
      >
        <legend className="text-sm font-semibold" style={{ color: brand.text }}>
          I am a…
        </legend>
        <div className="mt-2 grid gap-2.5">
          {GET_INVOLVED_ROLES.map((option) => {
            const selected = role === option.value;
            return (
              <label
                key={option.value}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-4 text-base font-semibold"
                style={{
                  borderColor: errors.role && !selected ? '#f87171' : selected ? brand.accent : brand.border,
                  background: selected ? brand.accentSoft : '#fff',
                  color: brand.text,
                }}
              >
                <input
                  id={`enquiry-role-${option.value}`}
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={selected}
                  disabled={sending}
                  onChange={() => {
                    setRole(option.value);
                    clearField('role');
                  }}
                  className="h-5 w-5"
                  style={{ accentColor: brand.accent }}
                />
                {option.label}
              </label>
            );
          })}
        </div>
        {errors.role && (
          <p id="enquiry-role-error" className="mt-1.5 text-sm font-bold text-red-700">
            {errors.role}
          </p>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={sending}
        data-track="get_involved_enquiry_submit"
        data-track-label="Send enquiry"
        className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full px-6 text-base font-semibold text-white shadow-[0_10px_24px_rgba(28,124,84,0.28)] transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ background: brand.accent, outlineColor: brand.accent }}
      >
        {sending ? 'Sending…' : 'Send enquiry'}
      </button>
    </form>
  );
}
