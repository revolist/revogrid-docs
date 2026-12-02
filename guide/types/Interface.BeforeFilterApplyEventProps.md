[RevoGrid Documentation v4.32.2](README.md) / BeforeFilterApplyEventProps

# Interface: BeforeFilterApplyEventProps\<TModel, TColumn\>

Payload emitted before Core applies filters. `collection` is a view
containing only the first condition for each column; `filterItems` is the
complete multi-condition model.

## Example

```ts
grid.addEventListener('beforefilterapply', event => {
  event.preventDefault();
  const filters = event.detail.filterItems;
  // Send filters to the application's server-side query endpoint.
});
```

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `TModel` *extends* [`DataType`](TypeAlias.DataType.md) | [`DataType`](TypeAlias.DataType.md) |
| `TColumn` *extends* [`ColumnRegular`](Interface.ColumnRegular.md) | [`ColumnRegular`](Interface.ColumnRegular.md) |

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `collection` | `Record`\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`FilterCollectionItem`](TypeAlias.FilterCollectionItem.md)\> | First condition for each column. | [src/plugins/filter/filter.types.ts:239](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/plugins/filter/filter.types.ts#L239) |
| `columns` | `TColumn`[] | Regular grid columns. | [src/plugins/filter/filter.types.ts:245](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/plugins/filter/filter.types.ts#L245) |
| `filterItems` | [`MultiFilterItem`](Interface.MultiFilterItem.md) | Complete multi-condition filter model. | [src/plugins/filter/filter.types.ts:241](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/plugins/filter/filter.types.ts#L241) |
| `source` | `TModel`[] | Source rows being filtered. | [src/plugins/filter/filter.types.ts:243](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/plugins/filter/filter.types.ts#L243) |
