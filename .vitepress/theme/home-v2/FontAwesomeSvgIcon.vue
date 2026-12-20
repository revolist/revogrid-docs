<template>
  <span class="fa-svg-icon" aria-hidden="true" v-html="svg"></span>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import githubIcon from '@fortawesome/fontawesome-free/svgs/brands/github.svg?raw';
import linkedinIcon from '@fortawesome/fontawesome-free/svgs/brands/linkedin.svg?raw';
import circleUserIcon from '@fortawesome/fontawesome-free/svgs/regular/circle-user.svg?raw';
import starOutlineIcon from '@fortawesome/fontawesome-free/svgs/regular/star.svg?raw';
import arrowDownIcon from '@fortawesome/fontawesome-free/svgs/solid/arrow-down.svg?raw';
import arrowRightIcon from '@fortawesome/fontawesome-free/svgs/solid/arrow-right.svg?raw';
import arrowsLeftRightToLineIcon from '@fortawesome/fontawesome-free/svgs/solid/arrows-left-right-to-line.svg?raw';
import caretDownIcon from '@fortawesome/fontawesome-free/svgs/solid/caret-down.svg?raw';
import chevronDownIcon from '@fortawesome/fontawesome-free/svgs/solid/chevron-down.svg?raw';
import chevronRightIcon from '@fortawesome/fontawesome-free/svgs/solid/chevron-right.svg?raw';
import gripVerticalIcon from '@fortawesome/fontawesome-free/svgs/solid/grip-vertical.svg?raw';
import caretRightIcon from '@fortawesome/fontawesome-free/svgs/solid/caret-right.svg?raw';
import borderAllIcon from '@fortawesome/fontawesome-free/svgs/solid/border-all.svg?raw';
import bookOpenIcon from '@fortawesome/fontawesome-free/svgs/solid/book-open.svg?raw';
import bullhornIcon from '@fortawesome/fontawesome-free/svgs/solid/bullhorn.svg?raw';
import boxesStackedIcon from '@fortawesome/fontawesome-free/svgs/solid/boxes-stacked.svg?raw';
import buildingColumnsIcon from '@fortawesome/fontawesome-free/svgs/solid/building-columns.svg?raw';
import calendarDaysIcon from '@fortawesome/fontawesome-free/svgs/solid/calendar-days.svg?raw';
import barsStaggeredIcon from '@fortawesome/fontawesome-free/svgs/solid/bars-staggered.svg?raw';
import chartGanttIcon from '@fortawesome/fontawesome-free/svgs/solid/chart-gantt.svg?raw';
import chartLineIcon from '@fortawesome/fontawesome-free/svgs/solid/chart-line.svg?raw';
import chartColumnIcon from '@fortawesome/fontawesome-free/svgs/solid/chart-column.svg?raw';
import checkIcon from '@fortawesome/fontawesome-free/svgs/solid/check.svg?raw';
import circleIcon from '@fortawesome/fontawesome-free/svgs/solid/circle.svg?raw';
import commentIcon from '@fortawesome/fontawesome-free/svgs/solid/comment.svg?raw';
import messageIcon from '@fortawesome/fontawesome-free/svgs/solid/message.svg?raw';
import codeIcon from '@fortawesome/fontawesome-free/svgs/solid/code.svg?raw';
import copyIcon from '@fortawesome/fontawesome-free/svgs/regular/copy.svg?raw';
import filterIcon from '@fortawesome/fontawesome-free/svgs/solid/filter.svg?raw';
import folderIcon from '@fortawesome/fontawesome-free/svgs/solid/folder.svg?raw';
import gaugeHighIcon from '@fortawesome/fontawesome-free/svgs/solid/gauge-high.svg?raw';
import rocketIcon from '@fortawesome/fontawesome-free/svgs/solid/rocket.svg?raw';
import headsetIcon from '@fortawesome/fontawesome-free/svgs/solid/headset.svg?raw';
import industryIcon from '@fortawesome/fontawesome-free/svgs/solid/industry.svg?raw';
import linkIcon from '@fortawesome/fontawesome-free/svgs/solid/link.svg?raw';
import listCheckIcon from '@fortawesome/fontawesome-free/svgs/solid/list-check.svg?raw';
import lockIcon from '@fortawesome/fontawesome-free/svgs/solid/lock.svg?raw';
import paletteIcon from '@fortawesome/fontawesome-free/svgs/solid/palette.svg?raw';
import penToSquareIcon from '@fortawesome/fontawesome-free/svgs/solid/pen-to-square.svg?raw';
import pencilIcon from '@fortawesome/fontawesome-free/svgs/solid/pencil.svg?raw';
import ellipsisIcon from '@fortawesome/fontawesome-free/svgs/solid/ellipsis.svg?raw';
import expandIcon from '@fortawesome/fontawesome-free/svgs/solid/expand.svg?raw';
import puzzlePieceIcon from '@fortawesome/fontawesome-free/svgs/solid/puzzle-piece.svg?raw';
import rectangleListIcon from '@fortawesome/fontawesome-free/svgs/solid/rectangle-list.svg?raw';
import serverIcon from '@fortawesome/fontawesome-free/svgs/solid/server.svg?raw';
import shieldIcon from '@fortawesome/fontawesome-free/svgs/solid/shield.svg?raw';
import sitemapIcon from '@fortawesome/fontawesome-free/svgs/solid/sitemap.svg?raw';
import tableColumnsIcon from '@fortawesome/fontawesome-free/svgs/solid/table-columns.svg?raw';
import tabletScreenButtonIcon from '@fortawesome/fontawesome-free/svgs/solid/tablet-screen-button.svg?raw';
import usersIcon from '@fortawesome/fontawesome-free/svgs/solid/users.svg?raw';
import userTieIcon from '@fortawesome/fontawesome-free/svgs/solid/user-tie.svg?raw';
import wandMagicSparklesIcon from '@fortawesome/fontawesome-free/svgs/solid/wand-magic-sparkles.svg?raw';
import circleCheckIcon from '../images/circle-check.svg?raw';
import screwdriverWrenchIcon from '../images/screwdriver-wrench.svg?raw';
import projectorTwoToneIcon from '../images/projector-two-tone.svg?raw';

