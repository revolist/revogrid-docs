import type {} from '@revolist/revogrid';

function validQuantity(value: unknown): boolean {
  return (
    (typeof value === 'number' || typeof value === 'string') &&
    String(value).trim() !== '' &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  );
}

export function attachEditing(
  grid: HTMLRevoGridElement,
  save: (patch: { id: string; changes: Record<string, unknown> }) => void,
): void {
  grid.addEventListener('beforeedit', event => {
    const detail = event.detail;
    if (detail.prop !== 'quantity') return;

    if (!validQuantity(detail.val)) {
      event.preventDefault();
      return;
    }

    detail.val = Number(detail.val);
  });

  grid.addEventListener('beforerangeedit', event => {
    const patches = Object.values(event.detail.data);

    for (const patch of patches) {
      if ('quantity' in patch && !validQuantity(patch.quantity)) {
        event.preventDefault();
        return;
      }
    }

    for (const patch of patches) {
      if ('quantity' in patch) {
        patch.quantity = Number(patch.quantity);
      }
    }
  });

  grid.addEventListener('afteredit', event => {
    const detail = event.detail;

    if ('models' in detail) {
      for (const [index, changes] of Object.entries(detail.data)) {
        const model = detail.models[Number(index)];
        if (!model || typeof model.id !== 'string') continue;
        if (Object.keys(changes).length === 0) continue;

        save({ id: model.id, changes: { ...changes } });
      }
      return;
    }

    const { model, prop, val } = detail;
    if (typeof model.id !== 'string') return;

    save({ id: model.id, changes: { [prop]: val } });
  });
}