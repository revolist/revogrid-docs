[RevoGrid Documentation v4.32.2](README.md) / SortingColumnOrder

# Type Alias: SortingColumnOrder

```ts
type SortingColumnOrder: ColumnProp[];
```

Active sorting priority in click/config insertion order.

This is stored separately from `SortingOrder` because JavaScript object keys
that look like integers are enumerated in numeric order, not insertion order.

## Defined in

[src/plugins/sorting/sorting.types.ts:42](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/plugins/sorting/sorting.types.ts#L42)
