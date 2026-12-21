import { test, expect, type Page } from '@playwright/test';

async function openPlayground(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const removeCookieOverlays = () => {
      const candidates = Array.from(document.querySelectorAll<HTMLElement>(
        '[id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i], '
        + '[id*="gdpr" i], [class*="gdpr" i]',
      ));

      const textCandidates = Array.from(document.querySelectorAll<HTMLElement>('div, section, aside'))
        .filter((element) => {
          const text = (element.textContent || '').toLowerCase();
          return (
            text.includes('cookie')
            || text.includes('consent')
            || text.includes('privacy preferences')
          );
        });

      for (const element of [...new Set([...candidates, ...textCandidates])]) {
        if (
          element.getBoundingClientRect().width > 0
          || getComputedStyle(element).position === 'fixed'
        ) {
          element.style.setProperty('display', 'none', 'important');
          element.style.setProperty('visibility', 'hidden', 'important');
          element.style.setProperty('pointer-events', 'none', 'important');
        }
      }

      document.documentElement.style.setProperty('overflow', 'auto', 'important');
      document.body.style.setProperty('overflow', 'auto', 'important');
    };

    removeCookieOverlays();
    window.addEventListener('DOMContentLoaded', removeCookieOverlays);
    new MutationObserver(removeCookieOverlays).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  });

  await page.context().addCookies([
    {
      name: 'cookie-consent',
      value: 'accepted',
      domain: 'www.testmuai.com',
      path: '/',
      sameSite: 'Lax',
    },
    {
      name: 'cookieConsent',
      value: 'true',
      domain: 'www.testmuai.com',
      path: '/',
      sameSite: 'Lax',
    },
    {
      name: 'acceptCookies',
      value: 'true',
      domain: 'www.testmuai.com',
      path: '/',
      sameSite: 'Lax',
    },
    {
      name: 'consent',
      value: 'accepted',
      domain: 'www.testmuai.com',
      path: '/',
      sameSite: 'Lax',
    },
  ]);

  await page.goto('/selenium-playground/');
  await expect(page.locator('body')).toBeVisible();

  const cookieDialog = page.getByRole('dialog');
  if (await cookieDialog.count()) {
    const acceptButton = cookieDialog
      .getByRole('button', { name: /accept|allow|agree|got it/i })
      .first();
    if (await acceptButton.isVisible()) {
      await acceptButton.click();
    }
  }

  const acceptButton = page
    .getByRole('button', { name: /accept (all )?cookies|allow (all )?cookies|accept|agree/i })
    .first();
  if (await acceptButton.isVisible()) {
    await acceptButton.click();
  }
}

async function waitForHydration(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await expect(page.locator('main')).toBeVisible();
}

test.describe('TestMu AI Selenium Playground', () => {
  test('Scenario 1 - Simple Form Demo displays the entered message', async ({ page }) => {
    const message = process.env.TEST_MESSAGE ?? 'Welcome to TestMu AI';

    await openPlayground(page);
    await page.getByText('Simple Form Demo', { exact: true }).click();

    await expect(page).toHaveURL(/simple-form-demo/);
    await waitForHydration(page);
    await page.waitForTimeout(1500);
    const input = page.locator('input#user-message');
    const submit = page.locator('#showInput');
    await expect(input).toBeVisible();
    await input.fill(message);
    await input.dispatchEvent('input');
    await expect(submit).toBeEnabled();
    await page.waitForTimeout(500);
    await submit.click();

    await expect
      .poll(async () => page.locator('#message').textContent())
      .toBe(message);
  });

  test('Scenario 2 - Drag and Drop Slider sets the default value to 95', async ({ page }) => {
    await openPlayground(page);
    await page.getByText('Drag & Drop Sliders', { exact: true }).click();
    await expect(page).toHaveURL(/drag-drop-range-sliders-demo/);
    await waitForHydration(page);
    await page.waitForTimeout(2000);

    const sliderCard = page
      .getByRole('heading', { name: 'Default value 15', exact: true })
      .locator('..');
    const slider = sliderCard.getByRole('slider');
    const sliderValue = sliderCard.getByRole('status');

    await slider.focus();
    await slider.press('End');
    for (let step = 0; step < 5; step += 1) {
      await slider.press('ArrowLeft');
    }
    await page.waitForTimeout(300);
    await expect(slider).toHaveValue('95');
    await expect(sliderValue).toHaveText('95');
  });

  test('Scenario 3 - Input Form Submit validates required fields and success', async ({ page }) => {
    await openPlayground(page);
    await page.getByText('Input Form Submit', { exact: true }).click();
    await expect(page).toHaveURL(/input-form-demo/);

    const form = page.locator('form').filter({ has: page.locator('input[name="name"]') }).first();
    const nameInput = form.locator('input[name="name"]');
    await form.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(nameInput).toBeFocused();
    await expect
      .poll(async () => nameInput.evaluate((element: HTMLInputElement) => element.validationMessage))
      .toMatch(/Please fill (in|out) this field\./i);

    await form.locator('input[name="name"]').fill('John Doe');
    await form.locator('input[name="email"]').fill('john.doe@example.com');
    await form.locator('input[name="password"]').fill('TestPassword123!');
    await form.locator('input[name="company"]').fill('TestMu AI');
    await form.locator('input[name="website"]').fill('https://example.com');
    await form.locator('select[name="country"]').selectOption({ label: 'United States' });
    await form.locator('input[name="city"]').fill('San Francisco');
    await form.getByPlaceholder('Address 1').fill('123 Market Street');
    await form.getByPlaceholder('Address 2').fill('Suite 100');
    await form.getByPlaceholder('State').fill('California');
    await form.getByPlaceholder('Zip code').fill('94105');

    await expect
      .poll(async () => form.evaluate((element: HTMLFormElement) => element.checkValidity()))
      .toBe(true);

    await form.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(
      page.getByText('Thanks for contacting us, we will get back to you shortly.', { exact: true }),
    ).toContainText('Thanks for contacting us, we will get back to you shortly.');
  });
});
