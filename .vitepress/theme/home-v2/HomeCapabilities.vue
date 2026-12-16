<template>
  <HomeCapabilitiesSection :section="section" :snippets="snippets" />
</template>

<script lang="ts" setup>
import HomeCapabilitiesSection from './capabilities/HomeCapabilitiesSection.vue';
import type { CapabilitySnippet } from './capabilities/types';
import type { HomeV2Record } from './homeV2Utils';

defineProps<{
  section?: HomeV2Record;
  snippets?: CapabilitySnippet[];
}>();
</script>
