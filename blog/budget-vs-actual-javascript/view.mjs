import { defineCustomElements } from '@revolist/revogrid/loader';
import { report } from './variance.mjs';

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
  host.innerHTML = `
    <label>Period
      <select>
        <option value="jan">January</option>
        <option value="feb" selected>February</option>
        <option value="ytd">Year to date (Jan–Feb)</option>
      </select>
    </label>
    <p role="status"></p>
    <revo-grid style="height:220px;min-height:0"></revo-grid>
    <small>Positive impact helps profit. A dash means no positive budget.</small>`;
  const period = host.querySelector('select');
  const summary = host.querySelector('[role="status"]');
  const grid = host.querySelector('revo-grid');
  grid.theme = dark ? 'darkCompact' : 'compact';
  grid.readonly = true;
  grid.hideAttribution = true;
  grid.columns = [
    { prop: 'line', name: 'Account', size: 105 },
    { prop: 'budget', name: 'Budget', size: 100 },
    { prop: 'actual', name: 'Actual', size: 100 },
    { prop: 'impact', name: 'Impact', size: 100 },
    { prop: 'rate', name: 'Impact %', size: 100 },
  ];

  function refresh() {
    const { rows, profit } = report(period.value);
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
  period.addEventListener('change', refresh);
  refresh();
  return grid;
}
