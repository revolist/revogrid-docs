[RevoGrid Documentation v4.34.0](README.md) / ViewportColumn

# Type Alias: ViewportColumn

```ts
type ViewportColumn: {
  colStore: Observable<DSourceState<ColumnRegular, DimensionCols>>;
  colType: DimensionCols;
  dimensions: DimensionStoreCollection;
  fixWidth: boolean;
  position: Cell;
  rowStores: RowDataSources;
  viewports: ViewportStoreCollection;
 } & Partial<RevogrViewportScroll> & {
  noHorizontalScrollTransfer: boolean;
} & Partial<RevogrHeader>;
```

## Type declaration

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `colStore` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<[`ColumnRegular`](Interface.ColumnRegular.md), [`DimensionCols`](TypeAlias.DimensionCols.md)\>\> | [src/types/viewport.interfaces.ts:47](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L47) |
| `colType` | [`DimensionCols`](TypeAlias.DimensionCols.md) | [src/types/viewport.interfaces.ts:38](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L38) |
| `dimensions` | [`DimensionStoreCollection`](TypeAlias.DimensionStoreCollection.md) | [src/types/viewport.interfaces.ts:44](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L44) |
| `fixWidth`? | `boolean` | [src/types/viewport.interfaces.ts:41](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L41) |
| `position` | [`Cell`](Interface.Cell.md) | [src/types/viewport.interfaces.ts:39](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L39) |
| `rowStores` | `RowDataSources` | [src/types/viewport.interfaces.ts:46](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L46) |
| `viewports` | [`ViewportStoreCollection`](TypeAlias.ViewportStoreCollection.md) | [src/types/viewport.interfaces.ts:43](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L43) |

## Type declaration

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `noHorizontalScrollTransfer`? | `boolean` | [src/types/viewport.interfaces.ts:49](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L49) |

## Defined in

[src/types/viewport.interfaces.ts:37](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/viewport.interfaces.ts#L37)
