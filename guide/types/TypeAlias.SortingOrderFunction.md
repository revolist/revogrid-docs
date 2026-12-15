[RevoGrid Documentation v4.34.0](README.md) / SortingOrderFunction

# Type Alias: SortingOrderFunction

```ts
type SortingOrderFunction: Record<ColumnProp, CellCompareFunc | undefined>;
```

Comparator functions indexed by column property.

Undefined comparator entries are treated as inactive sorting entries.

## Defined in

[src/plugins/sorting/sorting.types.ts:19](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.types.ts#L19)
