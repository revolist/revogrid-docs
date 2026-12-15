[RevoGrid Documentation v4.34.0](README.md) / RangeClipboardCopyEventProps

# Interface: RangeClipboardCopyEventProps\<T\>

Range copy.

## Extends

- [`AllDimensionType`](Interface.AllDimensionType.md)

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `colType` | [`DimensionCols`](TypeAlias.DimensionCols.md) | Represents the dimension type for columns. | [`AllDimensionType`](Interface.AllDimensionType.md).`colType` | [src/types/interfaces.ts:861](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L861) |
| `data` | `T`[][] | - | - | [src/types/interfaces.ts:941](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L941) |
| `mapping` | [`OldNewRangeMapping`](TypeAlias.OldNewRangeMapping.md) | - | - | [src/types/interfaces.ts:943](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L943) |
| `range` | [`RangeArea`](TypeAlias.RangeArea.md) | - | - | [src/types/interfaces.ts:942](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L942) |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) | Represents the dimension type for rows. | [`AllDimensionType`](Interface.AllDimensionType.md).`rowType` | [src/types/interfaces.ts:856](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L856) |
