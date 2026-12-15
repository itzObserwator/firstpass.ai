'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { demoFields, demoForm, type DemoPayload } from '@/content/demo-form';
import { Icon } from '@/components/shared/icon';

export function DemoRequestForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'error' | 'success'>('idle');
  const [error, setError] = useState('');
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state === 'success') result.current?.focus();
  }, [state]);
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
    try {
      const response = await fetch('/api/request-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (!response.ok || data.success !== true)
        throw new Error(data.error || 'Your request could not be sent. Please try again.');
      setState('success');
    } catch {
      setError(
        'Your request could not be sent. Your details are still here—please try again.',
      );
      setState('error');
    }
  };
  if (state === 'success')
    return (
      <div
        className="demo-form-card demo-form-success"
        ref={result}
        tabIndex={-1}
        role="status"
      >
        <span className="demo-success-mark">
          <Icon name="check" size={28} />
        </span>
        <h2>Request received.</h2>
        <p>Your demo request has been sent.</p>
        <a className="button button-primary" href="/platform">
          Explore the Platform
          <Icon name="plus" size={16} />
        </a>
      </div>
    );
  return (
    <form
      id="demo-form"
      className="demo-form-card"
      onSubmit={submit}
      aria-label="Request a personalized demo"
      aria-busy={state === 'sending'}
    >
      <div className="demo-form-heading">
        <h2 className="sr-only">Request Demo</h2>
        <p>Fields marked * are required.</p>
      </div>
      <fieldset disabled={state === 'sending'}>
        <legend className="sr-only">Your details</legend>
        <div className="demo-form-fields">
          <div className="demo-field">
            <label htmlFor="demo-name">
              Full Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="demo-name"
              name="firstName"
              autoComplete="name"
              required
              maxLength={150}
            />
          </div>
          <div className="demo-field">
            <label htmlFor="demo-email">
              Work Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="demo-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </div>
          <div className="demo-field">
            <label htmlFor="demo-company">Company Name</label>
            <input
              id="demo-company"
              name="organization"
              autoComplete="organization"
              maxLength={200}
            />
          </div>
          <div className="demo-field">
            <label htmlFor="demo-role">Your Role</label>
            <input
              id="demo-role"
              name="role"
              autoComplete="organization-title"
              maxLength={200}
            />
          </div>
          <div className="demo-field">
            <label htmlFor="demo-size">Organization Size</label>
            <select id="demo-size" name="orgSize" defaultValue="">
              <option value="">Select size</option>
              {demoForm.sizes.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </div>
          <div className="demo-field">
            <label htmlFor="demo-interest">Primary Interest</label>
            <select id="demo-interest" name="interest" defaultValue="">
              <option value="">Select area</option>
              {demoForm.interests.map((interest) => (
                <option key={interest}>{interest}</option>
              ))}
            </select>
          </div>
          <div className="demo-field demo-field-full">
            <label htmlFor="demo-message">
              Additional Context <span className="demo-optional">(optional)</span>
            </label>
            <textarea
              id="demo-message"
              name="message"
              rows={4}
              maxLength={4000}
              placeholder="Tell us about your current patient engagement challenges or goals..."
            />
          </div>
        </div>
      </fieldset>
      {error && (
        <p className="demo-form-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="button button-primary demo-form-submit"
        type="submit"
        disabled={state === 'sending'}
      >
        {state === 'sending' ? 'Sending…' : 'Request Demo'}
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
        </a>
        .
      </p>
      <noscript>
        <p>Enable JavaScript to send your demo request.</p>
      </noscript>
    </form>
  );
}
