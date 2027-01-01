<script setup>
import { VPTeamMembers } from 'vitepress/theme'
import { features } from './showoff-banner.features'
</script>

<template>
    <VPTeamMembers :members="features" size="small" />
</template>
<style lang="scss" scoped>
:deep() {
    .avatar {
        display: none;
    }
}
</style>
