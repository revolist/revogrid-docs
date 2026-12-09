[RevoGrid Documentation v4.33.0](README.md) / AfterSortingApplyEvent

# Type Alias: AfterSortingApplyEvent

```ts
type AfterSortingApplyEvent: {
  sorting: SortingOrder;
  sortingColumns: SortingColumnMap;
  sortingOrder: SortingColumnOrder;
  types: DimensionRows[];
};
```

Sorting information emitted after sorting is applied.

## Type declaration

| Name | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `sorting` | [`SortingOrder`](TypeAlias.SortingOrder.md) | Final active sorting order per column property. | [src/plugins/sorting/sorting.types.ts:61](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/sorting/sorting.types.ts#L61) |
| `sortingColumns` | [`SortingColumnMap`](TypeAlias.SortingColumnMap.md) | Column metadata indexed by sorted column property. | [src/plugins/sorting/sorting.types.ts:65](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/sorting/sorting.types.ts#L65) |
| `sortingOrder` | [`SortingColumnOrder`](TypeAlias.SortingColumnOrder.md) | Active sorting priority in click/config insertion order. | [src/plugins/sorting/sorting.types.ts:69](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/sorting/sorting.types.ts#L69) |
| `types` | [`DimensionRows`](TypeAlias.DimensionRows.md)[] | Row stores affected by the sorting run. | [src/plugins/sorting/sorting.types.ts:73](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/sorting/sorting.types.ts#L73) |

## Defined in

[src/plugins/sorting/sorting.types.ts:57](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/sorting/sorting.types.ts#L57)
