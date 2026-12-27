import type {} from '@revolist/revogrid';

function normalizeQuantity(value: unknown): number | undefined {
  if (typeof value !== 'number' && typeof value !== 'string') {
    return undefined;
  }

  if (typeof value === 'string' && value.trim() === '') {
    return undefined;
  }

  const quantity = Number(value);
  return Number.isFinite(quantity) && quantity >= 0 ? quantity : undefined;
}

export function attachEditing(
  grid: HTMLRevoGridElement,
  save: (patch: { id: string; changes: Record<string, unknown> }) => void,
): void {
  grid.addEventListener('beforeedit', event => {
    const detail = event.detail;
    if (detail.prop !== 'quantity') return;

    const quantity = normalizeQuantity(detail.val);
    if (quantity === undefined) {
      event.preventDefault();
      return;
    }

    detail.val = quantity;
  });

  grid.addEventListener('beforerangeedit', event => {
    const { data } = event.detail;
    const normalized = new Map<number, number>();

    for (const key of Object.keys(data)) {
      const index = Number(key);
      const changes = data[index];
      if (!Object.prototype.hasOwnProperty.call(changes, 'quantity')) continue;

      const quantity = normalizeQuantity(changes.quantity);
      if (quantity === undefined) {
        event.preventDefault();
        return;
      }

      normalized.set(index, quantity);
    }

    for (const [index, quantity] of normalized) {
      data[index].quantity = quantity;
    }
  });

  grid.addEventListener('afteredit', event => {
    const detail = event.detail;

    if ('models' in detail) {
      for (const key of Object.keys(detail.data)) {
        const index = Number(key);
        const model = detail.models[index];
        const changes = detail.data[index];

        if (typeof model?.id !== 'string' || Object.keys(changes).length === 0) {
          continue;
        }

        save({ id: model.id, changes: { ...changes } });
      }
      return;
    }

    if (typeof detail.model.id !== 'string') return;

    save({
      id: detail.model.id,
      changes: { [detail.prop]: detail.val },
    });
  });
}