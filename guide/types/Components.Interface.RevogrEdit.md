[RevoGrid Documentation v4.32.1](README.md) / [Components](Namespace.Components.md) / RevogrEdit

# Interface: RevogrEdit

Represents a cell editor in a grid.
It manages the editing of cells by handling events, saving data, rendering the editor UI,
and managing the lifecycle of the editor instance.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `additionalData` | `any` | Additional data to pass to renderer | [src/components.d.ts:462](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L462) |
| `beforeDisconnect` | () => `Promise`\<`void`\> | Before editor got disconnected. Can be triggered multiple times before actual disconnect. | [src/components.d.ts:466](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L466) |
| `cancelChanges` | () => `Promise`\<`void`\> | Cancel pending changes flag. Editor will be closed without autosave. | [src/components.d.ts:470](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L470) |
| `column` | `null` \| [`ColumnDataSchemaModel`](Interface.ColumnDataSchemaModel.md)\<[`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>, [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`ColumnProp`](TypeAlias.ColumnProp.md)\> | Column data for editor. | [src/components.d.ts:474](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L474) |
| `editCell` | [`EditCell`](TypeAlias.EditCell.md) | Cell to edit data. | [src/components.d.ts:478](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L478) |
| `editor` | `null` \| [`EditorCtr`](TypeAlias.EditorCtr.md) | Custom editors register | [src/components.d.ts:482](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L482) |
| `requestEdit?` | () => `boolean` | Prepare the editor to start editing through the selection owner. | [src/components.d.ts:486](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L486) |
| `saveOnClose` | `boolean` | Save on editor close. Defines if data should be saved on editor close. **Default** `false` | [src/components.d.ts:491](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/components.d.ts#L491) |
