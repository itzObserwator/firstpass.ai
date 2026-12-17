import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  agentDemoHref,
  demoContextFromSearch,
  demoForm,
  demoTopicHref,
} from '../content/demo-form.ts';
const { agents } = JSON.parse(
  readFileSync(new URL('../content/platform-depth.json', import.meta.url), 'utf8'),
);
const topics = {
  journey: 'Journey Intelligence',
  engagement: 'Engagement Workflows',
  agents: 'AI Agents',
  analytics: 'Analytics & Dashboards',
  deployment: 'Full Platform Deployment',
  integrations: 'Integration Assessment',
};
const workflows = {
  access: 'Scheduling and waitlist backfill',
  communication: 'Patient communication and appointment confirmations',
  payments: 'Copay collection by text link',
  feedback: 'Patient feedback and follow-up',
  recall: 'Patient recall and rebooking',
};
const demoPaths = new Set([
  '/demo',
  ...Object.keys({ ...topics, ...workflows }).map(demoTopicHref),
  ...agents.map(({ id }) => agentDemoHref(id)),
]);
assert.equal(agentDemoHref('unknown&topic=payments'), demoTopicHref('agents'));
for (const query of ['unknown', 'constructor', 'agent-intake&agent=agent-access']) {
  assert.deepEqual(demoContextFromSearch('?topic=agents&agent=' + query), {
    interest: topics.agents,
    message: '',
  });
}
assert.deepEqual(demoContextFromSearch('?topic=analytics&agent=agent-access'), {
  interest: topics.analytics,
  message: '',
});
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  });
  const invalid = await page.request.post(base + '/api/request-demo', {
    data: { firstName: '', email: 'invalid' },
  });
  assert.equal(
    invalid.status(),
    400,
    'Production API rejects invalid input without forwarding a lead',
  );
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of ['/', '/platform', '/client-stories', '/security']) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
      'light',
    );
    const links = await page
      .locator('a')
      .evaluateAll((els) =>
        els
          .filter((el) => /request.*demo/i.test(el.textContent))
          .map((el) => el.getAttribute('href')),
      );
    assert.ok(
      links.length && links.every((href) => demoPaths.has(href)),
      path + ': all demo CTAs link directly to the local form',
    );
  }
  await page.goto(base + '/platform#integration-directory', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Request an integration assessment' }).click();
  await expect(page).toHaveURL(base + '/demo?topic=integrations');
  await expect(page.getByLabel('Demo topic')).toHaveValue('Integration Assessment');
  await page.locator('.nav-actions a').click();
  await expect(page).toHaveURL(base + '/demo');
  await expect(page.getByRole('form')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(demoForm.title);
  await expect(page.getByLabel('Full Name')).toBeInViewport();
  await expect(page.locator('canvas')).toHaveCount(0);
  const optional = page.locator('.demo-optional-fields summary');
  const submit = page.getByRole('button', { name: 'Request a demo', exact: true });
  const size = page.getByLabel('Organization size');
  const topic = page.getByLabel('Demo topic');
  const name = page.getByLabel('Full name');
  const email = page.getByLabel('Work email');
  await expect(page.getByRole('heading', { name: 'Your details' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Your details' })).toBeVisible();
  await expect(page.getByRole('form').getByRole('textbox')).toHaveCount(2);
  await expect(page.getByLabel('Company name')).toBeHidden();
  await expect(topic).toBeHidden();
  await expect(topic).toHaveValue('');
  await optional.press('Enter');
  await expect(page.getByLabel('Company name')).toBeVisible();
  await expect(page.getByLabel('Additional context')).toHaveAccessibleDescription(
    'Please leave out patient information.',
  );
  await expect(size.locator('option')).toHaveText([
    'Select size',
    'Under 500',
    '500–1,999',
    '2,000–9,999',
    '10,000–49,999',
    '50,000+',
  ]);
  await expect(topic.locator('option')).toHaveText([
    'Select a topic',
    ...demoForm.interests.map((interest) =>
      interest === 'Analytics & Dashboards' ? 'Analytics & Visibility' : interest,
    ),
  ]);
  assert.deepEqual(
    await size.evaluate((el) => Array.from(el.options, (option) => option.value)),
    ['', ...demoForm.sizes],
  );
  assert.deepEqual(
    await topic.evaluate((el) => Array.from(el.options, (option) => option.value)),
    ['', ...demoForm.interests],
  );
  let requests = 0;
  let mode = 'pending';
  let pending;
  let expectedPayload = {
    firstName: 'Test User',
    email: 'test@example.com',
    organization: 'Test Organization',
    role: '',
    orgSize: '2,000 – 10,000',
    interest: 'Analytics & Dashboards',
    message: 'Keep details on failure',
  };
  await page.route('**/api/request-demo', async (route) => {
    requests++;
    assert.equal(route.request().method(), 'POST');
    assert.deepEqual(route.request().postDataJSON(), expectedPayload);
    if (mode === 'pending')
      await new Promise((resolve) => {
        pending = resolve;
      });
    await route.fulfill({
      status: mode === 'success' ? 200 : 502,
      contentType: 'application/json',
      body: JSON.stringify({ success: mode === 'success' }),
    });
  });
  await page.setViewportSize({ width: 1280, height: 720 });
  const checkInvalid = async (input, message) => {
    await submit.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await submit.click();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(message);
    const label = page.locator('label[for="' + (await input.getAttribute('id')) + '"]');
    const header = await page.locator('.site-header').boundingBox();
    await expect
      .poll(async () => (await label.boundingBox()).y)
      .toBeGreaterThanOrEqual(header.y + header.height);
    await expect(input).toBeInViewport({ ratio: 1 });
  };
  await checkInvalid(name, 'Enter your full name.');
  assert.equal(requests, 0, 'Native validation prevents empty submissions');
  await name.fill('   ');
  await checkInvalid(name, 'Enter your full name.');
  await name.fill('Test User');
  await email.fill('test@example');
  await checkInvalid(email, 'Enter a work email like name@example.com.');
  assert.equal(requests, 0, 'Invalid details never reach the API');
  await email.fill('test@example.com');
  await expect(page.getByRole('form').getByRole('alert')).toHaveCount(0);
  await page.getByLabel('Company Name').fill('Test Organization');
  await size.selectOption({ label: '2,000–9,999' });
  await topic.selectOption({ label: 'Analytics & Visibility' });
  await page.getByLabel('Additional Context').fill('Keep details on failure');
  await optional.press('Space');
  await expect(page.getByLabel('Additional context')).toBeHidden();
  await expect(optional).toContainText('4 fields included');
  await page.keyboard.press('Tab');
  await expect(submit).toBeFocused();
  await submit.click();
  await expect(page.getByRole('button', { name: 'Sending' })).toBeDisabled();
  await expect.poll(() => typeof pending).toBe('function');
  assert.equal(requests, 1);
  mode = 'failure';
  pending();
  await expect(page.getByRole('form').getByRole('alert')).toContainText('could not be sent');
  await expect(page.getByRole('form').getByRole('alert')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(submit).toBeFocused();
  await expect(page.getByLabel('Full Name')).toHaveValue('Test User');
  await optional.click();
  await expect(optional.locator('.demo-details-count')).toBeHidden();
  await expect(size).toHaveValue('2,000 – 10,000');
  await expect(topic).toHaveValue('Analytics & Dashboards');
  await expect(page.getByLabel('Additional Context')).toHaveValue('Keep details on failure');
  mode = 'success';
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Request received.');
  await expect(page.getByRole('status')).toBeFocused();
  await expect(page.getByRole('status')).toHaveAccessibleName('Request received.');
  await page.setViewportSize({ width: 320, height: 640 });
  for (const [slug, interest] of Object.entries(topics)) {
    const href = demoTopicHref(slug);
    assert.equal(href, '/demo?topic=' + slug);
    await page.goto(base + href, { waitUntil: 'domcontentloaded' });
    await expect(submit).toBeEnabled();
    await expect(topic).toBeVisible();
    await expect(topic).toHaveValue(interest);
    await expect(page.getByLabel('Company name')).toBeHidden();
    await expect(page.locator('form [required]')).toHaveCount(2);
    await optional.click();
    await expect(page.locator('form [name="interest"]')).toHaveCount(1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  for (const { id, title } of agents) {
    const href = agentDemoHref(id);
    assert.equal(href, '/demo?topic=agents&agent=' + id);
    await page.goto(base + href, { waitUntil: 'domcontentloaded' });
    await expect(topic).toHaveValue(topics.agents);
    const focus = page.getByLabel('Demo focus');
    await expect(focus).toBeEditable();
    assert.ok((await focus.inputValue()).startsWith(title + ' for '));
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await focus.evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
      title + ' focus fits at 320px',
    );
    await expect(page.locator('form [required]')).toHaveCount(2);
  }
  for (const [slug, note] of Object.entries(workflows)) {
    await page.goto(base + demoTopicHref(slug), { waitUntil: 'domcontentloaded' });
    const focus = page.getByLabel('Demo focus');
    await expect(focus).toBeVisible();
    await expect(focus).toHaveValue(note);
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await focus.evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
      `The full ${slug} note should fit at 320px without scrolling inside the field`,
    );
    await expect(focus).toHaveAccessibleDescription('Please leave out patient information.');
    await expect(topic).toHaveValue('');
    await expect(page.locator('form [required]')).toHaveCount(2);
    await optional.click();
    await expect(page.locator('form [name="message"]')).toHaveCount(1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  for (const query of [
    'unknown',
    'constructor',
    'agents&topic=analytics',
    'payments&topic=access',
  ]) {
    await page.goto(base + '/demo?topic=' + query, { waitUntil: 'domcontentloaded' });
    await expect(submit).toBeEnabled();
    await expect(topic).toBeHidden();
    await expect(topic).toHaveValue('');
    await expect(page.locator('textarea')).toHaveValue('');
  }
  assert.equal(requests, 2, 'Visiting a topic never submits a request');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const interest of [topics.analytics, topics.agents, '']) {
    await page.goto(base + demoTopicHref('analytics'), { waitUntil: 'domcontentloaded' });
    await expect(topic).toHaveValue(topics.analytics);
    await name.fill('Test User');
    await email.fill('test@example.com');
    if (interest !== topics.analytics) await topic.selectOption(interest);
    expectedPayload = {
      ...expectedPayload,
      interest,
      organization: '',
      orgSize: '',
      message: '',
    };
    await submit.click();
    await expect(page.getByRole('status')).toContainText('Request received.');
  }
  assert.equal(requests, 5, 'Preselected, changed and cleared topics submitted once each');
  for (const message of [workflows.payments, 'Payment reminders', '']) {
    await page.goto(base + demoTopicHref('payments'), { waitUntil: 'domcontentloaded' });
    const focus = page.getByLabel('Demo focus');
    await expect(focus).toHaveValue(workflows.payments);
    await name.fill('Test User');
    await email.fill('test@example.com');
    if (message !== workflows.payments) await focus.fill(message);
    expectedPayload = { ...expectedPayload, interest: '', message };
    await submit.click();
    await expect(page.getByRole('status')).toContainText('Request received.');
  }
  assert.equal(requests, 8, 'Workflow notes are editable and optional');
  for (const message of ['Show payment plan options', '']) {
    await page.goto(base + agentDemoHref('agent-revenue'), { waitUntil: 'domcontentloaded' });
    await name.fill('Test User');
    await email.fill('test@example.com');
    await page.getByLabel('Demo focus').fill(message);
    expectedPayload = { ...expectedPayload, interest: topics.agents, message };
    await submit.click();
    await expect(page.getByRole('status')).toContainText('Request received.');
  }
  assert.equal(
    requests,
    10,
    'Agent notes can be edited or cleared independently of the topic',
  );
  for (const [width, height] of [
    [320, 640],
    [375, 812],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + '/demo', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const privacy = page.locator('.demo-form-privacy a');
    assert.equal(
      await privacy.evaluate((link) => link.getClientRects().length),
      1,
      `The Privacy Policy link should stay together at ${width}px`,
    );
    if (width === 320) {
      await checkInvalid(name, 'Enter your full name.');
      await name.fill('Test User');
      await checkInvalid(email, 'Enter a work email like name@example.com.');
      await email.fill('test@example.com');
      await expect(page.getByRole('form').getByRole('alert')).toHaveCount(0);
      await page.goto(base + '/demo', { waitUntil: 'networkidle' });
    }
    if (width === 390) await expect(submit).toBeInViewport({ ratio: 1 });
    if (width <= 800) {
      const menu = await page.locator('.mobile-menu').boundingBox();
      assert.ok(menu.height >= 44 && menu.width >= 44 && menu.x + menu.width <= width);
    }
    assert.ok((await optional.boundingBox()).height >= 44);
    await optional.click();
    await expect(page.getByLabel('Company name')).toBeVisible();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `${width}px fits`,
    );
    for (const control of await page
      .locator('input,select,textarea,button[type=submit]')
      .all()) {
      assert.ok((await control.boundingBox()).height >= 44);
      assert.ok(
        await control.evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 16),
      );
    }
    await page.screenshot({ path: `/tmp/firstpass-demo-light-${width}.png`, fullPage: true });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: light pages under dark OS preference, direct CTA-to-form navigation, editable and removable topic suggestions, exact option mappings, visible validation, pending/error/retry/success states, optional details retention, and eight layouts. Browser submissions mocked; no external lead sent.',
  );
} finally {
  await browser.close();
}
