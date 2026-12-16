import { controlExample } from './control/example';
import { editingExample } from './editing/example';
import { formattingExample } from './formatting/example';
import {
  cellRenderersExample,
  createVirtualScrollExample,
  customEditorsExample,
  frameworkApiExample,
  licensingExample,
} from './framework';
import { treeExample } from './tree/example';
import type { CapabilityExample } from '../types';

const capabilityExamples: Partial<Record<string, CapabilityExample>> = {
  editing: editingExample,
  control: controlExample,
  formatting: formattingExample,
  tree: treeExample,
  'cell-renderers': cellRenderersExample,
  'custom-editors': customEditorsExample,
  'framework-api': frameworkApiExample,
  licensing: licensingExample,
};

export function getCapabilityExample(id: string) {
  return id === 'virtual-scroll'
    ? createVirtualScrollExample()
    : capabilityExamples[id];
}
