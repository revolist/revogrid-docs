import { useMemo, useState } from 'react';
import { renderControl } from '@revolist/ui';
import '@revolist/ui/styles.css';
import {
  RevoGrid,
  Template,
  type ColumnRegular,
} from '@revolist/react-datagrid';

interface ExampleProps {
  isDark?: boolean;
}

const themeFor = (isDark?: boolean) => (isDark ? 'darkMaterial' : 'material');

const groupColumns = [
  { prop: 'task', name: 'Task', size: 180 },
  { prop: 'status', name: 'Status', size: 140 },
];
const statuses = ['Active', 'Pending', 'Completed'];
const groupRows = Array.from({ length: 45 }, (_, index) => ({
  task: `Task ${index + 1}`,
  status: statuses[index % statuses.length],
}));
const grouping = { props: ['status'] };

export function GroupingExample({ isDark }: ExampleProps) {
  return (
    <RevoGrid
      columns={groupColumns}
      source={groupRows}
      grouping={grouping}
      readonly
      theme={themeFor(isDark)}
    />
  );
}

const selectionRows = Array.from({ length: 1000 }, (_, id) => ({
  id,
  name: `Row ${id + 1}`,
}));

export function MultiselectExample({ isDark }: ExampleProps) {
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const columns = useMemo<ColumnRegular[]>(
    () => [
      {
        prop: 'selected',
        name: 'Select',
        size: 80,
        columnTemplate: (h) =>
          renderControl(h, 'input', {
            type: 'checkbox',
            'aria-label': 'Select all rows',
            checked: selected.size === selectionRows.length,
            indeterminate:
              selected.size > 0 && selected.size < selectionRows.length,
            onChange: (event: Event) =>
              setSelected(
                new Set(
                  (event.target as HTMLInputElement).checked
                    ? selectionRows.map(({ id }) => id)
                    : [],
                ),
              ),
          }),
        cellTemplate: (h, { model }) =>
          renderControl(h, 'input', {
            type: 'checkbox',
            'aria-label': `Select ${model.name}`,
            checked: selected.has(model.id),
            onChange: (event: Event) => {
              const checked = (event.target as HTMLInputElement).checked;
              setSelected((previous) => {
                const next = new Set(previous);
                if (checked) next.add(model.id);
                else next.delete(model.id);
                return next;
              });
            },
          }),
      },
      { prop: 'name', name: 'Row', size: 160 },
    ],
    [selected],
  );

  return (
    <RevoGrid
      columns={columns}
      source={selectionRows}
      readonly
      canFocus={false}
      theme={themeFor(isDark)}
    />
  );
}

const tree = [
  { name: 'Marketing', children: [{ name: 'Campaigns' }, { name: 'Events' }] },
  {
    name: 'Engineering',
    children: [
      { name: 'Platform', children: [{ name: 'Infrastructure' }] },
      { name: 'Applications' },
    ],
  },
];

type TreeNode = { name: string; children?: TreeNode[] };
type TreeRow = { name: string; level: number };
function flattenTree(nodes: TreeNode[], level = 0): TreeRow[] {
  return nodes.flatMap(({ name, children }) => [
    { name, level },
    ...flattenTree(children ?? [], level + 1),
  ]);
}

const treeRows = flattenTree(tree);
const treeColumns: ColumnRegular[] = [
  {
    name: 'Team',
    prop: 'name',
    size: 210,
    cellTemplate: Template(({ model, value }) => (
      <span style={{ paddingInlineStart: model.level * 20 }}>{value}</span>
    )),
  },
  { name: 'Level', prop: 'level', size: 80 },
];

export function CoreTreeExample({ isDark }: ExampleProps) {
  return (
    <RevoGrid
      columns={treeColumns}
      source={treeRows}
      readonly
      theme={themeFor(isDark)}
    />
  );
}