const props = defineProps<{
  name: string;
}>();

const icons: Record<string, string> = {
  github: githubIcon,
  linkedin: linkedinIcon,
  starOutline: starOutlineIcon,
  arrowDown: arrowDownIcon,
  arrowRight: arrowRightIcon,
  collapseColumns: arrowsLeftRightToLineIcon,
  gantt: chartGanttIcon,
  pivot: barsStaggeredIcon,
  caretDown: caretDownIcon,
  caretRight: caretRightIcon,
  chevronDown: chevronDownIcon,
  chevronRight: chevronRightIcon,
  gripVertical: gripVerticalIcon,
  pulse: gaugeHighIcon,
  rocket: rocketIcon,
  projectorTwoTone: projectorTwoToneIcon,
  grid: borderAllIcon,
  bookOpen: bookOpenIcon,
  bullhorn: bullhornIcon,
  edit: penToSquareIcon,
  pencil: pencilIcon,
  ellipsis: ellipsisIcon,
  expand: expandIcon,
  columns: tableColumnsIcon,
  palette: paletteIcon,
  tree: sitemapIcon,
  star: wandMagicSparklesIcon,
  plugin: puzzlePieceIcon,
  links: linkIcon,
  lock: lockIcon,
  chart: rectangleListIcon,
  chartColumn: chartColumnIcon,
  filter: filterIcon,
  listCheck: listCheckIcon,
  app: tabletScreenButtonIcon,
  tool: screwdriverWrenchIcon,
  server: serverIcon,
  shield: shieldIcon,
  check: checkIcon,
  circle: circleIcon,
  circleCheck: circleCheckIcon,
  circleUser: circleUserIcon,
  comment: commentIcon,
  message: messageIcon,
  code: codeIcon,
  copy: copyIcon,
  calendarDays: calendarDaysIcon,
  headset: headsetIcon,
  users: usersIcon,
  userTie: userTieIcon,
  money: buildingColumnsIcon,
  box: boxesStackedIcon,
  factory: industryIcon,
  trend: chartLineIcon,
  calendar: folderIcon,
};

const svg = computed(() => icons[props.name] ?? borderAllIcon);
</script>

<style lang="scss" scoped>
.fa-svg-icon {
  display: inline-flex;
  width: 18px;
  height: 18px;
  color: currentColor;
  line-height: 1;

  :deep(svg) {
    width: 100%;
    height: 100%;
    display: block;
    fill: var(--rg-text, currentColor);
    opacity: 0.9;
  }
}
</style>
