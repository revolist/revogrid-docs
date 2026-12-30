## VNode Reactive DOM

RevoGrid uses a reactive DOM model (similar to [Vue's rendering mechanism](https://vuejs.org/guide/extras/rendering-mechanism) and [React's rendering model](https://react.dev/learn/render-and-commit)). Virtualized rendering and reactive updates reduce unnecessary DOM work. Changes that alter the source, layout or active plugins can still require broader updates. Keep per-cell work small and measure scrolling, editing and data refresh separately.
