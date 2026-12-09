[RevoGrid Documentation v4.33.0](README.md) / BeforeCellRenderEvent

# Interface: BeforeCellRenderEvent\<T\>

Represents the event object that is emitted before cell rendering.
It includes information about the dimension type, column, row, and model.

## Extends

- [`AllDimensionType`](Interface.AllDimensionType.md)

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `colType` | [`DimensionCols`](TypeAlias.DimensionCols.md) | Represents the dimension type for columns. | [`AllDimensionType`](Interface.AllDimensionType.md).`colType` | [src/types/interfaces.ts:861](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L861) |
| `column` | [`VirtualPositionItem`](Interface.VirtualPositionItem.md) | Represents the column being rendered. | - | [src/types/interfaces.ts:799](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L799) |
| `model` | `T` | Represents the model being rendered. | - | [src/types/interfaces.ts:809](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L809) |
| `row` | [`VirtualPositionItem`](Interface.VirtualPositionItem.md) | Represents the row being rendered. | - | [src/types/interfaces.ts:804](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L804) |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) | Represents the dimension type for rows. | [`AllDimensionType`](Interface.AllDimensionType.md).`rowType` | [src/types/interfaces.ts:856](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L856) |
