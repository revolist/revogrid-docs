<template>
  <main class="trial-page">
    <div class="trial-opening rg-hero-dotted rg-hero-palette">
      <div class="trial-hero trial-container">
        <section
          class="trial-hero-copy rg-hero-intro"
          aria-labelledby="trial-title"
        >
          <HomeHeroHeadline
            :title="`Try RevoGrid ${selectedTrial.shortName}`"
            :rotating-term="selectedTrial.shortName"
            :products="trialProductNames"
            :active-index="trialProductIndex"
            heading-id="trial-title"
          />
          <p class="rg-hero-sub">
            Evaluate advanced grid features in your own app, or run the public
            starter to see working examples. No signup or license key required.
          </p>
          <div class="rg-actions">
            <VPButton
              size="big"
              theme="brand"
              href="#trial-install"
              @click="highlightInstallPanel"
              >Install with npm</VPButton
            >
            <VPButton size="big" theme="alt" href="#trial-starter"
              >Go to the trial starter</VPButton
            >
          </div>
          <p class="trial-terms">
            <strong>{{ litePlan.trial.durationDays }} days to evaluate</strong>
            <a href="#trial-build">Trial build limitations</a>
          </p>
        </section>

        <aside
          id="trial-install"
          ref="installPanel"
          class="quick-start-panel"
          aria-label="Trial installation commands"
          tabindex="-1"
        >
          <SharedCodePanel
            v-model="activeProduct"
            class="shared-code-panel--inset shared-code-panel--wrap"
            :tabs="setupTabs"
            tabs-label="Choose trial installation instructions"
            footer-badge=""
            :on-copy="copySetup"
            :copy-feedback="
              copyFeedback?.placement === 'setup'
                ? copyFeedback.status
                : undefined
            "
          />
        </aside>
      </div>
    </div>

    <HomeStatsTrust :section="{ kicker: 'Used by teams at' }" />

    <section
      class="trial-section trial-container trial-integration"
      aria-labelledby="trial-imports-title"
    >
      <div class="trial-section-heading">
        <h2 id="trial-imports-title">Add it to your app</h2>
        <p>
          Use the Pro trial to build an expandable task grid. These examples use
          <code>@revolist/rv-pro-trial</code> and
          <code>@revolist/rv-pro-trial/styles.css</code>.
        </p>
        <p v-if="frameworkWrapper">
          Install the framework wrapper as well:
          <code>npm install {{ frameworkWrapper }}</code
          >.
        </p>
        <h3>Run a Tree example in Vite</h3>
        <p>Add the example to your app after installing the dependencies.</p>
        <p>
          Start your app and toggle <strong>Project</strong>. The
          <strong>Review</strong> row disappears on collapse and returns on
          expand.
        </p>
      </div>
      <SharedCodePanel
        v-model="integrationFramework"
        class="shared-code-panel--inset shared-code-panel--wrap"
        :tabs="trialFrameworkExamples"
        footer-badge=""
      />
    </section>

    <section
      id="trial-starter"
      class="starter-section"
      aria-labelledby="trial-starter-title"
      tabindex="-1"
    >
      <div class="trial-section trial-container trial-starter-grid">
        <div class="trial-section-heading">
          <h2 id="trial-starter-title">Run a working project</h2>
          <p>
            Use the public GitHub starter to run Tree, Pivot, Gantt, and
            Scheduler examples. Kanban requires a separate install.
          </p>
          <div class="trial-actions" aria-label="Start evaluating RevoGrid Pro">
            <ProDocButton
              href="https://github.com/revolist/revogrid-pro-trial"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              @click="trackTrialClick('trial_starter_click', 'hero_starter')"
            >
              <FontAwesomeSvgIcon name="github" />
              Clone Trial Starter
            </ProDocButton>
            <button
              class="rg-btn rg-btn-secondary"
              type="button"
              :aria-expanded="starterInstructionsOpen"
              aria-controls="trial-starter-instructions"
              @click="starterInstructionsOpen = !starterInstructionsOpen"
            >
              <FontAwesomeSvgIcon
                :name="starterInstructionsOpen ? 'chevronDown' : 'chevronRight'"
              />
              Run the starter locally
            </button>
          </div>

          <div
            v-show="starterInstructionsOpen"
            id="trial-starter-instructions"
            class="trial-starter-instructions"
          >
            <ClientOnly>
              <Stepper
                class="landing-stepper"
                label="Run the starter locally"
                orientation="vertical"
                :step="0"
                :steps="starterSteps"
              >
                <template #stepDetails="{ index }">
                  <a
                    v-if="index === 0"
                    href="https://github.com/revolist/revogrid-pro-trial#quick-start"
                    >See the starter prerequisites.</a
                  >
                  <TrialCodeBlock
                    v-if="index === 1"
                    class="shared-code-panel--wrap"
                    label="Terminal"
                    language="bash"
                    :code="starterCommand"
                    :feedback="
                      copyFeedback?.placement === 'starter'
                        ? copyFeedback.status
                        : undefined
                    "
                    @copy="copyCommand(starterCommand, 'starter')"
                  />
                </template>
              </Stepper>
            </ClientOnly>
          </div>
        </div>
        <TrialTreePreview />
      </div>
    </section>

    <div class="trial-guide trial-container">
      <section
        id="trial-build"
        class="trial-guide-item"
        aria-labelledby="trial-build-title"
        tabindex="-1"
      >
        <div class="trial-section-heading">
          <h2 id="trial-build-title">Trial build limitations</h2>
          <p>
            Trial builds are for evaluation only. You cannot redistribute them
            or use them in production.
          </p>
        </div>
        <div class="trial-section-content">
          <aside
            class="trial-build-notice"
            aria-labelledby="trial-build-notice-title"
          >
            <h3 id="trial-build-notice-title">Performance and security</h3>
            <p>
              Trial packages contain obfuscated JavaScript. Their packaging can
              affect runtime performance, build time, memory usage, bundle
              optimization, and debugging. Trial protection may also trigger
              <code>eval</code>-related Content Security Policy (CSP)
              restrictions or Electron security warnings.
            </p>
            <p>
              Use the trial to explore features and integration. For final
              performance and security validation, use the licensed packages.
              <a
                href="https://pro.rv-grid.com/legal/trial/#trial-build-limitations"
                >Read about trial build limitations.</a
              >
            </p>
          </aside>
        </div>
      </section>

      <section class="trial-guide-item" aria-labelledby="trial-migration-title">
        <div class="trial-section-heading">
          <h2 id="trial-migration-title">Switch to licensed packages</h2>
          <p>
            Compare
            <a href="/pricing"
              >{{ litePlan.name }} and {{ advancedPlan.name }}</a
            >
            before you deploy.
          </p>
        </div>
        <div class="trial-section-content">
          <ol class="trial-migration-steps">
            <li>Configure the licensed npm registry.</li>
            <li>Replace trial dependencies and update your imports.</li>
            <li>Run a clean production build.</li>
          </ol>
          <CollapsibleSection
            title="All trial imports and migration to paid packages"
            class-name="trial-example"
          >
            <p>
              Install <code>@revolist/revogrid</code> and the Pro trial for
              every example. Add only the product you need. For each package
              below, import its stylesheet by appending
              <code>/styles.css</code>.
            </p>
            <ul class="trial-migration-packages">
              <li v-for="option in trialOptions" :key="option.id">
                {{ option.shortName }} <code>{{ option.packageName }}</code> →
                <code>{{ option.paidPackage }}</code>
              </li>
            </ul>
            <p>
              After purchase, change the project’s <code>@revolist</code>
              registry and configure access using the
              <a href="https://pro.rv-grid.com/guides/installation-npm/"
                >paid installation guide</a
              >. Keep tokens out of source control. Replace the trial
              dependencies and update JavaScript and CSS imports together.
            </p>
            <p>
              The starter uses npm aliases. Replace the trial aliases in
              <code>package.json</code> with licensed versions and keep the
              existing paid imports. Refresh the lockfile, check for residual
              trial packages and run a clean production build before deploying.
            </p>
          </CollapsibleSection>
        </div>
      </section>
    </div>

    <section class="trial-support" aria-labelledby="trial-support-title">
      <div class="trial-section trial-container">
        <div class="trial-section-heading">
          <h2 id="trial-support-title">Talk through your evaluation</h2>
          <p>
            Ask us about integration, architecture, or licensing. This form is
            optional.
          </p>
        </div>
        <div class="trial-form-panel">
          <TrialRequestForm
            title="How can we help?"
            submit-label="Contact us"
            request-type="trial"
            :demo-id="demoId"
            :experiment-variant="experimentVariant"
            success-title="Message received"
            success-message="Our team will get back to you as soon as possible."
          />
        </div>
      </div>
    </section>

    <div class="trial-faq">
      <div class="trial-container">
        <CommercialFaq id="trial-faq" />
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import { CollapsibleSection, Stepper } from '@revolist/ui/vue';
import '@revolist/ui/styles.css';
import '../.vitepress/theme/home-v2/landing-stepper.css';
import { VPButton } from 'vitepress/theme';
import SharedCodePanel from '../.vitepress/theme/home-v2/SharedCodePanel.vue';
import HomeHeroHeadline from '../.vitepress/theme/home-v2/hero/HomeHeroHeadline.vue';
import '../.vitepress/theme/home-v2/hero/hero-intro.css';
import FontAwesomeSvgIcon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import {
  getAnalyticsExperimentVariant,
  trackSiteAnalytics,
} from '../.vitepress/theme/siteAnalytics';
import HomeStatsTrust from '../.vitepress/theme/home-v2/HomeStatsTrust.vue';
import { getPlan } from '../commercial/productCatalog';
import CommercialFaq from './CommercialFaq.vue';
import ProDocButton from './ProDocButton.vue';
import TrialCodeBlock from './TrialCodeBlock.vue';
import TrialRequestForm from './TrialRequestForm.vue';
import TrialTreePreview from './TrialTreePreview.vue';
import { trialFrameworkExamples } from './trial-framework-examples';

