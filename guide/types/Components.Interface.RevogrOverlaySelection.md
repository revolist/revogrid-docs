[RevoGrid Documentation v4.34.0](README.md) / [Components](Namespace.Components.md) / RevogrOverlaySelection

# Interface: RevogrOverlaySelection

Component for overlaying the grid with the selection.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `additionalData` | `any` | Additional data to pass to renderer. | [src/components.d.ts:683](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L683) |
| `applyChangesOnClose` | `boolean` | If true applys changes when cell closes if not Escape. **Default** `false` | [src/components.d.ts:688](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L688) |
| `canDrag` | `boolean` | Enable revogr-order-editor component (read more in revogr-order-editor component). Allows D&D. | [src/components.d.ts:692](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L692) |
| `colData` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<[`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`DimensionCols`](TypeAlias.DimensionCols.md)\>\> | Column data store. | [src/components.d.ts:696](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L696) |
| `dataStore` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<[`DataType`](TypeAlias.DataType.md), [`DimensionRows`](TypeAlias.DimensionRows.md)\>\> | Row data store. | [src/components.d.ts:700](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L700) |
| `dimensionCol` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | Dimension settings X. | [src/components.d.ts:704](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L704) |
| `dimensionRow` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | Dimension settings Y. | [src/components.d.ts:708](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L708) |
| `editors` | [`Editors`](TypeAlias.Editors.md) | Custom editors register. | [src/components.d.ts:712](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L712) |
| `isMobileDevice` | `boolean` | Is mobile view mode. | [src/components.d.ts:716](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L716) |
| `lastCell` | [`Cell`](Interface.Cell.md) | Last real coordinates positions + 1. | [src/components.d.ts:720](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L720) |
| `range` | `boolean` | Range selection allowed. | [src/components.d.ts:724](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L724) |
| `readonly` | `boolean` | Readonly mode. | [src/components.d.ts:728](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L728) |
| `selectionStore` | [`Observable`](TypeAlias.Observable.md)\<[`SelectionStoreState`](TypeAlias.SelectionStoreState.md)\> | Selection, range, focus. | [src/components.d.ts:732](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L732) |
| `useClipboard` | `boolean` \| [`ClipboardConfig`](Interface.ClipboardConfig.md) | Enable revogr-clipboard component (read more in revogr-clipboard component). Allows copy/paste. Can be boolean or clipboard config. | [src/components.d.ts:736](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L736) |
