[RevoGrid Documentation v4.33.0](README.md) / RowDragStartDetails

# Type Alias: RowDragStartDetails\<TModel\>

```ts
type RowDragStartDetails<TModel>: {
  cell: Cell;
  event: MouseEvent;
  model: TModel;
  pos: PositionItem;
  rowType: DimensionRows;
  text: string;
};
```

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `TModel` *extends* [`DataType`](TypeAlias.DataType.md) | [`DataType`](TypeAlias.DataType.md) |

## Type declaration

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `cell` | [`Cell`](Interface.Cell.md) | [src/types/selection.ts:127](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/selection.ts#L127) |
| `event` | `MouseEvent` | [src/types/selection.ts:130](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/selection.ts#L130) |
| `model` | `TModel` | [src/types/selection.ts:132](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/selection.ts#L132) |
| `pos` | [`PositionItem`](Interface.PositionItem.md) | [src/types/selection.ts:129](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/selection.ts#L129) |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) | [src/types/selection.ts:131](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/selection.ts#L131) |
| `text` | `string` | [src/types/selection.ts:128](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/selection.ts#L128) |

## Defined in

[src/types/selection.ts:126](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/selection.ts#L126)
