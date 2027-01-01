import { expect, test } from '@playwright/test';

test('pricing offers a direct team quote and an optional unsent email draft', async ({
  page,
  baseURL,
}) => {
  const allowedOrigin = new URL(baseURL!).origin;
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === allowedOrigin &&
    route.request().method() === 'GET'
      ? route.continue()
      : route.abort(),
  );
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });

  const teamQuote = page.getByRole('region', { name: 'Buying for a team?' });
  const primary = teamQuote.getByRole('button', {
    name: 'Request a team quote',
  });
  const emailDraft = teamQuote.getByRole('link', { name: 'Open email draft' });

  await expect(primary).toBeVisible();
  expect(
    await teamQuote.evaluate((section) => {
      const calculator = document.querySelector('#pricing-break-even-title');
      return Boolean(
        calculator &&
          section.compareDocumentPosition(calculator) &
            Node.DOCUMENT_POSITION_FOLLOWING,
      );
    }),
  ).toBe(true);
  const href = new URL((await emailDraft.getAttribute('href'))!);
  expect(href.protocol).toBe('mailto:');
  expect(href.pathname).toBe('contact@revolist.eu');
  expect(href.searchParams.get('subject')).toBe(
    'RevoGrid team quotation request',
  );
  expect(href.searchParams.get('body')).toContain('Developer seats:\r\n');
  expect(href.searchParams.get('body')).toContain('Plan or modules:\r\n');

  const checkout = page.getByRole('link', { name: 'Buy Pro Advanced' });
  await expect(checkout).toBeVisible();
  await expect(checkout).toHaveAttribute(
    'href',
    /^https:\/\/buy\.stripe\.com\//,
  );
  await expect(
    page.getByRole('link', { name: 'Team quote checklist' }),
  ).toHaveAttribute('href', /\/enterprise$/);

  await expect(primary).toBeEnabled();
  await primary.focus();
  await primary.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Request a team quote' });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole('textbox', { name: 'Business Email' }),
  ).toBeFocused();
  await expect(
    dialog.getByRole('textbox', {
      name: 'Quote details',
    }),
  ).toHaveValue(
    /I would like a written team quotation\.[\s\S]*Developer seats:/,
  );
  await expect(dialog.getByRole('checkbox')).not.toBeChecked();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(primary).toBeFocused();

  // Generic contact sales must not inherit the quote draft.
  await page.getByRole('button', { name: 'Talk to sales' }).click();
  const generic = page.getByRole('dialog', {
    name: 'Contact the RevoGrid team',
  });
  await expect(
    generic.getByRole('textbox', {
      name: 'Tell us more about your application',
    }),
  ).toHaveValue('');
  await generic.getByRole('button', { name: 'Close contact form' }).click();
  await expect(generic).toBeHidden();
  await primary.click();
  await expect(
    dialog.getByRole('textbox', {
      name: 'Quote details',
    }),
  ).toHaveValue(/I would like a written team quotation\./);
  await dialog.getByRole('button', { name: 'Close contact form' }).click();
  await expect(dialog).toBeHidden();
  expect(pageErrors).toEqual([]);
});

