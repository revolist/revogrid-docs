import RevoGrid from '@revolist/vue3-datagrid';
import {
  computed,
  createApp,
  h,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  withDirectives,
  type Directive,
} from 'vue';
import {
  columns,
  gridData,
  plugins,
  projectStorage,
  watchTheme,
} from './project';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';
import './style.css';

const ganttProperties: Directive<
  HTMLRevoGridElement,
  ReturnType<typeof gridData>
> = {
  beforeMount(grid, { value }) {
    const { source: _source, ...properties } = value;
    Object.assign(grid, properties);
  },
};

export function mount(root: HTMLElement) {
  const app = createApp({
    setup() {
      const storage = projectStorage('vue');
      const initial = storage.initial();
      const project = shallowRef(initial.project);
      const message = ref(initial.message);
      const theme = ref('compact');
      const revision = ref(0);
      const data = computed(() => gridData(project.value));
      let stopTheme = () => {};
      onMounted(() => {
        stopTheme = watchTheme((value) => {
          theme.value = value;
        });
      });
      onUnmounted(() => stopTheme());

      function load(action: 'reload' | 'reset') {
        const result = storage[action]();
        message.value = result.message;
        if (result.project) {
          project.value = result.project;
          revision.value++;
        }
      }

      return () =>
        h(
          'section',
          {
            class: 'gantt-starter',
            'data-theme': theme.value,
            'onGantt-project-commitCapture': (event: Event) => {
              message.value = storage.commit(event);
            },
          },
          [
            h('div', { class: 'starter-controls' }, [
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    message.value = storage.save();
                  },
                },
                'Save project',
              ),
              h(
                'button',
                { type: 'button', onClick: () => load('reload') },
                'Reload saved',
              ),
              h(
                'button',
                { type: 'button', onClick: () => load('reset') },
                'Reset sample',
              ),
              h(
                'span',
                { class: 'starter-status', role: 'status' },
                message.value,
              ),
            ]),
            withDirectives(
              h(RevoGrid, {
                key: revision.value,
                columns,
                plugins,
                theme: theme.value,
                source: data.value.source,
              }),
              [[ganttProperties, data.value]],
            ),
          ],
        );
    },
  });
  app.mount(root);
  return () => app.unmount();
}
