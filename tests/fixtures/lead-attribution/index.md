<script setup>
import { onMounted } from 'vue'
import { firstAcquisitionContext } from '../../../.vitepress/theme/acquisitionContext'
import { hasAnalyticsConsent } from '../../../.vitepress/theme/analyticsConsent'
onMounted(() => {
  if (hasAnalyticsConsent(document.cookie)) {
    firstAcquisitionContext(window.location, document.referrer)
  }
})
</script>
# Acquisition fixture

[Open pricing](/pricing)
