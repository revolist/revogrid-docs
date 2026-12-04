[RevoGrid Documentation v4.32.5](README.md) / AfterFilterApplyEventProps

# Interface: AfterFilterApplyEventProps\<TModel\>

Payload emitted after the current filters and filter trims have been applied.

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `TModel` *extends* [`DataType`](TypeAlias.DataType.md) | [`DataType`](TypeAlias.DataType.md) |

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `collection` | `Record`\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`FilterCollectionItem`](TypeAlias.FilterCollectionItem.md)\> | First condition for each column. | [src/plugins/filter/filter.types.ts:267](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L267) |
| `filterItems` | [`MultiFilterItem`](Interface.MultiFilterItem.md) | Complete multi-condition filter model. | [src/plugins/filter/filter.types.ts:269](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L269) |
| `itemsToFilter` | `Record`\<`number`, `boolean`\> | Physical source indexes currently trimmed by the filter. | [src/plugins/filter/filter.types.ts:275](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L275) |
| `multiFilterItems` | [`MultiFilterItem`](Interface.MultiFilterItem.md) | Alias for `filterItems`. | [src/plugins/filter/filter.types.ts:271](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L271) |
| `source` | `TModel`[] | Source rows that were filtered. | [src/plugins/filter/filter.types.ts:273](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L273) |
