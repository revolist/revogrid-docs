import '@revolist/revogrid';
import '@revolist/scheduler';

// Core's React JSX types do not list optional product-plugin properties.
// Reuse Scheduler's published element types; this adds no runtime behavior.
declare module '@revolist/revogrid' {
  namespace JSX {
    interface RevoGrid {
      eventScheduler?: HTMLRevoGridElement['eventScheduler'];
      eventSchedulerResources?: HTMLRevoGridElement['eventSchedulerResources'];
      eventSchedulerAvailability?: HTMLRevoGridElement['eventSchedulerAvailability'];
      eventSchedulerTemplates?: HTMLRevoGridElement['eventSchedulerTemplates'];
      eventSchedulerCoverageRequirements?: HTMLRevoGridElement['eventSchedulerCoverageRequirements'];
    }
  }
}
