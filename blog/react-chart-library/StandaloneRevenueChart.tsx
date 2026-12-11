import { RevoChart, type ChartComponentOptions } from '@revolist/react-charts';

const options = {
  chartType: 'columnLine',
  presentation: {
    title: 'Monthly revenue',
    yAxisTitle: 'Revenue (USD thousands)',
  },
  data: [
    { month: 'Jan', actual: 120, target: 135, forecast: 128 },
    { month: 'Feb', actual: 180, target: 150, forecast: 165 },
    { month: 'Mar', actual: 160, target: 165, forecast: 172 },
  ],
  mapping: {
    category: { field: 'month' },
    series: [
      { field: 'actual', label: 'Actual' },
      { field: 'target', label: 'Target' },
      { field: 'forecast', label: 'Forecast' },
    ],
  },
} satisfies ChartComponentOptions;

export default function StandaloneRevenueChart({
  dark = false,
}: {
  dark?: boolean;
}) {
  return (
    <RevoChart
      role="region"
      aria-label="Standalone monthly revenue chart"
      options={{ ...options, theme: dark ? 'dark' : 'light' }}
      style={{ height: 320 }}
    />
  );
}
