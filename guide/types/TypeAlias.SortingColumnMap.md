[RevoGrid Documentation v4.32.2](README.md) / SortingColumnMap

# Type Alias: SortingColumnMap

```ts
type SortingColumnMap: Record<ColumnProp, Partial<ColumnRegular> | undefined>;
```

Column metadata indexed by column property.

This is an internal companion map for `SortingOrderFunction`. It lets the
sorting helper detect the default comparer path without mutating
`CellCompareFunc` instances or changing the public comparator contract.

## Defined in

[src/plugins/sorting/sorting.types.ts:31](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/plugins/sorting/sorting.types.ts#L31)
