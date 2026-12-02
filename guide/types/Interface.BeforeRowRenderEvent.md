[RevoGrid Documentation v4.32.2](README.md) / BeforeRowRenderEvent

# Interface: BeforeRowRenderEvent\<T\>

Represents the event object that is emitted before row rendering.
It includes information about the dimension type, data item, item, and node.

## Extends

- `Pick`\<[`AllDimensionType`](Interface.AllDimensionType.md), `"rowType"`\>

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `colType` | [`DimensionCols`](TypeAlias.DimensionCols.md) \| `"rowHeaders"` | Column viewport rendering the row, including the row-header viewport. | - | [src/types/interfaces.ts:821](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/interfaces.ts#L821) |
| `item` | [`VirtualPositionItem`](Interface.VirtualPositionItem.md) | Represents the item being rendered. | - | [src/types/interfaces.ts:830](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/interfaces.ts#L830) |
| `model` | `T` | Represents the data item being rendered. | - | [src/types/interfaces.ts:825](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/interfaces.ts#L825) |
| `node` | [`VNode`](Interface.VNode.md) | Represents the node being rendered. | - | [src/types/interfaces.ts:835](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/interfaces.ts#L835) |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) | Represents the dimension type for rows. | `Pick.rowType` | [src/types/interfaces.ts:856](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/types/interfaces.ts#L856) |
