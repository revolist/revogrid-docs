[RevoGrid Documentation v4.34.0](README.md) / BeforeFilterTrimmedEventProps

# Interface: BeforeFilterTrimmedEventProps\<TModel\>

Payload emitted before filter trim indexes are applied to the data source.

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `TModel` *extends* [`DataType`](TypeAlias.DataType.md) | [`DataType`](TypeAlias.DataType.md) |

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `collection` | `Record`\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`FilterCollectionItem`](TypeAlias.FilterCollectionItem.md)\> | First condition for each column. | [src/plugins/filter/filter.types.ts:253](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.types.ts#L253) |
| `filterItems` | [`MultiFilterItem`](Interface.MultiFilterItem.md) | Complete multi-condition filter model. | [src/plugins/filter/filter.types.ts:255](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.types.ts#L255) |
| `itemsToFilter` | `Record`\<`number`, `boolean`\> | Physical source indexes to trim. | [src/plugins/filter/filter.types.ts:259](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.types.ts#L259) |
| `source` | `TModel`[] | Source rows being filtered. | [src/plugins/filter/filter.types.ts:257](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.types.ts#L257) |
