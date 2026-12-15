import { demoFields, demoForm, type DemoPayload } from '../../../content/demo-form.ts';

export const runtime = 'nodejs';
const reply = (body: object, status: number) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Same destination and JSON keys used by the published Firstpass form. No local lead storage. */
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get('host'))
        throw new Error('Origin mismatch');
    } catch {
      return reply({ success: false, error: 'Request origin is not allowed.' }, 403);
    }
  }
  if (!request.headers.get('content-type')?.includes('application/json'))
    return reply({ success: false, error: 'Send form data as JSON.' }, 415);
  if (Number(request.headers.get('content-length') || 0) > 20000)
    return reply({ success: false, error: 'Request is too large.' }, 413);
  let values: DemoPayload;
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new Error('Missing body');
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let text = '';
    let bytes = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 20000) {
        await reader.cancel();
        return reply({ success: false, error: 'Request is too large.' }, 413);
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
    const input = JSON.parse(text);
    if (
      !input ||
      typeof input !== 'object' ||
      demoFields.some((key) => input[key] !== undefined && typeof input[key] !== 'string')
    )
      throw new Error('Invalid fields');
    values = Object.fromEntries(
      demoFields.map((key) => [key, (input[key] || '').trim()]),
    ) as DemoPayload;
  } catch {
    return reply({ success: false, error: 'Check your form details.' }, 400);
  }
  if (
    !values.firstName ||
    values.firstName.length > 150 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) ||
    values.email.length > 254 ||
    values.organization.length > 200 ||
    values.role.length > 200 ||
    values.message.length > 4000 ||
    (values.orgSize && !demoForm.sizes.some((size) => size === values.orgSize)) ||
    (values.interest && !demoForm.interests.some((interest) => interest === values.interest))
  )
    return reply({ success: false, error: 'Check your form details.' }, 400);
  try {
    const response = await fetch('https://firstpass.ai/send_mail.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
      signal: AbortSignal.timeout(15000),
      cache: 'no-store',
      redirect: 'error',
    });
    const result = await response.json();
    if (!response.ok || result.success !== true)
      return reply(
        { success: false, error: 'Your request could not be sent. Please try again.' },
        502,
      );
    return reply({ success: true }, 200);
  } catch {
    return reply(
      { success: false, error: 'Your request could not be sent. Please try again.' },
      502,
    );
  }
}
