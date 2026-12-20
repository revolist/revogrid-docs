---
title: RevoGrid Pro Pricing and Feature Comparison
description: Compare Open Source, Pro Lite, and Pro Advanced across spreadsheet editing, data loading, formatting, integrations, and the Pivot, Gantt, Kanban, and Scheduler modules.
sidebar: false
aside: false
editLink: false
footer: true
prev: false
next: false
layout: custom
breadcrumbs: false
---

<script lang="ts" setup>

import { ref } from 'vue'
import ContactForm from './ContactForm.vue'
import Table from './FeaturesCompareTable.vue'
import { featureTableGroups, featureTablePlans } from './featureTableData'

let showForm = ref(false) // isVisible
const plans = featureTablePlans
const features = featureTableGroups
</script>

<div style="text-align: center">

<Badge type="tip" text="Pricing" />

# RevoGrid Pro pricing and feature comparison

[Watch the feature overview](/pro) · [Plan a team purchase](/enterprise)

Use the arrows beside feature names to see more detail.

</div>

<Table :plans="plans" :features="features" />

<br />

### Useful links

[Privacy Policy](./policies/privacy) | [Terms of Service](./policies/terms) | [License](./policies/license) | [Security Policy](./policies/security) | <a href="#contact" @click="showForm = true">Contact us</a>

<ContactForm :isVisible="showForm" @close="showForm = false"/>

<br />

<!--@include: ./_frequent-questions.md -->
