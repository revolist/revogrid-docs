[RevoGrid Documentation v4.32.2](README.md) / PendingColumnFocusRestore

# Type Alias: PendingColumnFocusRestore

```ts
type PendingColumnFocusRestore: {
  colIndex: ColIndex;
  colType: DimensionCols;
  prevStoreX: ColIndex;
  prop: ColumnProp;
  rowIndex: RowIndex;
  rowType: DimensionRows;
};
```

Logical focus marker captured before column viewport ownership changes.
Used when a selected column is pinned/unpinned so focus can be restored by
column prop after the column moves between rgCol, colPinStart, or colPinEnd.

## Type declaration

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `colIndex` | [`ColIndex`](TypeAlias.ColIndex.md) | [src/types/selection.ts:91](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/selection.ts#L91) |
| `colType` | [`DimensionCols`](TypeAlias.DimensionCols.md) | [src/types/selection.ts:90](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/selection.ts#L90) |
| `prevStoreX` | [`ColIndex`](TypeAlias.ColIndex.md) | [src/types/selection.ts:92](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/selection.ts#L92) |
| `prop` | [`ColumnProp`](TypeAlias.ColumnProp.md) | [src/types/selection.ts:89](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/selection.ts#L89) |
| `rowIndex` | [`RowIndex`](TypeAlias.RowIndex.md) | [src/types/selection.ts:94](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/selection.ts#L94) |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) | [src/types/selection.ts:93](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/selection.ts#L93) |

## Defined in

[src/types/selection.ts:88](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/selection.ts#L88)
