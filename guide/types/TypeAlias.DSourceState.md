[RevoGrid Documentation v4.34.0](README.md) / DSourceState

# Type Alias: DSourceState\<T1, T2\>

```ts
type DSourceState<T1, T2>: DataSourceState<T1, T2> & {
  groupingCellRenderer: GroupCellTemplateFunc | null;
  groupingCustomRenderer: GroupLabelTemplateFunc | null;
};
```

## Type declaration

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `groupingCellRenderer`? | [`GroupCellTemplateFunc`](TypeAlias.GroupCellTemplateFunc.md) \| `null` | [src/store/dataSource/data.store.ts:39](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L39) |
| `groupingCustomRenderer`? | [`GroupLabelTemplateFunc`](TypeAlias.GroupLabelTemplateFunc.md) \| `null` | [src/store/dataSource/data.store.ts:38](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L38) |

## Type Parameters

| Type Parameter |
| ------ |
| `T1` *extends* [`GDataType`](TypeAlias.GDataType.md) |
| `T2` *extends* [`GDimension`](TypeAlias.GDimension.md) |

## Defined in

[src/store/dataSource/data.store.ts:34](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L34)
