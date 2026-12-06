---
title: AI Agent Demo
description: Try the RevoGrid AI assistant with an interactive data grid. Ask questions about the records and use the assistant to filter, sort or explore the data.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
---

<script setup>
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import { useData } from 'vitepress'
import '@revolist/revogrid-pro/styles.css'
import '@revolist/ui/styles.css'
import AiAgent from '@revogrid-demos/pro-ai-agent/src/AiAssistant.vue'
import '@revolist/ui/styles/ai.css'
const { isDark } = useData()
const endpoint = import.meta.env.VITE_AI_AGENT_ENDPOINT?.trim() || undefined
</script>

<DemoPageLayout demo-id="ai-agent" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
  <div class="demo-main-widget"><AiAgent :is-dark="isDark" :endpoint="endpoint" /></div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget { min-height: 0; height: 100%; }
</style>