const litePlan = getPlan('pro-lite');
const advancedPlan = getPlan('pro-advanced');

type TrialProductId = 'pro' | 'pivot' | 'kanban' | 'gantt' | 'scheduler';

interface TrialOption {
  id: TrialProductId;
  shortName: string;
  packageName: string;
  paidPackage: string;
  commands: string[];
}

const baseInstallCommands = [
  'npm install @revolist/revogrid',
  'npm install @revolist/rv-pro-trial',
];

const trialOptions: TrialOption[] = [
  {
    id: 'pro',
    shortName: 'Pro',
    packageName: '@revolist/rv-pro-trial',
    paidPackage: '@revolist/revogrid-pro',
    commands: baseInstallCommands,
  },
  {
    id: 'pivot',
    shortName: 'Pivot',
    packageName: '@revolist/pivot-trial',
    paidPackage: '@revolist/pivot',
    commands: [...baseInstallCommands, 'npm install @revolist/pivot-trial'],
  },
  {
    id: 'kanban',
    shortName: 'Kanban',
    packageName: '@revolist/kanban-trial',
    paidPackage: '@revolist/kanban',
    commands: [...baseInstallCommands, 'npm install @revolist/kanban-trial'],
  },
  {
    id: 'gantt',
    shortName: 'Gantt',
    packageName: '@revolist/gantt-trial',
    paidPackage: '@revolist/gantt',
    commands: [...baseInstallCommands, 'npm install @revolist/gantt-trial'],
  },
  {
    id: 'scheduler',
    shortName: 'Scheduler',
    packageName: '@revolist/scheduler-trial',
    paidPackage: '@revolist/scheduler',
    commands: [...baseInstallCommands, 'npm install @revolist/scheduler-trial'],
  },
];

