[RevoGrid Documentation v4.34.0](README.md) / [Components](Namespace.Components.md) / RevogrOrderEditor

# Interface: RevogrOrderEditor

Component for handling row order editor.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `clearOrder` | () => `Promise`\<`void`\> | - | [src/components.d.ts:655](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L655) |
| `dataStore` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<[`DataType`](TypeAlias.DataType.md), [`DimensionRows`](TypeAlias.DimensionRows.md)\>\> | Static stores, not expected to change during component lifetime | [src/components.d.ts:659](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L659) |
| `dimensionCol` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | Dimension settings X | [src/components.d.ts:663](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L663) |
| `dimensionRow` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | Dimension settings Y | [src/components.d.ts:667](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L667) |
| `dragStart` | (`e`: [`DragStartEvent`](Interface.DragStartEvent.md)\<[`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>, [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>\>) => `Promise`\<`void`\> | - | [src/components.d.ts:668](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L668) |
| `endOrder` | (`e`: `MouseEvent`) => `Promise`\<`void`\> | - | [src/components.d.ts:669](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L669) |
| `parent` | `HTMLElement` | Parent element | [src/components.d.ts:673](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L673) |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) | - | [src/components.d.ts:674](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L674) |
