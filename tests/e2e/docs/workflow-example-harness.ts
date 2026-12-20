import { createApp, type App } from 'vue';
import Clipboard from '../../../excel-data-grid/workflow-examples/ClipboardExample.vue';
import Editing from '../../../excel-data-grid/workflow-examples/EditingExample.vue';
import Filtering from '../../../excel-data-grid/workflow-examples/FilteringExample.vue';
import Structure from '../../../excel-data-grid/workflow-examples/StructureExample.vue';
import Grouping from '../../../excel-data-grid/workflow-examples/GroupingExample.vue';
import Tree from '../../../excel-data-grid/workflow-examples/TreeExample.vue';
import Remote from '../../../excel-data-grid/workflow-examples/RemoteExample.vue';

const components = {
  Clipboard,
  Editing,
  Filtering,
  Structure,
  Grouping,
  Tree,
  Remote,
};
let app: App | undefined;
export function mountExample(name: keyof typeof components) {
  app?.unmount();
  document.querySelector('#workflow-example-test')?.remove();
  const root = document.createElement('div');
  root.id = 'workflow-example-test';
  root.style.cssText =
    'position:fixed;inset:0;z-index:9999;background:white;overflow:auto';
  document.body.append(root);
  app = createApp(components[name]);
  app.mount(root);
}
