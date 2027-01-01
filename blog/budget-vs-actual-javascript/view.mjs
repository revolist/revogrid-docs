import { defineCustomElements } from '@revolist/revogrid/loader';
import './budget.css';
import { accounts, report } from './variance.mjs';

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 1,
});

export async function mountReport(host, dark = false) {
  await defineCustomElements();
  host.classList.add('shop-budget');
  const original = accounts.find((row) => row.line === 'Rush fees');
  let data = accounts;
  host.innerHTML = `
    <label>Period
      <select>
        <option value="jan">January</option>
        <option value="feb" selected>February</option>
        <option value="ytd">Year to date (Jan–Feb)</option>
      </select>
    </label>
    <div role="status"></div>
    <revo-grid style="height:220px;min-height:0"></revo-grid>
    <small>Positive impact helps profit. A dash means no positive budget.</small>
    <form>
      <label>February rush fees ($)
        <input inputmode="numeric" value="${original.feb[1]}" aria-describedby="shop-budget-help">
      </label>
      <button type="submit">Apply</button>
      <button type="reset">Reset</button>
    </form>
    <small id="shop-budget-help"></small>
    <div role="alert"></div>`;
  const form = host.querySelector('form');
  const fee = form.querySelector('input');
  const help = host.querySelector('#shop-budget-help');
  const error = host.querySelector('[role="alert"]');
  const period = host.querySelector('select');
  const summary = host.querySelector('[role="status"]');
  const grid = host.querySelector('revo-grid');
  grid.theme = dark ? 'darkCompact' : 'compact';
  grid.readonly = true;
  grid.hideAttribution = true;
  grid.columns = [
    { prop: 'line', name: 'Account', size: 105, pin: 'colPinStart' },
    { prop: 'budget', name: 'Budget', size: 100 },
    { prop: 'actual', name: 'Actual', size: 100 },
    { prop: 'impact', name: 'Impact', size: 100 },
    { prop: 'rate', name: 'Impact %', size: 100 },
  ].map((column) =>
    column.prop === 'line'
      ? column
      : {
          ...column,
          cellProperties: () => ({ style: { textAlign: 'right' } }),
          columnProperties: () => ({ style: { textAlign: 'right' } }),
        },
  );

  function refresh() {
    const { rows, profit } = report(period.value, data);
    const applied = data.find((row) => row.line === original.line).feb[1];
    help.textContent =
      (data === accounts ? 'Original' : 'Scenario') +
      ' February fees: ' +
      dollars.format(applied) +
      '. January stays unchanged.';
    const amount = dollars.format(Math.abs(profit.impact));
    summary.textContent =
      profit.impact === 0
        ? 'Profit on budget'
        : `Profit ${amount} ${profit.impact > 0 ? 'above' : 'below'} budget`;
    grid.source = [...rows, profit].map(
      ({ line, budget, actual, impact, rate }) => ({
        line,
        budget: dollars.format(budget),
        actual: dollars.format(actual),
        impact: (impact > 0 ? '+' : '') + dollars.format(impact),
        rate: rate === null ? '—' : percent.format(rate),
      }),
    );
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Number(fee.value);
    if (!/^\d+$/.test(fee.value) || amount > 999999) {
      error.textContent =
        'Enter whole dollars from 0 to 999999. Report unchanged.';
      fee.setAttribute('aria-invalid', 'true');
      fee.focus();
      return;
    }
    error.textContent = '';
    fee.removeAttribute('aria-invalid');
    data = accounts.map((row) =>
      row === original ? { ...row, feb: [row.feb[0], amount] } : row,
    );
    refresh();
  });
  form.addEventListener('reset', () => {
    error.textContent = '';
    fee.removeAttribute('aria-invalid');
    data = accounts;
    refresh();
  });
  period.addEventListener('change', refresh);
  refresh();
  return grid;
}
