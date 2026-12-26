<script setup>
import { ref } from 'vue'
import ContactForm from '../../../pro/ContactForm.vue'
import PricingTailoredPackageForm from '../../../pricing-page/PricingTailoredPackageForm.vue'
const contact = ref(false)
const tailored = ref(false)
</script>
# Inquiry fixture
<button @click="contact = true">Contact Sales</button>
<button @click="tailored = true">Tell us what you need</button>
<ContactForm :is-visible="contact" @close="contact = false" />
<PricingTailoredPackageForm :is-visible="tailored" @close="tailored = false" />
