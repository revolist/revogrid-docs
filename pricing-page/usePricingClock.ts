import { onBeforeUnmount, onMounted, ref } from 'vue';
import { PRODUCT_CATALOG } from '../commercial/productCatalog';

const promotionBoundaries = PRODUCT_CATALOG.promotions
  .flatMap(({ startsAt, cutoffAt }) => [
    Date.parse(startsAt),
    Date.parse(cutoffAt),
  ])
  .sort((left, right) => left - right);

export function usePricingClock() {
  const clock = ref(new Date());
  let timer: ReturnType<typeof setTimeout> | undefined;

  function refresh() {
    clock.value = new Date();
    const now = clock.value.getTime();
    const nextBoundary = promotionBoundaries.find((boundary) => boundary > now);
    if (nextBoundary !== undefined) {
      timer = setTimeout(refresh, Math.min(nextBoundary - now, 2_147_483_647));
    }
  }

  onMounted(refresh);
  onBeforeUnmount(() => {
    if (timer !== undefined) clearTimeout(timer);
  });

  return clock;
}