const trialProductNames = trialOptions.map((option) => option.shortName);

const starterInstructionsOpen = ref(false);
const route = useRoute();
const router = useRouter();
const trialQuery = computed(() => new URLSearchParams(route.query));
const selectedTrial = computed(() =>
  findTrialOption(trialQuery.value.get('product')),
);
const trialProductIndex = computed(() =>
  trialOptions.indexOf(selectedTrial.value),
);
const installPanel = ref<HTMLElement>();
let installHighlight: Animation | undefined;

function highlightInstallPanel(event: MouseEvent) {
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;

  installHighlight?.cancel();
  installHighlight = installPanel.value?.animate(
    [
      { outlineOffset: '3px', outlineColor: 'var(--rg-green)' },
      { outlineOffset: '9px', outlineColor: 'var(--rg-green)', offset: 0.4 },
      { outlineOffset: '3px', outlineColor: 'var(--rg-green)' },
    ],
    { duration: 760, easing: 'ease-in-out' },
  );
}

onBeforeUnmount(() => installHighlight?.cancel());

const demoId = ref<string>();
const experimentVariant = ref<string>();
type CopyPlacement = 'setup' | 'starter';

const copyFeedback = ref<{
  placement: CopyPlacement;
  status: 'copied' | 'unavailable';
}>();
let copyRequest = 0;
let copyConfirmationTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(clearCopyFeedback);
watch(selectedTrial, clearCopyFeedback);

