'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  demoFields,
  demoForm,
  demoContextFromSearch,
  demoSizeLabels,
  type DemoPayload,
} from '@/content/demo-form';
import { site } from '@/content/firstpass';
import { Icon } from '@/components/shared/icon';

function revealField(control: HTMLElement) {
  control.closest('.demo-field')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

export function DemoRequestForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'error' | 'success'>('idle');
  // Read the URL once before enabling the form. Edits and retries keep the user's choice.
  const [context, setContext] = useState<ReturnType<typeof demoContextFromSearch> | null>(
    null,
  );
  const ready = context !== null;
  const initialInterest = context?.interest;
  const initialMessage = context?.message;
  useEffect(() => setContext(demoContextFromSearch(window.location.search)), []);
  const [error, setError] = useState('');
  const [nameInvalid, setNameInvalid] = useState(false);
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [includedDetails, setIncludedDetails] = useState(0);
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!result.current || (state !== 'success' && state !== 'error')) return;
    result.current.focus({ preventScroll: true });
    result.current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [state]);
  const showInvalid = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const field = event.target;
    if (!(field instanceof HTMLInputElement)) return;
    if (field.name === 'firstName') setNameInvalid(true);
    if (field.name === 'email') setEmailInvalid(true);
    setError('');
    if (field !== event.currentTarget.querySelector('input:invalid')) return;
    // Wait for both messages to render before positioning the full field under the header.
    requestAnimationFrame(() => {
      field.focus({ preventScroll: true });
      revealField(field);
    });
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'sending') return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = Object.fromEntries(
      demoFields.map((key) => [key, String(values.get(key) || '').trim()]),
    ) as DemoPayload;
    setState('sending');
    setError('');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/api/request-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || data.success !== true)
        throw new Error(data.error || 'Your request could not be sent. Please try again.');
      setState('success');
    } catch {
      setError(
        controller.signal.aborted
          ? 'The connection timed out. We couldn’t confirm delivery. Your details are still here.'
          : 'Your request could not be sent. Your details are still here. Please try again.',
      );
      setState('error');
    } finally {
      window.clearTimeout(timeout);
    }
  };
  if (state === 'success')
    return (
      <div
        className="demo-form-card demo-form-success"
        ref={result}
        tabIndex={-1}
        role="status"
        aria-labelledby="demo-confirmation"
      >
        <span className="demo-success-mark">
          <Icon name="check" size={28} />
        </span>
        <h2 id="demo-confirmation">Request received.</h2>
        <p>Your demo request has been sent.</p>
        <a className="button button-primary" href="/platform">
          Explore the Platform
          <Icon name="plus" size={16} />
        </a>
      </div>
    );
  const messageField = (
    <div className="demo-field demo-field-full">
      <label htmlFor="demo-message">
        {initialMessage ? 'Demo focus (optional)' : 'Additional context'}
      </label>
      <p className="demo-field-hint" id="demo-message-hint">
        Please leave out patient information.
      </p>
      <textarea
        id="demo-message"
        aria-describedby="demo-message-hint"
        name="message"
        defaultValue={initialMessage ?? ''}
        rows={initialMessage ? 3 : 4}
        maxLength={4000}
        placeholder="What would you like to see in the demo?"
      />
    </div>
  );
  const topicField = (
    <div className="demo-field demo-select">
      <label htmlFor="demo-interest">Demo topic{initialInterest ? ' (optional)' : ''}</label>
      <select id="demo-interest" name="interest" defaultValue={initialInterest ?? ''}>
        <option value="">{initialInterest ? 'No preference' : 'Select a topic'}</option>
        {demoForm.interests.map((interest) => (
          <option key={interest} value={interest}>
            {interest === 'Analytics & Dashboards' ? 'Analytics & Visibility' : interest}
          </option>
        ))}
      </select>
    </div>
  );
  return (
    <form
      id="demo-form"
      className="demo-form-card"
      method="post"
      onSubmit={submit}
      onInvalid={showInvalid}
      onFocus={(event) => revealField(event.target)}
      aria-label={demoForm.title}
      aria-busy={state === 'sending'}
    >
      <div className="demo-form-heading">
        <h2 id="demo-details">Your details</h2>
        <p>Fields marked * are required.</p>
      </div>
      <fieldset aria-labelledby="demo-details" disabled={!ready || state === 'sending'}>
        <div className="demo-form-fields">
          <div className="demo-field">
            <label htmlFor="demo-name">
              Full name <span aria-hidden="true">*</span>
            </label>
            <input
              id="demo-name"
              name="firstName"
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              required
              pattern={String.raw`.*\S.*`}
              maxLength={150}
              aria-invalid={nameInvalid || undefined}
              aria-describedby={nameInvalid ? 'demo-name-error' : undefined}
              onChange={(event) => {
                if (event.currentTarget.validity.valid) setNameInvalid(false);
              }}
            />
            {nameInvalid && (
              <p className="demo-field-error" id="demo-name-error" role="alert">
                Enter your full name.
              </p>
            )}
          </div>
          <div className="demo-field">
            <label htmlFor="demo-email">
              Work email <span aria-hidden="true">*</span>
            </label>
            <input
              id="demo-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              pattern={String.raw`[^\s@]+@[^\s@]+\.[^\s@]+`}
              maxLength={254}
              aria-invalid={emailInvalid || undefined}
              aria-describedby={emailInvalid ? 'demo-email-error' : undefined}
              onChange={(event) => {
                if (event.currentTarget.validity.valid) setEmailInvalid(false);
              }}
            />
            {emailInvalid && (
              <p className="demo-field-error" id="demo-email-error" role="alert">
                Enter a work email like name@example.com.
              </p>
            )}
          </div>
          {initialInterest && topicField}
          {initialMessage && messageField}
        </div>
        <details
          className="demo-optional-fields"
          onToggle={({ currentTarget }) => {
            // A collapsed disclosure still contributes its nonempty values to FormData.
            if (currentTarget.open) return;
            const fields = currentTarget.querySelectorAll<
              HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >('input, select, textarea');
            setIncludedDetails(
              Array.from(fields).filter((field) => field.value.trim()).length,
            );
          }}
        >
          <summary>
            <span>
              Add details (optional)
              {includedDetails > 0 && (
                <span className="demo-details-count">
                  {includedDetails} {includedDetails === 1 ? 'field' : 'fields'} included
                </span>
              )}
            </span>
            <Icon name="down" size={20} />
          </summary>
          <div className="demo-form-fields">
            <div className="demo-field">
              <label htmlFor="demo-company">Company name</label>
              <input
                id="demo-company"
                name="organization"
                autoComplete="organization"
                maxLength={200}
              />
            </div>
            <div className="demo-field">
              <label htmlFor="demo-role">Your role</label>
              <input
                id="demo-role"
                name="role"
                autoComplete="organization-title"
                maxLength={200}
              />
            </div>
            <div
              className={`demo-field demo-select${initialInterest ? ' demo-field-full' : ''}`}
            >
              <label htmlFor="demo-size">Organization size (employees)</label>
              <select id="demo-size" name="orgSize" defaultValue="">
                <option value="">Select size</option>
                {demoForm.sizes.map((size) => (
                  <option key={size} value={size}>
                    {demoSizeLabels[size]}
                  </option>
                ))}
              </select>
            </div>
            {!initialInterest && topicField}
            {!initialMessage && messageField}
          </div>
        </details>
      </fieldset>
      {error && (
        <div className="demo-form-error" ref={result} tabIndex={-1} role="alert">
          {error}
        </div>
      )}
      <button
        className="button button-primary demo-form-submit"
        type="submit"
        disabled={!ready || state === 'sending'}
      >
        {state === 'sending' ? 'Sending…' : site.cta}
        <span className="button-disc" aria-hidden="true">
          {state === 'sending' ? (
            <span className="demo-submit-spinner" />
          ) : (
            <Icon name="plus" size={16} />
          )}
        </span>
      </button>
      <p className="demo-form-privacy">
        By submitting, you agree to our{' '}
        <a
          href="https://firstpass.ai/#/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
        >
          Privacy Policy
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </p>
      <noscript>
        <p>Enable JavaScript to send your demo request.</p>
      </noscript>
    </form>
  );
}
