[RevoGrid Documentation v4.34.0](README.md) / [JSX](Namespace.JSX.md) / RevogrEdit

# Interface: RevogrEdit

Represents a cell editor in a grid.
It manages the editing of cells by handling events, saving data, rendering the editor UI,
and managing the lifecycle of the editor instance.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `additionalData?` | `any` | Additional data to pass to renderer | [src/components.d.ts:2007](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2007) |
| `column?` | `null` \| [`ColumnDataSchemaModel`](Interface.ColumnDataSchemaModel.md)\<[`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>, [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`ColumnProp`](TypeAlias.ColumnProp.md)\> | Column data for editor. | [src/components.d.ts:2011](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2011) |
| `editCell?` | [`EditCell`](TypeAlias.EditCell.md) | Cell to edit data. | [src/components.d.ts:2015](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2015) |
| `editor?` | `null` \| [`EditorCtr`](TypeAlias.EditorCtr.md) | Custom editors register | [src/components.d.ts:2019](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2019) |
| `onCelleditinit?` | (`event`: [`RevogrEditCustomEvent`](Interface.RevogrEditCustomEvent.md)\<[`SaveDataDetails`](TypeAlias.SaveDataDetails.md)\>) => `void` | Cell edit event initiator, first in the cellEdit event chain | [src/components.d.ts:2023](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2023) |
| `onCloseedit?` | (`event`: [`RevogrEditCustomEvent`](Interface.RevogrEditCustomEvent.md)\<`undefined` \| `boolean`\>) => `void` | Close editor event pass true if requires focus next | [src/components.d.ts:2027](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2027) |
| `requestEdit?` | () => `boolean` | Prepare the editor to start editing through the selection owner. | [src/components.d.ts:2031](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2031) |
| `saveOnClose?` | `boolean` | Save on editor close. Defines if data should be saved on editor close. **Default** `false` | [src/components.d.ts:2036](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L2036) |
