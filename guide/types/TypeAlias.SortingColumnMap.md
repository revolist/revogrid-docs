[RevoGrid Documentation v4.34.0](README.md) / SortingColumnMap

# Type Alias: SortingColumnMap

```ts
type SortingColumnMap: Record<ColumnProp, Partial<ColumnRegular> | undefined>;
```

Column metadata indexed by column property.

This is an internal companion map for `SortingOrderFunction`. It lets the
sorting helper detect the default comparer path without mutating
`CellCompareFunc` instances or changing the public comparator contract.

## Defined in

[src/plugins/sorting/sorting.types.ts:31](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.types.ts#L31)