function clearCopyFeedback() {
  copyRequest += 1;
  clearTimeout(copyConfirmationTimer);
  copyFeedback.value = undefined;
}
const registryCommand =
  'npm config set "@revolist:registry=https://trial.rv-grid.com" --location=project';
const starterSteps = [
  {
    id: 'prerequisites',
    label: 'Set up Node.js',
    description:
      'Use a supported Node.js version (24 LTS recommended) with Corepack. Corepack uses the starter’s pinned pnpm version. You can also use a supported pnpm 10 version directly.',
  },
  {
    id: 'run',
    label: 'Clone and run the starter',
    description:
      'Run these commands in your terminal, then open the URL printed by Vite.',
  },
  {
    id: 'tree',
    label: 'Try the Tree example',
    description:
      'Collapse all hides “API contracts”. Expand all brings it back.',
  },
];
const starterCommand = `git clone https://github.com/revolist/revogrid-pro-trial.git
cd revogrid-pro-trial
corepack pnpm install --frozen-lockfile
corepack pnpm dev`;
const integrationFramework = ref('JavaScript');
const frameworkWrapper = computed(
  () =>
    trialFrameworkExamples.find(({ id }) => id === integrationFramework.value)
      ?.wrapper,
);

const setupTabs = trialOptions.map((option) => ({
  id: option.id,
  label: option.shortName,
  lang: 'bash',
  code: [registryCommand, ...option.commands].join('\n'),
  highlightLine: option.commands.length + 1,
}));

const activeProduct = computed({
  get: () => selectedTrial.value.id,
  set: (product: string) => {
    if (product !== selectedTrial.value.id)
      void router.go(trialOptionHref(product));
  },
});

function copySetup() {
  const tab = setupTabs.find((tab) => tab.id === activeProduct.value);
  if (tab) void copyCommand(tab.code, 'setup');
}

function findTrialOption(product: string | null): TrialOption {
  const normalizedProduct =
    product === 'event-scheduler' ? 'scheduler' : product;
  return (
    trialOptions.find((option) => option.id === normalizedProduct) ??
    trialOptions[0]
  );
}

function trialOptionHref(product: string): string {
  const query = new URLSearchParams({ product });
  if (demoId.value) query.set('demo_id', demoId.value);
  if (experimentVariant.value)
    query.set('experiment_variant', experimentVariant.value);
  return `/trial?${query.toString()}`;
}

onMounted(() => {
  const query = new URLSearchParams(window.location.search);
  const incomingDemoId = query.get('demo_id')?.trim();
  demoId.value =
    incomingDemoId && /^[a-z0-9-]{1,80}$/i.test(incomingDemoId)
      ? incomingDemoId
      : undefined;
  experimentVariant.value = getAnalyticsExperimentVariant(window.location);
});

function trackTrialClick(
  event: 'trial_starter_click',
  placement: 'hero_starter',
) {
  trackSiteAnalytics(
    event,
    {
      placement,
      ...(demoId.value ? { demo_id: demoId.value } : {}),
      ...(experimentVariant.value
        ? { experiment_variant: experimentVariant.value }
        : {}),
    },
    `${event}:${placement}:${demoId.value ?? 'direct'}`,
  );
}

async function copyCommand(command: string, placement: CopyPlacement) {
  const request = ++copyRequest;
  clearTimeout(copyConfirmationTimer);
  copyFeedback.value = undefined;
  try {
    await navigator.clipboard.writeText(command);
  } catch {
    if (request === copyRequest) {
      copyFeedback.value = { placement, status: 'unavailable' };
    }
    return;
  }

  if (request !== copyRequest) return;
  copyFeedback.value = { placement, status: 'copied' };
  copyConfirmationTimer = setTimeout(() => {
    copyFeedback.value = undefined;
  }, 2000);
  if (placement === 'setup') {
    trackSiteAnalytics('trial_command_copy', { placement });
  }
}
</script>

<style scoped src="./trial-page.css"></style>
