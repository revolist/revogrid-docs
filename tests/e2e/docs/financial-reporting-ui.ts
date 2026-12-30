import { expect, type Locator, type Page } from '@playwright/test';

export function dropdown(root: Locator | Page, label: string) {
  return root.getByRole('combobox', { name: label, exact: true });
}

export async function dropdownList(trigger: Locator) {
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const label = await trigger.getAttribute('aria-label');
  return trigger
    .page()
    .getByRole('listbox', { name: label ?? '', exact: true });
}

export async function selectDropdown(trigger: Locator, label: string) {
  await trigger.click();
  const list = await dropdownList(trigger);
  await list.getByRole('option', { name: label, exact: true }).click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
}

export function menu(root: Locator | Page, name: string) {
  return root.getByRole('button', { name, exact: true });
}

export async function withDisplay(
  page: Page,
  use: (option: (name: string) => Locator) => Promise<void>,
) {
  await withReportPopover(page, 'Display', (dialog) =>
    use((name) => dialog.getByRole('radio', { name, exact: true })),
  );
}

export async function withReportPopover(
  page: Page,
  name: string,
  use: (dialog: Locator) => Promise<void>,
) {
  const trigger = menu(page, name);
  const dialog = page.getByRole('dialog', { name, exact: true });
  await trigger.click();
  await expect(dialog).toBeVisible();
  await use(dialog);
  await trigger.click();
  await expect(dialog).toBeHidden();
}
