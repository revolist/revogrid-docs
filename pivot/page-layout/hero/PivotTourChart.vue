<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import { useShowcaseFormatting } from '../../../.vitepress/theme/home-v2/hero/showcase/showcaseData';
import {
  budgetYear,
  monthlySpend,
  months,
  quarters,
  regionalSpend,
  total,
  totals,
} from './budget';
import type { TourCopy } from './copy';

const props = defineProps<{
  trends: boolean;
  copy: TourCopy['charts'];
  cursorView: string;
}>();
const { lang } = useData();
const { money, shortMoney } = useShowcaseFormatting();
const monthNames = computed(() => {
  const format = new Intl.DateTimeFormat(lang.value, {
    month: 'short',
    timeZone: 'UTC',
  });
  return months.map((month) => format.format(Date.UTC(budgetYear, month, 1)));
});
const series = computed(() => (props.trends ? monthlySpend : regionalSpend));
const ticks = computed(() =>
  props.trends ? [80, 60, 40, 20, 0] : [240, 180, 120, 60, 0],
);
const peak = monthlySpend[3].values[7];
const trendPoint = (value: number, month: number) => [
  month * 100,
  400 * (1 - value / 80_000),
];
</script>

<template>
  <figure class="budget-chart">
    <figcaption class="chart-caption">
      <div>
        <span>{{ trends ? copy.trends : copy.breakdown }}</span>
        <strong>{{
          copy.totalSpent.replace('{amount}', money(total.spent / 1000))
        }}</strong>
      </div>
      <span class="chart-legend">
        <span v-for="item in series" :key="item.id"
          ><i :style="{ background: item.color }" />{{ item.id }}</span
        >
        <span v-if="!trends"><i class="budget-mark" />{{ copy.budget }}</span>
      </span>
    </figcaption>
    <div class="chart-main">
      <div class="chart-axis" aria-hidden="true">
        <span v-for="tick in ticks" :key="tick">{{ shortMoney(tick) }}</span>
      </div>
      <div class="chart-plot">
        <div class="grid-lines" aria-hidden="true">
          <i v-for="tick in ticks" :key="tick" />
        </div>
        <template v-if="trends">
          <svg
            class="trend-lines"
            viewBox="0 0 1100 400"
            preserveAspectRatio="none"
            role="img"
            :aria-label="copy.trends"
          >
            <polyline
              v-for="(stream, index) in monthlySpend"
              :key="stream.id"
              class="trend-line"
              pathLength="1"
              :style="{ '--line-delay': index * 120 + 'ms' }"
              :points="
                stream.values
                  .map((value, month) => trendPoint(value, month).join(','))
                  .join(' ')
              "
              :stroke="stream.color"
              stroke-width="2.5"
              vector-effect="non-scaling-stroke"
              stroke-linejoin="round"
              stroke-linecap="round"
              fill="none"
            >
              <title>
                {{ stream.id }} ·
                {{
                  stream.values
                    .map(
                      (value, i) => monthNames[i] + ' ' + money(value / 1000),
                    )
                    .join(' · ')
                }}
              </title>
            </polyline>
          </svg>
          <span
            class="launch"
            :data-showcase-focus="cursorView"
            :style="{ '--launch-top': (1 - peak / 80_000) * 100 + '%' }"
            >{{ copy.launch }} · {{ shortMoney(peak / 1000) }}</span
          >
        </template>
        <div v-else class="bar-groups" role="list" :aria-label="copy.breakdown">
          <div
            v-for="(quarter, index) in quarters"
            :key="quarter"
            class="bar-group"
            role="listitem"
            :aria-label="quarter"
          >
            <div
              v-for="(region, regionIndex) in regionalSpend"
              :key="region.id"
              class="bar-track"
              :data-showcase-focus="
                index === 2 && region.id === 'EMEA' ? cursorView : undefined
              "
              role="img"
              :aria-label="
                region.id +
                ' · ' +
                money(region.values[index].spent / 1000) +
                ' · ' +
                copy.budget +
                ' ' +
                money(region.values[index].budget / 1000)
              "
              :title="
                region.id +
                ' · ' +
                money(region.values[index].spent / 1000) +
                ' / ' +
                money(region.values[index].budget / 1000)
              "
              :style="{
                '--spent': region.values[index].spent / 2400 + '%',
                '--budget': region.values[index].budget / 2400 + '%',
                '--series': region.color,
                '--bar-delay': (index * 3 + regionIndex) * 55 + 'ms',
              }"
            >
              <i class="bar" />
              <i
                class="marker"
                :class="{ 'marker-over': region.values[index].variance > 0 }"
              />
            </div>
          </div>
        </div>
      </div>
      <div v-if="trends" class="chart-labels months" aria-hidden="true">
        <span v-for="name in monthNames" :key="name">{{ name }}</span>
      </div>
      <div v-else class="chart-labels quarters">
        <span v-for="(quarter, index) in quarters" :key="quarter"
          ><b>{{ quarter }}</b
          ><span> · {{ shortMoney(totals[index].spent / 1000) }}</span></span
        >
      </div>
    </div>
  </figure>
</template>

<style scoped src="./pivot-tour-chart.css"></style>