test('team quote works on mobile and retries locally mocked contact failures without losing typed details', async ({
  page,
  baseURL,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() =>
    localStorage.setItem('vitepress-theme-appearance', 'dark'),
  );

  const requests: Record<string, unknown>[] = [];
  // Allow only the local fixture. No request should reach a real sales inbox.
  const allowedOrigin = new URL(baseURL!).origin;
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== allowedOrigin) return route.abort();
    const method = route.request().method();
    if (method === 'GET') return route.continue();
    if (url.pathname !== '/__e2e_contact__' || method !== 'POST') {
      return route.abort();
    }
    const payload = route.request().postDataJSON();
    if (payload?.requestType !== 'contact') {
      return route.abort();
    }
    requests.push(payload);
    await route.fulfill({
      status: requests.length === 1 ? 503 : 200,
      contentType: 'application/json',
      body: '{}',
    });
  });
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  const primary = page.getByRole('button', { name: 'Request a team quote' });
  await primary.scrollIntoViewIfNeeded();
  await expect(primary).toBeInViewport();
  const rect = await primary.evaluate((el) => {
    const { left, right, height } = el.getBoundingClientRect();
    return {
      left,
      right,
      height,
      viewportWidth: document.documentElement.clientWidth,
    };
  });
  expect(rect.height).toBeGreaterThanOrEqual(44);
  expect(rect.left).toBeGreaterThanOrEqual(0);
  expect(rect.right).toBeLessThanOrEqual(rect.viewportWidth);
  await primary.click();

  const dialog = page.getByRole('dialog', { name: 'Request a team quote' });
  await expect(dialog).toBeVisible();
  const details = dialog.getByRole('textbox', {
    name: 'Quote details',
  });
  const quote = (await details.inputValue()).replace(
    'Developer seats:',
    'Developer seats: 4',
  );
  await details.fill(quote);
  await dialog
    .getByRole('textbox', { name: 'Business Email' })
    .fill('test@example.invalid');
  await dialog
    .getByRole('textbox', { name: 'Full Name' })
    .fill('Synthetic Tester');
  await dialog
    .getByRole('textbox', { name: 'Company Name' })
    .fill('Example Fixture');
  const submit = dialog.getByRole('button', { name: 'Send quote request' });

  // No request must be made before explicit consent.
  await submit.click();
  expect(requests).toHaveLength(0);
  await dialog.getByRole('checkbox').check();
  await submit.click();
  await expect(dialog.getByRole('alert')).toContainText(
    /We could not (?:send the request|confirm receipt of your request)\./,
  );
  await expect(details).toHaveValue(quote);
  await expect(submit).toBeEnabled();
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({
    requestType: 'contact',
    requestLabel: 'Team quotation request',
    consent: true,
  });
  const expectQuoteDetails = (payload: Record<string, unknown>) => {
    expect(payload).toMatchObject({
      name: 'Synthetic Tester',
      email: 'test@example.invalid',
      company: 'Example Fixture',
    });
    expect(payload.message).toBe(payload.applicationInfo);
    expect(payload.requestMessage).toBe(quote);
    expect(payload.applicationInfo).toEqual(expect.stringContaining(quote));
    expect(payload.leadAttribution).toEqual({
      inquiry_origin: 'pricing-team-quote',
      inquiry_page: '/pricing',
      attribution_status: 'not_consented',
    });
  };
  expectQuoteDetails(requests[0]);

  await submit.click();
  await expect(dialog.getByRole('status')).toContainText('Thank you');
  expect(requests).toHaveLength(2);
  expectQuoteDetails(requests[1]);
  expect(pageErrors).toEqual([]);
});

test('quote purpose survives clearing or replacing the editable draft, without changing generic contact', async ({
  page,
  baseURL,
}) => {
  const allowedOrigin = new URL(baseURL!).origin;
  const requests: Record<string, unknown>[] = [];
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== allowedOrigin) return route.abort();
    if (url.pathname === '/__e2e_contact__' && request.method() === 'POST') {
      requests.push(request.postDataJSON());
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{}',
      });
    }
    return request.method() === 'GET' ? route.continue() : route.abort();
  });
  await page.context().addCookies([
    {
      name: 'cookieyes-consent',
      value: 'consent:yes,analytics:yes,advertisement:no',
      url: allowedOrigin,
    },
  ]);
  await page.goto('/pricing?utm_source=google&utm_medium=organic');
  const quoteButton = page.getByRole('button', {
    name: 'Request a team quote',
  });
  const genericButton = page.getByRole('button', { name: 'Talk to sales' });
  for (const [trigger, dialogName, submitName, message, requestLabel] of [
    [
      quoteButton,
      'Request a team quote',
      'Send quote request',
      '',
      'Team quotation request',
    ],
    [
      quoteButton,
      'Request a team quote',
      'Send quote request',
      'Please quote four seats.',
      'Team quotation request',
    ],
    [
      genericButton,
      'Contact the RevoGrid team',
      'Submit',
      'General question.',
      'Contact request',
    ],
  ] as const) {
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: dialogName });
    await dialog
      .getByRole('textbox', { name: 'Business Email' })
      .fill('test@example.invalid');
    await dialog
      .getByRole('textbox', { name: 'Full Name' })
      .fill('Synthetic Tester');
    await dialog
      .getByRole('textbox', { name: 'Company Name' })
      .fill('Example Fixture');
    await dialog
      .getByRole('textbox', {
        name:
          trigger === quoteButton
            ? 'Quote details'
            : 'Tell us more about your application',
      })
      .fill(message);
    await dialog.getByRole('checkbox').check();
    await dialog.getByRole('button', { name: submitName }).click();
    await expect(dialog.getByRole('status')).toContainText('Thank you');
    const payload = requests.at(-1)!;
    expect(payload).toMatchObject({ requestType: 'contact', requestLabel });
    expect(payload.requestMessage).toBe(message);
    const origin =
      trigger === quoteButton ? 'pricing-team-quote' : 'contact-form';
    expect(payload.leadAttribution).toMatchObject({
      inquiry_origin: origin,
      inquiry_page: '/pricing',
      attribution_status: 'captured',
      acquisition_source: 'google',
      acquisition_medium: 'organic',
    });
    expect(payload.applicationInfo).toContain(`Form: ${origin}\n`);
    expect(payload.message).toBe(payload.applicationInfo);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
  expect(requests).toHaveLength(3);
});
