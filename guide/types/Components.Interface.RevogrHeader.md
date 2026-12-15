[RevoGrid Documentation v4.34.0](README.md) / [Components](Namespace.Components.md) / RevogrHeader

# Interface: RevogrHeader

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `accessible` | `boolean` | Enable accessible header semantics. **Default** `false` | [src/components.d.ts:595](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L595) |
| `additionalData` | `any` | Extra properties to pass into header renderer, such as vue or react components to handle parent **Default** `{}` | [src/components.d.ts:600](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L600) |
| `canResize` | `boolean` | If columns can be resized | [src/components.d.ts:604](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L604) |
| `colData` | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>[] | Columns - defines an array of grid columns. | [src/components.d.ts:608](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L608) |
| `columnFilter` | `boolean` | Column filter | [src/components.d.ts:612](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L612) |
| `dimensionCol` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | Dimension settings X | [src/components.d.ts:616](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L616) |
| `groupingDepth` | `number` | Grouping depth, how many levels of grouping **Default** `0` | [src/components.d.ts:621](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L621) |
| `groups` | [`Groups`](TypeAlias.Groups.md) | Column groups | [src/components.d.ts:625](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L625) |
| `headerRowIndices?` | [`HeaderRowIndices`](TypeAlias.HeaderRowIndices.md) | Logical ARIA row indices shared by the column panes. | [src/components.d.ts:629](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L629) |
| `readonly` | `boolean` | Readonly mode | [src/components.d.ts:633](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L633) |
| `resizeHandler` | ( \| `"r"` \| `"b"` \| `"rt"` \| `"lt"` \| `"rb"` \| `"lb"` \| `"l"` \| `"t"`)[] | Defines resize position | [src/components.d.ts:637](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L637) |
| `selectionStore` | [`Observable`](TypeAlias.Observable.md)\<[`SelectionStoreState`](TypeAlias.SelectionStoreState.md)\> | Selection, range, focus | [src/components.d.ts:641](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L641) |
| `type` | [`DimensionCols`](TypeAlias.DimensionCols.md) \| `"rowHeaders"` | Column type | [src/components.d.ts:645](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L645) |
| `viewportCol` | [`Observable`](TypeAlias.Observable.md)\<[`ViewportState`](Interface.ViewportState.md)\> | Viewport X | [src/components.d.ts:649](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L649) |
